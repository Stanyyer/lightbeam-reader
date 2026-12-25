# Changelog

## [4.0.0] — 2026-12-25

### Arquitectura y Extensión Manifest V3
- Refactorización completa del monolito v3.6.0 en módulos ES limpios (`src/core/*` y `src/adapters/*`).
- Compilador dual sin dependencias (`scripts/build.mjs`) que genera:
  - `dist/lampara-lectora.user.js` (Tampermonkey / Violentmonkey).
  - `dist/extension/` (Extensión Manifest V3 con inyección bajo demanda `activeTab`, `chrome.storage.sync/local`, popup rápido e iconos PNG generados).
- Suite de pruebas unitarias (`tests/core.test.mjs`) y flujo CI de GitHub Actions (`.github/workflows/ci.yml`).

### Dashboard y Experiencia de Usuario
- Rediseño total del panel en **4 pestañas** (`Inicio`, `Luz`, `Texto`, `Más`) con tipografía sans legible y valores numéricos monoespaciados.
- Tarjetas visuales de ambientes + botón **Adaptar ahora a la hora local (Circadiano)**.
- **Mini-visor óptico en vivo** dentro de la pestaña *Luz*.
- **Píldora contextual flotante** `"Subrayar"` al seleccionar texto + **panel lateral de notas** con salto al texto, borrado individual y exportación en Markdown.
- Etiquetas científicas honestas en contraste de entorno (`≤3:1` inmediato vs túnel nocturno) y ancla visual inicial (antes "Lectura biónica").

### Iluminación, Ciencia y Accesibilidad
- Texturas procedurales actualizadas a **512×512** + nueva textura **Lino** + capa de interacción **Luz × Grano de Papel** (`soft-light`).
- **Acoplamiento circadiano Dim-to-Warm** que calienta el espectro al bajar el brillo.
- **Autodetección RTL (`dir="rtl"`)** con inversión automática del cono parafoveal y dirección de barrido.
- Controles completos de espaciado **WCAG 2.1 SC 1.4.12** + botón de perfil rápido *WCAG AA*.
- **Subrayados persistentes por URL** y soporte **multibloque** real sin fallos silenciosos.
- Extracción con soporte **MathML**, **flattening de Shadow DOM** y detección de clases utilitarias ocultas.
- Optimización de `measureLines` (reutilización de `Range` y medición de puntuación bajo demanda) y clic de tono fijo para reducir interferencia auditiva (ISE).

## [3.6.0] — Base inicial
- Userscript monolítico original en Tampermonkey con carro mecánico clásico, texturas 256×256, modo biónico, TOC y buscador interno.
