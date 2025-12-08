# CatCrates

CatCrates es un visor de escritorio para navegar carpetas locales y leer archivos Markdown con un estilo dark kawaii inspirado en VSCode/Discord.
Ahora incluye selector de tema (Dark Lunar, Rose Milk y Midnight Neko) y soporte de lectura para `.md`, `.txt` y `.yaml`.

## Stack
- Electron + preload seguro con `contextBridge`.
- React + TypeScript para el renderer, empaquetado con `electron-vite` y Vite.
- Renderizado Markdown con `react-markdown`, soporte GFM, bloques de código, tablas y matemáticas (`remark-math` + `rehype-katex`).

## Pasos para ejecutar el proyecto

1. **Instalar dependencias**
   ```bash
   npm install
   ```
   > Si tu entorno bloquea el acceso al registry, configura tu proxy o añade un `.npmrc` apropiado antes de instalar.

2. **Modo desarrollo**: abre la app con recarga rápida para el renderer.
   ```bash
   npm run dev
   ```

3. **Compilar para producción**: genera los artefactos de main, preload y renderer.
   ```bash
   npm run build
   ```

4. **Previsualizar la build**: ejecuta la aplicación empaquetada localmente.
   ```bash
   npm run preview
   ```

5. **Generar instaladores**: crea paquetes listos para distribución con electron-builder.
   ```bash
   npm run dist
   ```

### Flujo de uso dentro de la app
1. En la TopBar, pulsa **“Abrir carpeta”** para elegir un directorio local y selecciona tu tema favorito.
2. Navega el árbol de la izquierda; los archivos soportados (`.md`, `.txt`, `.yaml`) muestran iconos diferenciados.
3. Haz clic en un archivo para ver su contenido con formato tipo canvas (código, tablas y matemáticas para Markdown, bloque de código para texto plano y YAML).
4. Si no has seleccionado una carpeta aún, verás un estado vacío con un mensaje guía.

## Scripts
- `npm run dev` — inicia Electron en modo desarrollo con el renderer de Vite.
- `npm run build` — empaqueta main, preload y renderer listos para distribución.
- `npm run preview` — ejecuta la build resultante.
- `npm run dist` — genera instaladores (AppImage/NSIS/DMG) a partir de la build de producción.

> Nota: electron-builder ya está integrado; asegúrate de tener las herramientas nativas requeridas por tu sistema para crear los instaladores.

## Estructura
```
src/
  main/        # Proceso principal y preload
  renderer/    # Aplicación React
  shared/      # Tipos compartidos
```
