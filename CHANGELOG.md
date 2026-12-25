# Changelog

## [4.1.0] — 2026-12-25

### Iluminación Nocturna / OLED y Máscara Universal de Enfoque
- **Enfoque visible en modo Oscuro y OLED Ámbar:** nueva máscara óptica vertical directa sobre la capa de texto (`.lf-clip`) combinada con un halo luminoso cálido dedicado (`.lf-dark-glow`), resolviendo el problema de "negro sobre negro" donde la viñeta era invisible en fondos OLED.
- Los presets nocturnos (`Noche Serenidad`, `Medianoche OLED`) ahora mantienen visible la regleta óptica acrílica en lugar de ocultar el marcador a la fuerza.

### Marcadores Mejorados
- **Carro cinético:** rueda dentada con rotación sincronizada al avance (`--wheel-rot`) y filamento de progreso luminoso integrado en el eje metálico (`.lf-rail-progress`), visible incluso con la barra superior oculta.
- **Regleta acrílica (`thin_ruler`):** rediseñada con bisel superior translúcido, muesca óptica central y brillo difuso calibrado para Día y OLED.

### Nuevas Funciones y Simplificación
- **Lectura en voz alta sincronizada (TTS, atajo `V`):** lee bloque por bloque desde la posición actual usando `window.speechSynthesis`, desplazando el enfoque automáticamente con control de velocidad (`0,7×–1,8×`).
- **4 modos de enfoque claros** (`Banda`, `Párrafo`, `Barrido`, `Puntero`) mediante selector visual 2×2 en el dashboard (con migración automática de configuraciones v3/v4).
- **Tiempo restante dinámico** en la barra superior (`~2m`) y toggle de **Reducir movimiento** (`reducedMotion`).

### Corrección de Bugs
- Corregido el doble-toggle de `Alt+L` en Extensión Manifest V3 (`disableGlobalShortcut` cuando `chrome.commands` gestiona el atajo).
- Sincronizado `DEFAULTS.lampIntensity` (`90%`) con `LIGHT_PRESETS` para evitar que aparezca `"Personalizada"` al abrir por primera vez.
- Evitado el auto-arranque inesperado al abrir en modo Barrido (inicia en pausa hasta pulsar `Espacio`).
- Reubicado `.lf-toast` debajo de la barra superior (`top: 60px`) para que nunca tape la última línea de texto.
- Validación de título en `PROGRESS_KEY` para evitar saltos erróneos de línea en SPAs.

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
