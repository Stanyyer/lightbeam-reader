# Lámpara de Lectura Nocturna `v4.0.0`

Instrumento ergonómico de lectura web con **óptica parafoveal direccional (LTR/RTL)**, **iluminación circadiana Dim-to-Warm**, **texturas procedurales de 512×512**, **espaciado accesible WCAG 2.1**, **subrayados persistentes en Markdown** y **compilación dual** desde un solo núcleo modular hacia **Tampermonkey** y **Extensión Manifest V3** (Chrome, Edge, Brave, Firefox).

---

## Características principales

- **Dashboard modular con 4 pestañas (`Inicio`, `Luz`, `Texto`, `Más`):**
  - Controles rápidos (encendido/apagado de enfoque, tamaño `A−`/`A+`, 6 tarjetas visuales de ambiente y botón **Circadiano según hora local**).
  - **Mini-visor óptico en vivo** en la pestaña *Luz* que muestra inclinación parafoveal, dirección LTR/RTL y temperatura efectiva en Kelvin.
  - Selectores visuales (swatches de papel con polaridad `☀ Día` / `☾ Noche`, temperatura de color y material de hardware).
- **Iluminación direccional mejorada:**
  - Proyectada debajo de la capa de texto (`z-index: 6` vs `10`) para mantener la tinta siempre nítida.
  - Interacción **Luz × Grano de Papel** (`mix-blend-mode: soft-light`) sobre texturas procedurales 512×512 (`Algodón`, `Verjurado`, `Lino`, `Liso`) sin dependencias externas.
  - **Acoplamiento circadiano Dim-to-Warm:** al atenuar el brillo bajo 90%, la lámpara calienta progresivamente su espectro hacia 2000K.
  - **Inversión automática RTL (`dir="rtl"`):** detecta artículos en árabe o hebreo e invierte automáticamente el adelanto parafoveal y la dirección del barrido.
  - **Calibración honesta del contraste de entorno** basada en ANSI/IES RP-1-20 (`≤3:1` óptimo inmediato, `4–6:1` enfoque medio, `7–10:1` túnel nocturno).
- **Accesibilidad y extracción moderna:**
  - Controles completos de espaciado **WCAG 2.1 SC 1.4.12** (`letter-spacing`, `word-spacing`, `paragraph-spacing`, `line-height`) + botón de 1 clic *WCAG AA*.
  - Extracción con soporte **MathML nativo** (KaTeX/MathJax), **flattening de Shadow DOM** (Web Components) y detección de clases utilitarias ocultas (`hidden`, `sr-only`, `invisible`).
  - **Subrayados persistentes multibloque:** funciona en selecciones que cruzan párrafos o estilos inline (`<em>`, `<strong>`, `<a>`), con píldora flotante contextual `"Subrayar"`, panel lateral de notas y exportación en Markdown.
  - **Pausas humanas (*clause wrap-up*)** y clic mecánico opcional de tono fijo (sin variación de pitch para minimizar ISE).

---

## Estructura del proyecto

```text
lampara-lectora/
├── src/
│   ├── core/
│   │   ├── config.js       # Presets, WCAG, Dim-to-Warm y matemática óptica LTR/RTL
│   │   ├── textures.js     # Generador procedural 512×512 (algodón, verjurado, lino, metal)
│   │   ├── dom-utils.js    # Trusted Types, portapapeles y detección RTL
│   │   ├── extractor.js    # Extractor con MathML, Shadow DOM y filtros modernos
│   │   ├── highlights.js   # Subrayados persistentes multibloque y exportación Markdown
│   │   ├── styles.js       # Hoja de estilos aislada (Shadow DOM + Dashboard)
│   │   ├── markup.js       # Iconos SVG y markup accesible del lector
│   │   └── reader.js       # Motor interactivo, medición optimizada y eventos
│   └── adapters/
│       ├── userscript.js   # Adaptador Tampermonkey / Violentmonkey
│       └── extension.js    # Adaptador Chrome/Edge/Firefox Manifest V3
├── extension/              # Manifest V3, service worker (activeTab) y popup
├── scripts/
│   ├── build.mjs           # Compilador dual sin dependencias (Userscript + Extensión)
│   └── preview.mjs         # Servidor local de demostración
├── demo/index.html         # Banco de pruebas (LTR, RTL, MathML, Shadow DOM)
├── docs/
│   └── EVIDENCIA_CIENTIFICA.md  # Revisión científica y auditoría por módulo
├── tests/core.test.mjs     # Pruebas unitarias (Node test runner)
└── dist/
    ├── lampara-lectora.user.js  # Listo para instalar en Tampermonkey
    └── extension/               # Extensión MV3 desempaquetada lista para cargar
```

---

## Compilación y uso local (0 dependencias)

Requiere Node.js 20+.

```bash
# Compilar Userscript + Extensión MV3, verificar sintaxis y ejecutar pruebas
npm run check

# Abrir banco de pruebas interactivo en http://127.0.0.1:4173/
npm run preview
```

### Instalar como Userscript (Tampermonkey / Violentmonkey)
1. Ejecuta `npm run build` (o toma `dist/lampara-lectora.user.js`).
2. Crea un nuevo script en Tampermonkey y pega el contenido de `dist/lampara-lectora.user.js`.
3. Pulsa `Alt+L` en cualquier artículo web.

### Cargar como Extensión de Navegador (Manifest V3)
1. Ejecuta `npm run build`.
2. Abre `chrome://extensions` (o `edge://extensions` / `brave://extensions`).
3. Activa el **Modo desarrollador**.
4. Haz clic en **Cargar descomprimida** y selecciona la carpeta `dist/extension/`.
5. Haz clic en el icono de la lámpara o pulsa `Alt+L` (inyección bajo demanda con `activeTab`, cero consumo en pestañas donde no lees).

---

## Base científica

El diseño y las calibraciones de v4.0 están documentados en [docs/EVIDENCIA_CIENTIFICA.md](docs/EVIDENCIA_CIENTIFICA.md), separando de forma transparente los módulos con respaldo empírico sólido (rango perceptual asimétrico de Rayner, polaridad positiva diurna, consenso circadiano melanópico, espaciado WCAG 2.1, efecto *clause wrap-up*) de las preferencias visuales opcionales (ancla visual biónica, texturas de papel).

---

## Licencia

MIT — consulta [LICENSE](LICENSE).
