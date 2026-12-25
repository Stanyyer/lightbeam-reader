<div align="center">
  <img src="assets/logo-512.png" alt="Lámpara de Lectura Nocturna" width="144" height="144">
  <h1>Lámpara de Lectura Nocturna <code>v4.1.0</code></h1>
  <p>
    Instrumento ergonómico de lectura web con <strong>máscara óptica universal de enfoque (Día, Nocturno y OLED Ámbar)</strong>, <strong>óptica parafoveal direccional (LTR/RTL)</strong>, <strong>iluminación circadiana Dim-to-Warm</strong>, <strong>lectura en voz alta sincronizada (TTS)</strong>, <strong>espaciado accesible WCAG 2.1</strong>, <strong>subrayados persistentes en Markdown</strong> y <strong>compilación multiplataforma</strong> para <strong>Tampermonkey</strong>, <strong>Chromium MV3</strong> y <strong>Firefox MV3</strong>.
  </p>
  <p>
    <a href="https://ko-fi.com/stanyyergarcia" target="_blank" rel="noopener noreferrer">
      <img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Apoyar en Ko-fi">
    </a>
  </p>
</div>

---

## Características principales

- **Dashboard modular con 4 pestañas (`Inicio`, `Luz`, `Texto`, `Más`):**
  - Controles rápidos (encendido/apagado de enfoque, tamaño `A−`/`A+`, 6 tarjetas visuales de ambiente, selector 2×2 de los 4 modos de enfoque y botón **Circadiano según hora local**).
  - **Mini-visor óptico en vivo** en la pestaña *Luz* que muestra inclinación parafoveal, dirección LTR/RTL y temperatura efectiva en Kelvin.
  - Selectores visuales (swatches de papel con polaridad `☀ Día` / `☾ Noche`, temperatura de color y material de hardware).
- **Iluminación direccional y marcadores táctiles:**
  - **Máscara óptica universal en Día, Nocturno y OLED Ámbar** + halo luminoso dedicado en temas oscuros (`.lf-dark-glow`) para que el foco sea siempre nítido y visible sin deslumbrar.
  - **Marcadores mejorados:** carro mecánico con **rueda dentada cinética** y **filamento de progreso integrado en el eje**, **regleta acrílica iluminada por el borde** y atril superior.
  - Interacción **Luz × Grano de Papel** (`mix-blend-mode: soft-light`) sobre texturas procedurales 512×512 (`Algodón`, `Verjurado`, `Lino`, `Liso`).
  - **Acoplamiento circadiano Dim-to-Warm** + **inversión automática RTL (`dir="rtl"`)** + calibración honesta de contraste (ANSI/IES RP-1-20).
- **Voz, accesibilidad y extracción moderna:**
  - **Lectura en voz alta sincronizada (`V`):** lee párrafo a párrafo con `window.speechSynthesis` avanzando automáticamente la lámpara (`0,7×–1,8×`).
  - Controles completos de espaciado **WCAG 2.1 SC 1.4.12** + perfil *WCAG AA* de 1 clic + **Reducir movimiento**.
  - Extracción con **MathML nativo**, *flattening* de **Shadow DOM** y **subrayados persistentes multibloque** con exportación Markdown.

---

## Estructura del proyecto

