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
  assert.equal(resolveCircadianPresetKey(18), 'sepia_warm');
  assert.equal(resolveCircadianPresetKey(21), 'studio_night');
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

test('v4.1 dark/OLED optics generate subtle dark-band glow and real text focus dimming without washing out text', () => {
  const settings = sanitizeSettings({ paperTone: 'oled_amber', lampIntensity: 65, surroundContrast: 60 });
  const oled = computeOptics(settings, PAPER_MODULES.oled_amber, false);
  assert.ok(oled.darkBandGlow >= 0.08 && oled.darkBandGlow <= 0.16, `Expected subtle OLED glow in [0.08, 0.16], got ${oled.darkBandGlow}`);
  assert.ok(oled.focusDim <= 0.45, `Expected surrounding text dimming <= 0.45, got ${oled.focusDim}`);
  assert.ok(parseFloat(oled.vars['--light-boost']) >= 0.10 && parseFloat(oled.vars['--light-boost']) <= 0.20);
});

test('v4.2 presets only change light/paper/contrast, match LIGHT_PRESETS, and never overwrite user guide, font, or mode', async () => {
  const { PRESETS, LIGHT_PRESETS, resolvePresetKey } = await import('../src/core/config.js');
  const allowedIntensities = new Set(LIGHT_PRESETS.map((p) => p.value));
  assert.deepEqual(Object.keys(PRESETS), ['daylight', 'sepia_warm', 'studio_night', 'oled_night']);
  for (const [name, preset] of Object.entries(PRESETS)) {
    assert.equal('railStyle' in preset.patch, false, `${name} should not override railStyle`);
    assert.equal('fontFamily' in preset.patch, false, `${name} should not override fontFamily`);
    assert.equal('sweepMode' in preset.patch, false, `${name} should not override sweepMode`);
    assert.ok(allowedIntensities.has(preset.patch.lampIntensity), `${name} intensity ${preset.patch.lampIntensity} must exist in LIGHT_PRESETS`);
  }
  assert.equal(resolvePresetKey('studio'), 'studio_night');
  assert.equal(resolvePresetKey('cotton_book'), 'sepia_warm');
});

test('v4.2 migrates removed thin_ruler railStyle and calculates adaptive paragraph pauses', async () => {
  const { computeAdaptiveBlockPause } = await import('../src/core/config.js');
  assert.equal(sanitizeSettings({ railStyle: 'thin_ruler' }).railStyle, 'classic_carriage');
  assert.equal(sanitizeSettings({ pauseStyle: 'invalid' }).pauseStyle, 'natural');

  const heading = computeAdaptiveBlockPause({ tag: 'H2', lines: 1, endPunct: '' }, 1, 'natural');
  const shortP = computeAdaptiveBlockPause({ tag: 'P', lines: 2, endPunct: '.' }, 1, 'natural');
  const longP = computeAdaptiveBlockPause({ tag: 'P', lines: 6, endPunct: '.' }, 1, 'natural');
  const questionP = computeAdaptiveBlockPause({ tag: 'P', lines: 6, endPunct: '?' }, 1, 'natural');
  const fastP = computeAdaptiveBlockPause({ tag: 'P', lines: 6, endPunct: '.' }, 1, 'fast');
  const calmP = computeAdaptiveBlockPause({ tag: 'P', lines: 6, endPunct: '.' }, 1, 'calm');

  assert.ok(heading < shortP, `Expected heading (${heading}) < shortP (${shortP})`);
  assert.ok(shortP < longP, `Expected shortP (${shortP}) < longP (${longP})`);
  assert.ok(longP < questionP, `Expected longP (${longP}) < questionP (${questionP})`);
  assert.ok(fastP < longP && longP < calmP);
});

test('v4.2.1 block-aware highlight index restores multi-block quotes and escapes IDs safely', async () => {
  const {
    buildBlockAwareTextIndex,
    matchHighlightInText,
    escapeHighlightId
  } = await import('../src/core/highlights.js');

  const blockA = { tagName: 'P' };
  const blockB = { tagName: 'P' };
  const idx = buildBlockAwareTextIndex([
    { node: { id: 'n1' }, text: 'Primera frase.', block: blockA },
    { node: { id: 'n2' }, text: 'Segunda frase.', block: blockB }
  ]);

  assert.equal(idx.combined, 'Primera frase. Segunda frase.');
  assert.equal(idx.entries[0].start, 0);
  assert.equal(idx.entries[0].end, 14);
  assert.equal(idx.entries[1].start, 15);
  assert.equal(idx.entries[1].end, 29);

  const m = matchHighlightInText(idx.combined, { text: 'frase. Segunda' });
  assert.ok(m, 'Expected multi-block highlight to match across block boundary');
  assert.equal(idx.combined.slice(m.index, m.index + m.length), 'frase. Segunda');

  const escaped = escapeHighlightId('hl_1" data-x="1');
  assert.ok(!escaped.includes('"') || escaped.includes('\\"'), `Expected quotes to be escaped, got ${escaped}`);
});

test('v4.2.1 buildReaderMarkup escapes HTML in hostLabel and uses Lightbeam Reader branding', async () => {
  const { buildReaderMarkup } = await import('../src/core/markup.js');
  const html = buildReaderMarkup('evil"><img src=x onerror=alert(1)>');
  assert.ok(!html.includes('<img src=x'), 'Host label must be HTML-escaped');
  assert.ok(html.includes('&lt;img src=x'), 'Expected escaped HTML entities');
  assert.ok(html.includes('<span>Lightbeam Reader</span>'));
  assert.ok(!html.includes('lf-thin-ruler'), 'Removed thin_ruler markup should not remain');
});

test('v4.3.0 restores 4-tab panel, floating HUD pills, disables launcher button, keeps beamSoftness, and prunes redundant controls', async () => {
  const { buildReaderMarkup } = await import('../src/core/markup.js');
  const html = buildReaderMarkup('example.com');

  assert.equal(DEFAULTS.showButton, false);

  for (const tab of ['quick', 'optics', 'paper', 'tools']) {
    assert.ok(html.includes(`data-tab="${tab}"`), `Expected tab ${tab}`);
  }
  assert.ok(html.includes('lf-hud-pill'), 'Expected floating corner HUD pills');
  assert.ok(html.includes('data-set="beamSoftness"'), 'beamSoftness slider must remain editable in Luz tab');

  for (const removed of [
    'lf-lamp-hero',
    'lf-light-select',
    'lf-full-btn',
    'lf-optics-preview',
    'lf-adv-details',
    'data-set="showButton"',
    'data-set="parafovealBias"',
    'data-set="lampRadius"',
    'data-set="dimToWarm"',
    'data-set="textureStrength"'
  ]) {
    assert.equal(html.includes(removed), false, `Expected ${removed} to be removed`);
  }
});
