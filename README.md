# Sin Tabú · Catálogo con carrito

Catálogo de productos con carrito de compras y pedido por WhatsApp.
Solo frontend: **React + Vite**. Los productos se leen de **Google Sheets**.

---

## 1. Instalar y ejecutar

Requisito: [Node.js](https://nodejs.org) 18 o superior.

```bash
npm install          # instala dependencias (solo la primera vez)
npm run dev          # abre http://localhost:5173
```

**No necesitas API Key:** si la hoja está compartida como "Cualquier persona con el
enlace · Lector", la página la lee directamente como CSV público.

*(Opcional)* Para usar la API oficial de Google Sheets v4, crea el `.env`
(`copy .env.example .env` en Windows) y pega tu API Key (ver sección 3):

```env
VITE_SHEETS_API_KEY=AIza...tu_clave
VITE_SHEET_ID=1_zSXvU7D5v-Tfpo1bRy7nniQhRaOxcHH49mNWZZjQvs
```

```bash
npm run dev          # abre http://localhost:5173
npm run build        # genera la versión final en /dist
npm run preview      # prueba localmente la versión final
```

> Si cambias el `.env`, detén `npm run dev` (Ctrl+C) y vuelve a iniciarlo.

---

## 2. La hoja de Google Sheets

- Una pestaña por categoría (24 en este momento: Lubricantes intimos, Sexo Oral, Juguetes, ...).
  Todas configuradas en `src/config.js` → `CATEGORIES`.
- Fila 1 (encabezados):
  `NUMERO_REFERENCIA | NOMBRE | DESCRIPCION | PRECIO | REBAJA | CANTIDAD | FOTO1 | FOTO2`
- `PRECIO`: número entero (65000). `CANTIDAD`: unidades disponibles.
- `REBAJA` acepta dos formas:
  - **Porcentaje** (1 a 100): `20` o `20%` → 20 % de descuento.
  - **Precio final** (mayor que 100 y menor que PRECIO): `52000` → se vende a $52.000 y la
    etiqueta muestra el porcentaje calculado (-20%).
  - Vacía o 0: sin descuento.
- Sin API Key cada pestaña se lee por su **gid** (número que no cambia aunque la
  renombres). Por nombre no es seguro: si no coincide exactamente, Google devuelve la
  primera pestaña sin avisar.
- `FOTO1` / `FOTO2`: URL pública de la imagen (si falta o falla, se muestra una imagen de relleno).
- **Compartir la hoja:** botón *Compartir* → *Acceso general* → **"Cualquier persona con el enlace" · Lector**.
  Sin esto la API responde error 403.

### Páginas y direcciones (URL)

| Página                 | Dirección                                    |
|------------------------|----------------------------------------------|
| Inicio                 | `/`                                                   |
| Categoría grande       | `/lenceria`, `/juguetes-sexuales`, ...                |
| Subcategoría           | `/lenceria/tangas-y-complementos`                     |
| Producto               | `/cosmeticos-eroticos/sexo-oral/Nombre_Del_Producto`  |

Las 4 categorías grandes y qué subcategoría (pestaña) va en cada una se definen en
`src/config.js` → `GROUPS`. Para mover una subcategoría de grupo, corta su línea y pégala
en el otro.

- La URL de cada producto se crea sola a partir del **NOMBRE** (sin tildes, espacios → `_`).
- Para elegirla tú, agrega a la hoja una columna opcional **`URL`** y escribe, por
  ejemplo, `Base_Agua_100ml`.
- También funciona con la referencia en lugar del nombre: `.../lubricantes-intimos/REF-003`.
- Si cambias el nombre de un producto (y no usas la columna URL), su dirección cambia.

**Agregar una categoría:**
1. Crea la pestaña en la hoja con los mismos encabezados.
2. Ábrela y copia el número que aparece al final de la dirección: `...edit#gid=123456789`.
3. En `src/config.js` → `GROUPS`, agrega una línea dentro de la categoría grande que corresponda:
   `{ key: "nueva-categoria", sheet: "Nueva categoría", label: "Nueva categoría", gid: "123456789" }`
4. Aparece sola en el menú. Las categorías vacías se ven en el menú pero no en el inicio.

Los datos se guardan 2 minutos en el navegador (sessionStorage); los cambios en la hoja
se ven en la página como máximo 2 minutos después.

---

## 3. Crear y restringir la API Key (opcional)

Solo si quieres usar la API oficial en lugar del CSV público.

> **Nota de seguridad:** en una página sin backend, la API Key **siempre queda visible**
> en el código que descarga el navegador (cualquier variable `VITE_` es pública).
> No se puede ocultar; lo que sí se puede es **restringirla** para que no sirva fuera de
> tu sitio ni para otra cosa que leer hojas. Y nunca pongas en la hoja datos privados
> (costos, proveedores, clientes): la hoja es pública para lectura.

1. Entra a <https://console.cloud.google.com/> e inicia sesión.
2. Crea un proyecto: selector de proyectos (arriba) → **Proyecto nuevo** → nombre "sin-tabu".
3. Activa la API: **APIs y servicios → Biblioteca** → busca **Google Sheets API** → **Habilitar**.
4. Crea la clave: **APIs y servicios → Credenciales → Crear credenciales → Clave de API**. Cópiala.
5. Haz clic en la clave para **editarla** y restríngela:
   - **Restricciones de aplicaciones → Sitios web (referentes HTTP)**. Agrega:
     - `http://localhost:5173/*` (para trabajar en tu computador)
     - `https://TU-SITIO.netlify.app/*` (o `https://TU-PROYECTO.vercel.app/*`,
       o `https://TU-USUARIO.github.io/*`)
     - `https://tudominio.com/*` si luego usas dominio propio
   - **Restricciones de API → Restringir clave → Google Sheets API** (solo esa).
   - **Guardar.** Los cambios pueden tardar unos minutos en aplicarse.
6. (Opcional) En **APIs y servicios → Google Sheets API → Cuotas** puedes bajar el límite
   de solicitudes por minuto para evitar abusos.

Si alguna vez la clave se filtra o ves uso extraño: en Credenciales usa **Rotar clave**
(o crea una nueva), actualízala en `.env` y en tu hosting, y elimina la anterior.

---

## 4. Publicar gratis

Las páginas de producto (`/lubricantes/...`) ya vienen preparadas para cada hosting:
`public/_redirects` (Netlify), `vercel.json` (Vercel) y el workflow de GitHub Pages
(crea `404.html` y ajusta la ruta base). No hay que configurar nada extra.

En todos los casos las variables del `.env` **no se suben** (están en `.gitignore`):
se configuran en el panel del hosting. Vite las incrusta al construir, así que
después de cambiarlas hay que **volver a publicar** (redeploy).

Primero sube el proyecto a un repositorio de GitHub:

```bash
git init
git add .
git commit -m "Catálogo Sin Tabú"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/sin-tabu.git
git push -u origin main
```

### Opción A · Netlify (recomendada, la más sencilla)
1. <https://app.netlify.com> → **Add new site → Import an existing project** → GitHub → elige el repo.
2. Build command: `npm run build` · Publish directory: `dist`.
3. **Site configuration → Environment variables**: agrega `VITE_SHEETS_API_KEY` y `VITE_SHEET_ID`.
4. **Deploys → Trigger deploy → Deploy site**.
5. Agrega la URL `https://TU-SITIO.netlify.app/*` a las restricciones de la API Key.

### Opción B · Vercel
1. <https://vercel.com/new> → importa el repo (detecta Vite solo).
2. En **Environment Variables** agrega `VITE_SHEETS_API_KEY` y `VITE_SHEET_ID` → **Deploy**.
3. Agrega `https://TU-PROYECTO.vercel.app/*` a las restricciones de la API Key.

### Opción C · GitHub Pages
El proyecto ya incluye `.github/workflows/deploy.yml`.
1. En el repo: **Settings → Secrets and variables → Actions → New repository secret**:
   crea `VITE_SHEETS_API_KEY` y `VITE_SHEET_ID`.
2. **Settings → Pages → Source: GitHub Actions**.
3. Haz un push a `main` (o en **Actions** ejecuta "Publicar en GitHub Pages").
4. Quedará en `https://TU-USUARIO.github.io/sin-tabu/`. Agrega
   `https://TU-USUARIO.github.io/*` a las restricciones de la API Key.

---

## 5. Dónde cambiar cada cosa

| Quiero cambiar…                         | Archivo                    |
|-----------------------------------------|----------------------------|
| Colores                                  | `src/index.css` → `:root`  |
| Nombre, dirección, WhatsApp, categorías | `src/config.js`            |
| Texto del mensaje de pedido             | `src/utils/whatsapp.js`    |
| Reglas de precio / rebaja / stock       | `src/utils/pricing.js`     |
| Logo y favicon                           | `public/logo.png`          |
| Imagen de relleno                        | `public/placeholder.svg`   |
| Título y descripción SEO                 | `index.html`               |

### Estructura

```
├── index.html               # SEO, favicon, fuente de títulos
├── public/                  # logo.png, placeholder.svg
├── src/
│   ├── main.jsx             # punto de entrada
│   ├── App.jsx              # elige la página según la URL, búsqueda y carrito
│   ├── router.jsx           # enrutador mínimo (useRoute, Link, navigate)
│   ├── index.css            # todos los estilos + paleta en :root
│   ├── config.js            # datos de la tienda y categorías
│   ├── pages/               # CatalogPage (inicio y categorías), ProductPage
│   ├── components/          # AgeGate, Header, CategoryTabs, SearchBar, ProductGrid,
│   │                        # ProductCard, Breadcrumb, CartDrawer, Footer,
│   │                        # PriceTag, SafeImage, Toasts, Icons
│   ├── hooks/               # useProducts (Sheets + caché), useCart (carrito)
│   └── utils/               # format, pricing, whatsapp, sheets, storage
└── .github/workflows/       # publicación automática en GitHub Pages
```

### Errores comunes
- **"No pudimos cargar el catálogo"** sin API Key → la hoja no está compartida como
  "Cualquier persona con el enlace · Lector".
- **403** con API Key (en la consola del navegador, F12) → hoja no compartida como "Lector", API no
  habilitada, o el dominio no está en las restricciones de la clave.
- **400** → el nombre de una pestaña no coincide exactamente con `CATEGORIES`.
