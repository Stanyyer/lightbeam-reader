# Cómo contribuir

Gracias por tu interés en mejorar **Lámpara de Lectura Nocturna**.

## Flujo de desarrollo

1. Edita únicamente los módulos fuente en `src/` o los recursos en `extension/`. No edites `dist/` directamente.
2. Ejecuta `npm run check` para compilar ambos targets (Userscript y Extensión MV3), validar la sintaxis y correr las pruebas unitarias.
3. Prueba tus cambios en el navegador con `npm run preview` abriendo `http://127.0.0.1:4173/`.
4. Si añades una función de ergonomía visual o lectura, documenta su base empírica en `docs/EVIDENCIA_CIENTIFICA.md` y evita promesas sin respaldo en los textos de interfaz.
