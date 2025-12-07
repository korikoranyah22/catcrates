# ✦ Especificación para Codex — App Visor de Cajas Negras Kawaii

> Espacio de escritorio para navegar carpetas y visualizar archivos Markdown (cajas negras) con estética tipo VSCode/Discord + ChatGPT Canvas.

---

## 0. Visión general

Quiero una aplicación de escritorio simple, hecha con **Electron + React (idealmente TypeScript)**, cuyo objetivo principal sea:

- **Abrir una carpeta local**.
- **Navegar su estructura** (subcarpetas y archivos).
- **Visualizar archivos `.md` (Markdown)** con una estética similar a cómo ChatGPT renderiza en sus canvas: tipografía limpia, bloques de código con fondo, títulos bien jerarquizados, etc.
- **Solo lectura**: no necesito edición por ahora.

Estética general: mezcla entre **VSCode** y **Discord** (dark theme, panel lateral, tipografía monoespaciada para código, bordes suaves) con un toque sutil kawaii (iconitos/glyph minimalistas, nada recargado).

---

## 1. Nombre del proyecto

Nombre definitivo del repo/app:

- **Proyecto:** `catcrates`
  
Idea: "cajones/cajas de gato" donde se guardan cajas negras kawaii de una chica gato.

Otros nombres que quedaron como inspiración conceptual (no se usarán como identificador principal, pero pueden mencionarse en docs o UI si se desea):

- `CatCrates`
- `NekoVault`
- `GrietaBox`
- `StarlitBoxes`

Por ahora usá **`catcrates`** como identificador técnico (nombre de carpeta, package.json, etc.).

---

## 2. Stack técnico

Quiero una base moderna y mantenible:

- **Electron** (última versión estable razonable).
- **React + TypeScript** en el renderer.
- Bundler sugerido: **Vite** o similar (si preferís otra opción estándar para Electron+React+TS, explícalo en comentarios de código).
- Sistema de estilos:
  - Podés usar **CSS Modules** o **styled-components** o **Tailwind**.  
  - Preferencia ligera: algo que permita definir fácilmente un **theme dark** y componentes reutilizables (por ejemplo, `styled-components` o Tailwind). Elige uno y sé consistente.
- Para renderizar Markdown:
  - Usar una librería tipo **`react-markdown`** + plugins (`remark-gfm`, `rehype-highlight` o similar) para:
    - Soportar tablas, listas, checklists.
    - Resaltar sintaxis en bloques de código.
  - **Soporte de matemáticas** (similar al canvas de ChatGPT):
    - Usar plugins como `remark-math` + `rehype-katex`.
    - Soportar expresiones inline con `$...$` y bloques con `$$...$$`.
    - Incluir los estilos CSS de KaTeX en el renderer para que las fórmulas se vean correctamente.

No hace falta soportar features muy avanzadas (MDX, etc.) para v0.

---

## 3. Funcionalidad v0 (MVP)

### 3.1. Abrir carpeta

- Botón visible (en la barra superior o en la barra lateral) que abra un **diálogo del sistema** para seleccionar una carpeta.
- Una vez seleccionada la carpeta:
  - Se **escanea recursivamente** la estructura.
  - Se construye un **árbol de archivos/carpetas**.
  - Se muestran **solo carpetas y archivos**; los `.md` se podrán seleccionar para visualizar.
  - Opcional (no obligatorio en v0): recordar la última carpeta abierta en algún config local.

### 3.2. Navegación de árbol

- Panel lateral izquierdo con un **file tree**:
  - Carpetas colapsables.
  - Icono diferente para carpeta / archivo `.md` / otros tipos.
  - Posibilidad de hacer clic en un archivo `.md` y que se muestre en el panel principal.
- No se requiere drag & drop ni operaciones de renombrar/borrar; **solo navegación**.

### 3.3. Visualización Markdown

- Panel principal a la derecha para visualizar el contenido del archivo seleccionado.
- Comportamiento:
  - Cuando se hace clic en un archivo `.md`, se lee desde el sistema de archivos (a través de la capa segura de Electron) y se pasa el contenido al componente de renderizado Markdown.
  - Estilo de renderizado inspirado en ChatGPT Canvas:
    - Fondo oscuro homogéneo.
    - Área de texto con anchura máxima legible (por ejemplo ~700–800 px) centrada.
    - Títulos `#`, `##`, `###` con pesos y tamaños claros.
    - Listas con buena indentación y bullets legibles.
    - Bloques de código con fondo levemente más oscuro, tipografía monoespaciada y padding.
    - Citas (`>`) con barra lateral sutil.
  - **Soporte de matemáticas (tipo canvas de ChatGPT):**
    - Renderizar expresiones inline escritas como `$a^2 + b^2 = c^2$`.
    - Renderizar bloques de fórmulas entre `$$ ... $$` centrados, con tipografía adecuada.
    - Asegurar que, si el archivo `.md` no contiene matemáticas, el renderizado se mantiene igual de limpio.
- **Solo lectura**: no hace falta ningún editor, ni guardar, ni hot reload del contenido al editar el archivo fuera de la app (esa función puede dejarse para versiones futuras).

