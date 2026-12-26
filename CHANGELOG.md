# Changelog

## [4.3.0] — 2026-12-26

### Interfaz flotante, panel de 4 pestañas y popup mínimo
- **HUD flotante en las esquinas (sin barra superior completa):** eliminada la barra oscura de lado a lado; ahora solo flotan dos píldoras translúcidas y autoocultables en las esquinas superiores (`Cerrar · Índice · Progreso` y `Voz · Play · Foco · Panel`).
- **Panel de 4 pestañas restaurado (`Inicio` · `Luz` · `Texto` · `Más`):** estructura rápida de `v4.1.0` conservando los 4 ambientes curados con `Deshacer` y toda la óptica mejorada de `v4.2.x`.
- **Distancia del marcador restaurada (`0.78 × interlineado`):** el carro cinético vuelve a situarse con el margen inferior preferido de `v4.1.0`, manteniendo el perfil ultradelgado (`14 px`) y el riel metálico uniforme sin cambio de color.
- **Calibración automática y poda de controles redundantes:** eliminados el botón repetido de `Modo Enfoque` dentro del panel, el botón flotante al cerrar (`showButton: false`), `Pantalla completa` redundante y los controles técnicos automáticos (`Dim-to-Warm`, `Adelanto parafoveal`, `Ventana vertical`, `Relieve de textura`, mini-visor óptico). **`Difuminación` se mantiene editable en la pestaña `Luz`.**
- **Mini-popup limpio (Opción B):** retirados los botones de ambientes, `Automático según la hora` y `Diagnóstico` cuando el lector está cerrado; ahora solo muestra `Abrir / Cerrar modo lectura`, el atajo real detectado desde `chrome.commands.getAll()` (con aviso y botón **`Configurar`** si está vacío en el navegador), `Restringir sitio` y `Apoyar ☕`.
- **Protección contra doble disparo de `Alt + L`:** ampliado el freno antirrebote de `toggleReader` de `280 ms` a `450 ms`.

## [4.2.3] — 2026-12-25

### Refinamiento del riel del carro cinético
- **Riel metálico uniforme sin cambio de color al avanzar:** eliminado el filamento luminoso de progreso (`.lf-rail-progress`) sobre el eje del carro cinético para que el riel conserve siempre su tono metálico limpio a lo largo de toda la lectura (el progreso sigue disponible en la barra superior).

## [4.2.2] — 2026-12-25

### Correcciones visuales (carro cinético, Solo luz y modo oscuro)
- **Carro cinético sin tocar letras:** rediseñado con perfil ultradelgado (`14 px`, centrado exactamente en `--lamp-y`) e interlineado efectivo mínimo (`2.05`) cuando el carro está activo, dejando aire limpio arriba y abajo incluso con ajustes previos guardados.
- **Sin franja blanca dura en *Estudio noche* + *Solo luz* + *Barrido*:** añadido un haz ovalado suave sin corte de deflector cuando `Solo luz` está activo, y recalibrado el resplandor de papel oscuro/OLED para mantener el texto claro nítido y sin apilar luz blanca detrás.
- **Sincronización de presets con la barra superior:** `Estudio noche` usa `65%` (*Luz serena*) para que ningún ambiente muestre `"Personalizada"`.

## [4.2.1] — 2026-12-25

### Correcciones de auditoría y estabilidad
- **Pausas adaptativas reales entre párrafos:** corregida la búsqueda del bloque previo (`b.el === prevBlock` en lugar de `b.id`) para que títulos, párrafos largos, citas y preguntas apliquen realmente su respiro calibrado.
- **`Alt + L` seguro en formularios y macOS:** el atajo en página ya no intercepta escritura dentro de `<input>` / `<textarea>` / `contentEditable` ni `AltGraph` (evitando bloquear `@` en teclados macOS español), se desactivó el disparo por `keyup` en MV3 y se asignó `Alt+Shift+L` en macOS.
- **Sin race condition en Popup MV3:** `extension.js` registra `onMessage` inmediatamente con cola de mensajes durante la hidratación de `storage`, unifica Promises/callbacks para Firefox y cae a `storage.local` si `sync` supera la cuota de 8 KB.
- **Restauración de subrayados multibloque (`O(N+M)`):** `highlights.js` inserta separadores virtuales entre bloques distintos, envuelve en orden inverso en una sola pasada y escapa los selectores `data-hl-id` con `CSS.escape`.
- **Voz en alta (TTS) interactiva:** hacer clic en cualquier línea mientras lee salta la voz a ese párrafo al instante.
- **Accesibilidad y UX:** habilitado `Ctrl + rueda` para zoom del navegador, añadido `:focus-visible`, gestión de foco y *focus trap* (`Tab`) en el diálogo, botón `Deshacer` preservado en modo *Automático según la hora*, indicador visual del ambiente activo, limpieza de código muerto (`.lf-thin-ruler`) y metadatos actualizados (`Lightbeam Reader`, `@author Stanyyer`).

## [4.2.0] — 2026-12-25

### Simplificación y confiabilidad
- Nueva filosofía enfocada en **4 ambientes curados** (`Día`, `Sepia cálido`, `Estudio noche`, `OLED ámbar`) que solo modifican luz, papel y contraste sin sobrescribir tu guía, fuente ni modo, con botón **`Deshacer`** (`Ctrl + Z`).
- Panel reorganizado en **2 pestañas (`Lectura` + `Ajustes`)** y sección **`Avanzado`** plegable.
- **3 guías coherentes** (`Carro cinético`, `Haz cenital` con haz de arriba hacia abajo línea por línea, y `Solo luz`).
- Riel del carro cinético realineado al hueco entre líneas (`0.50 × lineHeight` e interlineado base `1.85`).
- Lectura en voz alta sincronizada línea por línea (`onboundary` + respaldo por tiempo) y selector de ritmo de pausas (`Ágil` / `Natural` / `Calma`).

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
