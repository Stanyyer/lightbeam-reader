<div align="center">
  <img src="assets/logo-512.png" alt="Lámpara de Lectura Nocturna" width="144" height="144">
  <h1>Lámpara de Lectura Nocturna</h1>
  <p>
    <strong>Convierte cualquier artículo web en una hoja tranquila, fácil de leer y sin distracciones.</strong><br>
    Ilumina solo la parte que estás leyendo, cuida tu vista de día y de noche, te deja subrayar frases y hasta te lee el texto en voz alta.
  </p>
  <p>
    <a href="https://github.com/Stanyyer/lampara-lectora/releases/latest">
      <img src="https://img.shields.io/github/v/release/Stanyyer/lampara-lectora?label=descargar&color=e8c27a&style=flat-square" alt="Última versión">
    </a>
    <a href="https://github.com/Stanyyer/lampara-lectora/blob/main/LICENSE">
      <img src="https://img.shields.io/badge/licencia-MIT-blue?style=flat-square" alt="Licencia MIT">
    </a>
    <a href="https://ko-fi.com/stanyyergarcia" target="_blank" rel="noopener noreferrer">
      <img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Apoyar en Ko-fi">
    </a>
  </p>
</div>

---

## ¿Qué hace esta extensión?

Cuando abres una página larga llena de anuncios, menús o fondos muy brillantes, **Lámpara de Lectura Nocturna** limpia la pantalla y abre un modo lectura cómodo en un solo clic (o pulsando `Alt + L`):

- **Enfoca lo que estás leyendo:** resalta la línea o el párrafo actual con una luz suave y atenúa el resto para no perder el hilo.
- **Cuida tus ojos a cualquier hora:** incluye ambientes listos para el **día**, la **tarde** y la **noche** (incluyendo modo oscuro profundo *OLED Ámbar*), y puede ajustarse automáticamente según la hora local.
- **Se lee como papel:** elige tipografía, tamaño, ancho de lectura y una textura ligera que hace menos cansada la lectura larga.
- **Subraya y guarda notas:** selecciona cualquier frase para resaltarla; se recuerda en esa página y puedes exportar tus notas en un archivo o copiarlas.
- **Lectura en voz alta:** pulsa `V` para que el navegador te lea el artículo párrafo a párrafo mientras la luz avanza contigo.
- **Respeta tu privacidad:** solo se activa cuando tú la abres, no rastrea tu navegación ni envía tus datos a ningún servidor.

---

## Descarga rápida (`v4.1.0`)