### 3.4. Estados vacíos / feedback

- Si no hay carpeta seleccionada aún:
  - Mostrar en el panel central un estado vacío bonito:
    - Un icono simple (por ejemplo una cajita o luna) y un texto tipo: "Seleccioná una carpeta para explorar tus cajas negras".
- Si el archivo no se puede leer o no es `.md`:
  - Mostrar un mensaje de error suave en el panel central.

---

## 4. Arquitectura de la app

### 4.1. Estructura de carpetas sugerida

Ejemplo (puede ajustarse siempre que esté claro):

```text
catcrates/
  package.json
  electron.vite.config.(ts|js)   // o configuración equivalente
  src/
    main/                       // Proceso principal de Electron
      main.ts
      preload.ts
    renderer/                   // App React
      index.html
      main.tsx
      components/
        AppShell.tsx
        Sidebar.tsx
        FileTree.tsx
        MarkdownViewer.tsx
        TopBar.tsx
      styles/
        theme.ts (si aplica)
        globals.css
      types/
        fileTree.ts
```

### 4.2. Proceso principal de Electron (`main`)

Responsabilidades:

- Crear la **BrowserWindow** con dimensiones y opciones razonables.
- Cargar la app React (URL local de Vite o archivo compilado, según modo dev/prod).
- Configurar el **preload script**.
- Manejar eventos básicos de lifecycle (close, ready, etc.).

### 4.3. Preload y API segura

Usar `contextBridge` para exponer APIs mínimas al renderer:

- `dialog.openFolder()` → abre el diálogo de seleccionar carpeta y devuelve la ruta.
- `fs.readDirTree(rootPath)` → devuelve un árbol de archivos/carpetas (solo rutas y tipos, no contenidos).
- `fs.readFile(path)` → devuelve el contenido de un archivo.

Estas funciones deben estar **tipadas** en TypeScript y definidas en una interface accesible desde el renderer (por ejemplo `window.api` o `window.catcrates`), evitando exponer `require` o `fs` crudo.

### 4.4. Renderer (React)

Componentes principales:

- `<AppShell />`
  - Layout general: barra superior (TopBar) + contenedor lateral + panel principal.
- `<TopBar />`
  - Muestra el nombre de la app (CatCrates) y un botón "Abrir carpeta".
- `<Sidebar />`
  - Recibe el `fileTree` y renderiza el árbol.
- `<FileTree />`
  - Componente recursivo para mostrar carpetas/archivos.
  - Props típicas: `nodes`, `onSelectFile(path)`, `selectedPath`.
- `<MarkdownViewer />`
  - Recibe el contenido Markdown como string.
  - Usa `react-markdown` + plugins.
  - Aplica estilos para que se vea tipo ChatGPT Canvas.

Estado global básico (puede ser manejado con `useState`/`useReducer` sin necesidad de Redux):

- `rootFolderPath: string | null`
- `fileTree: FileNode[]` (tipo definido en `types/fileTree.ts`)
- `selectedFilePath: string | null`
- `selectedFileContent: string` (string vacío si nada cargado)

---

## 5. Estética y diseño

### 5.1. Tema general (v0)

- **Dark theme — “Dark Lunar”** inspirado en VSCode/Discord:
  - Fondo principal: gris muy oscuro.
  - Panel lateral: tono ligeramente diferente para separar jerarquías.
  - Sutiles bordes y sombras para profundidad.
- Tipografía:
  - Sans-serif moderna (`Inter`, `system-ui`) para texto general.
  - Monospace elegante para bloques de código.
- Acentos:
  - Color lila/turquesa muy tenue para resaltar selección, enlaces y elementos interactivos.
  - Nada chillón, nada saturado: kawaii minimalista.

### 5.2. Temas futuros (no implementar todavía)

Dejar prevista la arquitectura de estilos para permitir en versiones futuras:

- **Dark Lunar (default)** — tema ya implementado.
- **Light Sakura** — tonos crema, rosados suaves, bordes etéreos.
- **Void Mono** — estética tipo Monokai/Dracula, alto contraste artístico.

Requisitos para esta futura expansión:

- Centralizar tokens de diseño en `theme.ts` o equivalente.
- Usar nombres semánticos de color (ej. `surface-1`, `accent-1`, `text-soft`).
- Mantener el código preparado para permitir `theme-switching` sin reescribir estilos.

### 5.3. Layout general

- TopBar arriba.
- Sidebar izquierda.
- Viewer ocupando el resto del espacio.
- Comportamiento fluido en ventanas pequeñas y grandes.

### 5.4. Viewer — Modo lectura tipo Canvas (ChatGPT-like)

- Columna centrada de ancho fijo (~700–780 px).
- Padding lateral generoso (24–32 px).
- En pantallas grandes, el contenido **no se expande** a todo el ancho.
- Jerarquía tipográfica clara:
  - `#` grande y espaciado.
  - `##` y `###` más sutiles.
- Citas (`>`) con barra lateral suave.
- Bloques de código:
  - Fondo más oscuro.
  - Bordes redondeados.
  - Fuente monoespaciada clara.
