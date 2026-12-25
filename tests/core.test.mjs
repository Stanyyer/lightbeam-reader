import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULTS,
  PAPER_MODULES,
  WCAG_SPACING_PATCH,
  sanitizeSettings,
  computeEffectiveLightColor,
  computeOptics,
  describeSurroundContrast,
  resolveCircadianPresetKey
} from '../src/core/config.js';

import { detectTextDirectionFromText } from '../src/core/dom-utils.js';
import { formatHighlightsMarkdown } from '../src/core/highlights.js';

test('sanitizeSettings clamps WCAG spacing and preserves defaults', () => {
  const s = sanitizeSettings({
    letterSpacing: 0.99,
    wordSpacing: -0.5,
    paragraphSpacing: 2.0,
    paperTexture: 'linen',
    dimToWarm: false,
    blockedHosts: ['https://www.YouTube.com/watch?v=1', 'youtube.com']
  });

  assert.equal(s.letterSpacing, 0.2);
  assert.equal(s.wordSpacing, 0);
  assert.equal(s.paragraphSpacing, 2.0);
  assert.equal(s.paperTexture, 'linen');
  assert.equal(s.dimToWarm, false);
  assert.deepEqual(s.blockedHosts, ['youtube.com']);
  assert.equal(s.fontSize, DEFAULTS.fontSize);
});

test('WCAG_SPACING_PATCH meets WCAG 2.1 SC 1.4.12 thresholds', () => {
  assert.ok(WCAG_SPACING_PATCH.lineHeight >= 1.5);
  assert.ok(WCAG_SPACING_PATCH.letterSpacing >= 0.12);
  assert.ok(WCAG_SPACING_PATCH.wordSpacing >= 0.16);
  assert.ok(WCAG_SPACING_PATCH.paragraphSpacing >= 2.0);
});

test('computeEffectiveLightColor warms Kelvin smoothly when dimToWarm is enabled', () => {
  const full = computeEffectiveLightColor('neutral_white', 100, true);
  const dimmed = computeEffectiveLightColor('neutral_white', 30, true);
  const disabled = computeEffectiveLightColor('neutral_white', 30, false);

  assert.equal(full.kelvin, 4500);
  assert.ok(dimmed.kelvin < 3200, `Expected dimmed Kelvin < 3200, got ${dimmed.kelvin}`);
  assert.equal(disabled.kelvin, 4500);
});

test('computeOptics mirrors parafoveal beam tilt and LED gains for RTL text', () => {
  const settings = sanitizeSettings({ parafovealBias: 60, beamSoftness: 50, lampIntensity: 90 });
  const paper = PAPER_MODULES.white_dark;
  const ltr = computeOptics(settings, paper, false);
  const rtl = computeOptics(settings, paper, true);

  assert.ok(parseFloat(ltr.vars['--beam-tilt']) > 0);
  assert.ok(parseFloat(rtl.vars['--beam-tilt']) < 0);
  assert.equal(parseFloat(ltr.vars['--beam-tilt']), -parseFloat(rtl.vars['--beam-tilt']));
  assert.equal(parseFloat(ltr.vars['--lead-x']), -parseFloat(rtl.vars['--lead-x']));
  assert.ok(parseFloat(ltr.vars['--led-r-gain']) > parseFloat(ltr.vars['--led-l-gain']));
  assert.ok(parseFloat(rtl.vars['--led-l-gain']) > parseFloat(rtl.vars['--led-r-gain']));
});

test('describeSurroundContrast categorizes <=3:1 safe vs high tunnel honestly', () => {
  assert.equal(describeSurroundContrast(25).level, 'safe');
  assert.equal(describeSurroundContrast(50).level, 'mid');
  assert.equal(describeSurroundContrast(95).level, 'high');
});

test('resolveCircadianPresetKey selects appropriate preset by local hour', () => {
  assert.equal(resolveCircadianPresetKey(10), 'daylight');
  assert.equal(resolveCircadianPresetKey(18), 'cotton_book');
  assert.equal(resolveCircadianPresetKey(21), 'night_calm');
  assert.equal(resolveCircadianPresetKey(23), 'oled_night');
  assert.equal(resolveCircadianPresetKey(3), 'oled_night');
});

test('detectTextDirectionFromText identifies Arabic/Hebrew RTL and Spanish LTR accurately', () => {
  assert.equal(detectTextDirectionFromText('La lectura ergonómica mejora el confort visual.', ''), 'ltr');
  assert.equal(detectTextDirectionFromText('تظهر دراسات القراءة العربية اتساع المدى الإدراكي نحو اليسار', ''), 'rtl');
  assert.equal(detectTextDirectionFromText('שלום עולם קריאה נוחה בעברית', ''), 'rtl');
  assert.equal(detectTextDirectionFromText('Hello world', 'rtl'), 'rtl');
});

test('formatHighlightsMarkdown outputs structured Markdown quotes', () => {
  const md = formatHighlightsMarkdown('Ensayo de prueba', 'https://example.com/a', [
    { id: '1', text: 'Primera cita destacada.' },
    { id: '2', text: 'Segunda cita destacada.' }
  ]);
  assert.match(md, /^# Ensayo de prueba/);
  assert.match(md, /Fuente: https:\/\/example\.com\/a/);
  assert.match(md, /> Primera cita destacada\./);
  assert.match(md, /> Segunda cita destacada\./);
});

test('v4.1 migrates legacy focus modes and keeps default intensity synced with LIGHT_PRESETS', async () => {
  const { LIGHT_PRESETS } = await import('../src/core/config.js');
  assert.equal(sanitizeSettings({ sweepMode: 'teleprompter' }).sweepMode, 'sweep');
  assert.equal(sanitizeSettings({ sweepMode: 'lectern' }).sweepMode, 'band');
  assert.equal(sanitizeSettings({ sweepMode: 'center' }).sweepMode, 'band');
  assert.ok(LIGHT_PRESETS.some((p) => p.value === DEFAULTS.lampIntensity));
});

test('v4.1 dark/OLED optics generate visible dark-band glow and real text focus dimming', () => {
  const settings = sanitizeSettings({ paperTone: 'oled_amber', lampIntensity: 65, surroundContrast: 60 });
  const oled = computeOptics(settings, PAPER_MODULES.oled_amber, false);
  assert.ok(oled.darkBandGlow >= 0.18, `Expected visible OLED glow >= 0.18, got ${oled.darkBandGlow}`);
  assert.ok(oled.focusDim <= 0.45, `Expected surrounding text dimming <= 0.45, got ${oled.focusDim}`);
  assert.ok(parseFloat(oled.vars['--light-boost']) >= 0.30);
});