Todos los archivos listos para usar están en la sección de **[Releases](https://github.com/Stanyyer/lampara-lectora/releases/latest)**:

| Navegador / Formato | Archivo |
|---|---|
| **Chrome, Edge, Brave, Opera, Vivaldi** | [`lampara-lectora-chromium-v4.1.0.zip`](https://github.com/Stanyyer/lampara-lectora/releases/download/v4.1.0/lampara-lectora-chromium-v4.1.0.zip) |
| **Firefox (109+)** | [`lampara-lectora-firefox-v4.1.0.xpi`](https://github.com/Stanyyer/lampara-lectora/releases/download/v4.1.0/lampara-lectora-firefox-v4.1.0.xpi) |
| **Tampermonkey / Violentmonkey** | [`lampara-lectora.user.js`](https://github.com/Stanyyer/lampara-lectora/releases/download/v4.1.0/lampara-lectora.user.js) |

> **Nota:** por ahora no está publicada en Chrome Web Store ni en Firefox Add-ons, así que se instala manualmente en menos de 1 minuto siguiendo los pasos de abajo.

---

## Instrucciones de instalación

### Opción 1: Chrome, Edge, Brave, Opera o Vivaldi (Chromium)
1. Descarga **`lampara-lectora-chromium-v4.1.0.zip`** desde el [Release v4.1.0](https://github.com/Stanyyer/lampara-lectora/releases/latest) y **descomprímelo** en una carpeta (por ejemplo, `Documentos/lampara-lectora`).
2. Abre la página de extensiones de tu navegador:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
3. Activa el interruptor **Modo de desarrollador** (arriba a la derecha).
4. Haz clic en **Cargar descomprimida** y selecciona la carpeta que acabas de descomprimir.
5. *(Opcional)* Fija el icono de la lámpara en tu barra de herramientas para tenerlo siempre a mano.

### Opción 2: Firefox (109 o superior)
1. Descarga **`lampara-lectora-firefox-v4.1.0.xpi`** desde el [Release v4.1.0](https://github.com/Stanyyer/lampara-lectora/releases/latest) (o clona el repo y usa `dist/firefox/`).
2. En la barra de direcciones, abre: `about:debugging#/runtime/this-firefox`
3. Haz clic en **Cargar complemento temporal…** y selecciona el archivo **`lampara-lectora-firefox-v4.1.0.xpi`** (o `dist/firefox/manifest.json` si usas la carpeta descomprimida).
4. ¡Listo! Ya verás el icono de la lámpara en la barra superior.

> **Tip Firefox:** en la versión estándar de Firefox, los complementos temporales sin firma de tienda se desactivan al cerrar el navegador. Si usas *Firefox Developer Edition* o *Nightly*, puedes instalar el `.xpi` de forma permanente activando `xpinstall.signatures.required = false` en `about:config`.

### Opción 3: Userscript (Tampermonkey / Violentmonkey)
1. Asegúrate de tener instalada la extensión **Tampermonkey** o **Violentmonkey**.
2. Abre **[`lampara-lectora.user.js`](https://github.com/Stanyyer/lampara-lectora/releases/download/v4.1.0/lampara-lectora.user.js)** (o el archivo [Raw](https://raw.githubusercontent.com/Stanyyer/lampara-lectora/main/dist/lampara-lectora.user.js)).
3. Tu gestor te preguntará si deseas instalar el script: haz clic en **Instalar**.

---

## Pequeño manual de uso

### 1. Abrir y cerrar el lector
- En cualquier artículo o noticia, **haz clic en el icono de la lámpara** en tu navegador o pulsa **`Alt + L`**.
- Para leer solo un fragmento específico, **selecciona ese texto** antes de abrir la lámpara.
- Para salir y volver a la página normal, pulsa **`Esc`** o **`Alt + L`**.

### 2. Usar el panel lateral (4 pestañas)
Al abrir el lector encontrarás un panel organizado de lo más sencillo a lo más detallado:

- **Inicio:** lo esencial en un toque — activar/desactivar el enfoque, agrandar o reducir letra (`A−` / `A+`), elegir uno de los 6 ambientes (`Día`, `Estudio`, `Algodón`, `Tarde`, `Nocturno`, `OLED Ámbar`), cambiar el modo de enfoque y adaptar la luz a tu hora local.
- **Luz:** ajusta brillo, calidez, suavidad del haz, contraste alrededor y estilo del marcador/regleta. Incluye una vista previa en vivo.
- **Texto:** cambia fuente, tamaño, interlineado, ancho de página, espaciado cómodo (perfil *WCAG AA* de 1 clic) y textura del papel.
- **Más:** lectura en voz alta y su velocidad, pausas naturales, sonido sutil de clic, reducir animaciones y utilidades.

### 3. Los 4 modos de enfoque
- **Banda:** ilumina una franja horizontal (tú decides cuántas líneas) y la mueves con las flechas o el ratón.
- **Párrafo:** resalta el bloque/párrafo completo que estás leyendo.
- **Barrido:** avanza automáticamente al ritmo que elijas (en palabras por minuto). Ideal para no distraerte; pulsa **`Espacio`** o **`P`** para pausar o reanudar.
- **Puntero:** la luz sigue suavemente el cursor del ratón.

### 4. Subrayar frases y guardar notas
1. Selecciona cualquier frase con el ratón.
2. Haz clic en el botón flotante **Subrayar** (o pulsa **`H`**).
3. Los subrayados se guardan automáticamente para esa URL. Puedes revisarlos, borrar alguno o **exportarlos en Markdown** desde el panel de notas.

### 5. Lectura en voz alta (TTS)
- Pulsa **`V`** (o el botón de voz en el panel) para empezar a escuchar el artículo usando las voces instaladas en tu sistema.
- La lámpara avanza automáticamente al ritmo de la voz. Vuelve a pulsar **`V`** para pausar/detener.

### 6. Atajos de teclado

| Tecla | Acción |
|---|---|
| `Alt + L` | Abrir o cerrar la lámpara |
| `Esc` | Cerrar panel / buscador / lector |
| `↓` / `↑` o `J` / `K` | Bajar o subir una línea |
| `Espacio` | Pausar/reanudar (modo Barrido) o bajar línea |
| `P` | Pausar o reanudar lectura automática |
| `V` | Iniciar o detener lectura en voz alta |
| `H` | Subrayar el texto seleccionado |
| `/` o `Ctrl + F` | Buscar dentro del artículo |
| `T` | Abrir o cerrar el índice de secciones |
| `F` | Pantalla completa |
| `+` / `]` y `-` / `[` | Subir o bajar velocidad (en modo Barrido) |
| `Inicio` / `Fin` | Ir al principio o al final del texto |

---

## Detalles técnicos (para curiosos y desarrolladores)

<details>
<summary><strong>Ver arquitectura, características avanzadas y compilación</strong></summary>

### Aspectos técnicos destacados
- **Máscara óptica universal (Día, Nocturno y OLED Ámbar):** `mask-image` vertical directa sobre el contenedor de lectura (`.lf-clip`) combinada con un halo cálido dedicado (`.lf-dark-glow`) para mantener contraste perceptible incluso sobre fondos `#060606`.
- **Óptica parafoveal direccional (LTR/RTL):** asimetría del haz basada en el rango perceptual de Rayner, con inversión automática cuando el documento o selección usa escritura derecha-a-izquierda (`dir="rtl"`).
- **Acoplamiento circadiano Dim-to-Warm:** al bajar intensidad o activar presets nocturnos, la temperatura efectiva desciende suavemente en Kelvin.
- **Texturas y hardware procedurales (512×512):** generación local de papel (`Algodón`, `Verjurado`, `Lino`) y metal cepillado sin descargar assets externos.
- **Marcadores cinéticos:** rueda dentada animada según el progreso (`--wheel-rot`), filamento de avance integrado en el riel y regleta acrílica iluminada por el borde.
- **Accesibilidad y extracción moderna:** espaciado **WCAG 2.1 SC 1.4.12**, modo *Reducir movimiento*, preservación de **MathML nativo**, *flattening* de **Shadow DOM** y cumplimiento de **Trusted Types**.
- **Inyección bajo demanda (MV3):** el adaptador de extensión usa `activeTab` y funciona en **Chromium** (`service_worker`) y **Firefox 109+** (`background.scripts` + `browser_specific_settings.gecko`), manteniendo cero consumo en pestañas inactivas.

### Estructura del proyecto
```text
lampara-lectora/
├── assets/logo-512.png         # Logo 3D
├── src/
│   ├── core/                   # Motor modular (config, texturas, extractor, subrayados, estilos, UI, TTS)
│   └── adapters/               # Adaptadores duales (Tampermonkey y MV3)
├── extension/                  # Manifest V3, background, popup e iconos PNG (16–128 px)
├── scripts/
│   ├── build.mjs               # Compilador y empaquetador ZIP/XPI sin dependencias
│   └── preview.mjs             # Servidor local de pruebas
├── demo/index.html             # Banco de pruebas (LTR, RTL, MathML, Shadow DOM)
├── docs/EVIDENCIA_CIENTIFICA.md# Revisión científica y auditoría por módulo
├── tests/core.test.mjs         # Pruebas unitarias (Node test runner)
└── dist/
    ├── lampara-lectora.user.js # Userscript compilado
    ├── chromium/               # Extensión MV3 desempaquetada para Chromium
    ├── firefox/                # Extensión MV3 desempaquetada para Firefox
    └── packages/               # Paquetes .zip y .xpi listos para distribuir
```

### Compilar localmente (Node.js 20+, 0 dependencias)
```bash
# Compilar Userscript + Chromium + Firefox (.zip y .xpi), validar sintaxis y correr pruebas
npm run check

# Abrir banco de pruebas local en http://127.0.0.1:4173/
npm run preview
```

### Base científica
El diseño y las calibraciones están documentados en [docs/EVIDENCIA_CIENTIFICA.md](docs/EVIDENCIA_CIENTIFICA.md), separando de forma transparente los módulos con respaldo empírico sólido de las preferencias estéticas opcionales.

</details>

---

## Contacto y soporte

- **Reportar un problema o sugerir una mejora:** abre un issue en [GitHub Issues](https://github.com/Stanyyer/lampara-lectora/issues).
- **Autor:** [@Stanyyer en GitHub](https://github.com/Stanyyer).
- **Apoyar el desarrollo:** si la extensión te ayuda a leer mejor o estudiar con menos fatiga visual, puedes invitarme un café en **[ko-fi.com/stanyyergarcia](https://ko-fi.com/stanyyergarcia)**.

[![Ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/stanyyergarcia)

---

## Licencia

MIT — consulta [LICENSE](LICENSE).