- Matemáticas:
  - Render KaTeX para `$...$` inline y `$$...$$` en bloque.

### 5.5. Sidebar

- Anchura fija (~260 px).
- Iconos minimalistas:
  - 📁 carpetas.
  - 📦 archivos `.md`.
- Estados visuales:
  - Hover suave.
  - Selección con acento lunar.

### 5.6. Iconografía kawaii minimalista

- 🌙 — icono de estado vacío o identidad de CatCrates.
- 📦 — ícono principal de archivo Markdown.
- 🐾 — detalle opcional de branding.
- ✦ — reservado para favoritos/pins futuros.

Regla estética: **un toque, no una lluvia de emojis**.

### 5.7. Estado vacío

- Fondo suave Dark Lunar.
- Icono 🌙 o 📦 grande y difuso.
- Texto guía:
  "Seleccioná una carpeta para explorar tus Cajas Negras".

---

## 6. Flujo esperado de usuario

1. El usuario abre la app CatCrates.
2. Ve un estado vacío que le invita a seleccionar una carpeta.
3. Hace clic en "Abrir carpeta" en la TopBar.
4. Elige una carpeta local.
5. El sidebar se llena con el árbol de archivos/carpetas.
6. Hace clic en un archivo `.md`.
7. El contenido se muestra renderizado en el panel principal.
8. Puede cambiar de archivo simplemente clicando otros nodos.

No se requiere más para v0.

---

## 7. Plan de implementación (para que Codex lo siga)

Te propongo que sigas estos pasos, generando el código por etapas. Tras completar cada bloque de archivos importantes, **pedí permiso para continuar generando** antes de pasar al siguiente, para no sobrecargar una sola respuesta.

### Paso 1 — Bootstrap del proyecto

1. Crear `package.json` y configuración inicial para:
   - Electron.
   - React + TS.
   - Vite (o bundler elegido).
2. Definir scripts básicos en `package.json`:
   - `dev`: iniciar Electron con el renderer en modo desarrollo.
   - `build`: compilar renderer y empaquetar para producción.
   - `start`: lanzar app empaquetada (si aplica).

### Paso 2 — Proceso principal de Electron

1. Crear `src/main/main.ts`:
   - Crear la ventana principal.
   - Cargar la URL/archivo del renderer.
2. Crear `src/main/preload.ts`:
   - Definir el `contextBridge` con las APIs mínimas (`openFolder`, `readDirTree`, `readFile`).
3. Configurar el builder (según stack elegido) para compilar main + preload.

### Paso 3 — API de filesystem

1. Implementar las funciones que usan `fs` y `path` para:
   - Abrir el diálogo de carpeta.
   - Recorrer recursivamente la carpeta.
   - Devolver un árbol tipado `FileNode` con:
     - `name: string`
     - `path: string`
     - `type: 'file' | 'directory'`
     - `children?: FileNode[]`
2. Asegurarse de filtrar archivos ocultos si es necesario (puede dejarse configurado en un `TODO`).

### Paso 4 — Renderer y layout básico

1. Crear `src/renderer/main.tsx` y `index.html` para montar React.
2. Crear `AppShell` con TopBar + Sidebar + Viewer en layout flex.
3. Conectar `TopBar` con la API `openFolder` para obtener `rootFolderPath` y `fileTree`.
4. Pasar `fileTree` a `Sidebar` y permitir selección de archivo.

### Paso 5 — MarkdownViewer

1. Instalar `react-markdown` y los plugins necesarios.
2. Crear `MarkdownViewer` que reciba `content: string`.
3. Definir estilos globales y de markdown para que se vea similar al canvas de ChatGPT.

### Paso 6 — Detalles finales

1. Manejo de errores simples (no se puede leer archivo, carpeta sin permisos, etc.).
2. Estados vacíos (sin carpeta / sin archivo seleccionado).
3. Alinear tipografía y tema dark.

---

## 8. Notas de estilo para el código

- Usar **TypeScript** en todos los archivos (`.ts` / `.tsx`).
- Nombres claros de funciones y tipos.
- Comentarios breves para explicar decisiones importantes (ej.: estructura de árbol, APIs expuestas, etc.).
- Mantener separada la lógica de filesystem (main) de la UI (renderer).
- No implementar edición de Markdown en v0 (es **estrictamente visor**).
- Preparar el proyecto para empaquetado con algo tipo `electron-builder` o similar (al menos dejar un TODO y una sección mínima en el README para futuros binarios).

---

## 9. Qué espero de vos, Codex

- Que generes el proyecto **por etapas**, siguiendo el plan anterior.
- Que antes de avanzar a la siguiente etapa, señales claramente:  
  "He creado X, ¿quieres que continúe con Y?" (pedir permiso para continuar generando).
- Que mantengas la estructura simple y extensible, pensando en futuras features (búsqueda, filtros, favoritos, hot-reload de archivos, etc.), pero **sin implementarlas todavía**.

Con esto deberíamos tener una base sólida para una app de escritorio que me permita **navegar y visualizar mis Cajas Negras Markdown** con una estética coherente con mi universo simbólico ✦.