```text
lampara-lectora/
├── assets/
│   └── logo-512.png            # Logo 3D de alta resolución
├── src/
│   ├── core/
│   │   ├── config.js           # Presets, WCAG, Dim-to-Warm y matemática óptica LTR/RTL
│   │   ├── textures.js         # Generador procedural 512×512 (algodón, verjurado, lino, metal)
│   │   ├── dom-utils.js        # Trusted Types, portapapeles y detección RTL
│   │   ├── extractor.js        # Extractor con MathML, Shadow DOM y filtros modernos
│   │   ├── highlights.js       # Subrayados persistentes multibloque y exportación Markdown
│   │   ├── styles.js           # Hoja de estilos aislada (Shadow DOM + Dashboard)
│   │   ├── markup.js           # Iconos SVG y markup accesible del lector
│   │   └── reader.js           # Motor interactivo, medición optimizada, TTS y eventos
│   └── adapters/
│       ├── userscript.js       # Adaptador Tampermonkey / Violentmonkey
│       └── extension.js        # Adaptador Chromium y Firefox Manifest V3
├── extension/                  # Manifest V3, background (activeTab), popup e iconos PNG
├── scripts/
│   ├── build.mjs               # Compilador sin dependencias (Userscript + Chromium + Firefox + ZIP/XPI)
│   └── preview.mjs             # Servidor local de demostración
├── demo/index.html             # Banco de pruebas (LTR, RTL, MathML, Shadow DOM)
├── docs/
│   └── EVIDENCIA_CIENTIFICA.md # Revisión científica y auditoría por módulo
├── tests/core.test.mjs         # Pruebas unitarias (Node test runner)
└── dist/
    ├── lampara-lectora.user.js # Listo para instalar en Tampermonkey
    ├── chromium/               # Extensión MV3 desempaquetada para Chrome, Edge y Brave
    ├── firefox/                # Extensión MV3 desempaquetada para Firefox 109+
    └── packages/
        ├── lampara-lectora-chromium-v4.1.0.zip
        └── lampara-lectora-firefox-v4.1.0.xpi
```

---

## Compilación y uso local (0 dependencias)

Requiere Node.js 20+.

```bash
# Compilar Userscript + Chromium MV3 + Firefox MV3 (.zip y .xpi), verificar sintaxis y ejecutar pruebas
npm run check

# Abrir banco de pruebas interactivo en http://127.0.0.1:4173/
npm run preview
```

### Instalar como Userscript (Tampermonkey / Violentmonkey)
1. Toma [`dist/lampara-lectora.user.js`](dist/lampara-lectora.user.js) (o compílalo con `npm run build`).
2. Crea un nuevo script en Tampermonkey y pega su contenido (o instálalo desde la URL *Raw* del repositorio).
3. Pulsa `Alt+L` en cualquier artículo web.

### Cargar como Extensión en Chromium (Chrome, Edge, Brave, Opera, Vivaldi)
1. Descarga el repositorio o descomprime [`dist/packages/lampara-lectora-chromium-v4.1.0.zip`](dist/packages/lampara-lectora-chromium-v4.1.0.zip) (o ejecuta `npm run build` para usar `dist/chromium/`).
2. Abre `chrome://extensions` (o `edge://extensions` / `brave://extensions`).
3. Activa el **Modo desarrollador**.
4. Haz clic en **Cargar descomprimida** y selecciona la carpeta `dist/chromium/` (o la carpeta descomprimida del `.zip`).
5. Haz clic en el icono de la lámpara o pulsa `Alt+L` (inyección bajo demanda con `activeTab`, cero consumo en pestañas donde no lees).

### Cargar como Extensión en Firefox (109+)
1. Ejecuta `npm run build` (o descarga [`dist/packages/lampara-lectora-firefox-v4.1.0.xpi`](dist/packages/lampara-lectora-firefox-v4.1.0.xpi)).
2. Abre `about:debugging#/runtime/this-firefox`.
3. Haz clic en **Cargar complemento temporal…** y selecciona `dist/firefox/manifest.json` (o el archivo `.xpi` si usas Firefox Developer Edition / Nightly con `xpinstall.signatures.required = false`).
4. Haz clic en el icono de la lámpara en la barra de herramientas o pulsa `Alt+L`.

---

## Base científica

El diseño y las calibraciones están documentados en [docs/EVIDENCIA_CIENTIFICA.md](docs/EVIDENCIA_CIENTIFICA.md), separando de forma transparente los módulos con respaldo empírico sólido (rango perceptual asimétrico de Rayner, polaridad positiva diurna, consenso circadiano melanópico, espaciado WCAG 2.1, efecto *clause wrap-up*) de las preferencias visuales opcionales (ancla visual biónica, texturas de papel).

---

## Apoyar el proyecto

Si esta herramienta te ayuda a leer mejor de noche o estudiar con menos fatiga visual, puedes invitarme un café:

[![Ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/stanyyergarcia)

---

## Licencia

MIT — consulta [LICENSE](LICENSE).
