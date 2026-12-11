// =====================================================================
// CONFIGURACIÓN GENERAL DE LA TIENDA
// Todo lo que normalmente se quiere cambiar está aquí.
// =====================================================================

export const STORE = {
  name: 'Sin Tabú',
  tagline: 'Boutique Erótica',
  slogan: 'Estimula tus sentidos',
  address: 'Carrera 20 # 26-10, Centro, Manizales, Colombia',
  // Horario de la tienda física (se muestra en el pie de página)
  hours: 'Tienda física: lun. a vie. 9:30 am a 6:00 pm · sáb. hasta 5:30 pm',
  whatsappDisplay: '301 547 1861',
  // Formato internacional (57 = Colombia), sin "+" ni espacios, para wa.me
  whatsappNumber: '573015471861',
  // Redes sociales (se muestran en el pie de página)
  instagram: [
    { user: '@sin_tabu_col', url: 'https://www.instagram.com/sin_tabu_col/' },
    { user: '@sintabulenceria_col', url: 'https://www.instagram.com/sintabulenceria_col/' },
  ],
};

// =====================================================================
// CATEGORÍAS GRANDES (GROUPS) Y SUBCATEGORÍAS
// Cada subcategoría es una pestaña de la hoja de Google Sheets.
// Direcciones:  /categoria-grande  ·  /categoria-grande/subcategoria
//               /categoria-grande/subcategoria/Nombre_Producto
//
// Para agregar una subcategoría: crea la pestaña en la hoja (con los mismos
// encabezados) y agrega una línea dentro del grupo que corresponda.
//   key:   lo que va en la URL (minúsculas, sin tildes ni espacios). Debe ser
//          único en toda la tienda, aunque esté en otro grupo.
//   sheet: nombre EXACTO de la pestaña en Google Sheets
//   label: texto que ve el cliente
//   gid:   número de la pestaña. Se ve en la barra de direcciones al abrirla:
//          ...edit#gid=2083432924. No cambia si renombras o mueves la pestaña.
// Para mover una subcategoría a otro grupo, corta su línea y pégala en el otro.
// Las subcategorías sin productos se ven en los menús con "Próximamente".
// =====================================================================
export const GROUPS = [
  {
    key: 'cosmeticos-eroticos',
    label: 'Cosméticos eróticos',
    short: 'Cosméticos',
    description: 'Lubricantes, aceites de masaje, estimulantes, retardantes, feromonas y preservativos.',
    subcategories: [
      { key: 'lubricantes-intimos', sheet: 'Lubricantes intimos', label: 'Lubricantes íntimos', gid: '0' },
      { key: 'lubricantes-anales', sheet: 'Lubricantes anales', label: 'Lubricantes anales', gid: '1950268844' },
      { key: 'sexo-oral', sheet: 'Sexo Oral', label: 'Sexo oral', gid: '2083432924' },
      { key: 'multiorgasmos', sheet: 'Multiorgasmos', label: 'Multiorgasmos', gid: '665998253' },
      { key: 'estrechantes', sheet: 'Estrechantes', label: 'Estrechantes', gid: '2108174544' },
      { key: 'retardantes', sheet: 'Retardantes', label: 'Retardantes', gid: '533514527' },
      { key: 'estimulantes-femeninos', sheet: 'Estimulantes femeninos', label: 'Estimulantes femeninos', gid: '1318461590' },
      { key: 'energizantes', sheet: 'Energizantes', label: 'Energizantes', gid: '886153085' },
      { key: 'potenciadores-masculinos', sheet: 'Potenciadores masculinos', label: 'Potenciadores masculinos', gid: '772770306' },
      { key: 'masajes-sensuales', sheet: 'Para masajes sensuales', label: 'Para masajes sensuales', gid: '2051454841' },
      { key: 'feromonas', sheet: 'Feromonas', label: 'Feromonas', gid: '1830011897' },
      { key: 'preservativos', sheet: 'Preservativos', label: 'Preservativos', gid: '1913894123' },
    ],
  },
  {
    key: 'juguetes-sexuales',
    label: 'Juguetes sexuales',
    short: 'Juguetes',
    description: 'Vibradores, balas, dildos, anillos, juguetes anales y masculinos.',
    subcategories: [
      { key: 'juguetes', sheet: 'Juguetes', label: 'Juguetes', gid: '713968353' },
      { key: 'vibradores', sheet: 'Vibradores', label: 'Vibradores', gid: '804696567' },
      { key: 'balas-y-huevos', sheet: 'Balas y huevos vibradores', label: 'Balas y huevos vibradores', gid: '865014695' },
      { key: 'dildos', sheet: 'Dildos', label: 'Dildos', gid: '862232839' },
      { key: 'anillos-y-fundas', sheet: 'Anillos y fundas', label: 'Anillos y fundas', gid: '1233302862' },
      { key: 'anales', sheet: 'Anales', label: 'Anales', gid: '926935439' },
      { key: 'juguetes-masculinos', sheet: 'Juguetes masculinos', label: 'Juguetes masculinos', gid: '711607042' },
    ],
  },
  {
    key: 'lenceria',
    label: 'Lencería',
    short: 'Lencería',
    description: 'Lencería, disfraces, tangas y complementos para sorprender.',
    subcategories: [
      { key: 'lenceria-y-disfraces', sheet: 'Lencería y disfraces', label: 'Lencería y disfraces', gid: '1170935832' },
      { key: 'tangas-y-complementos', sheet: 'Tangas y complementos', label: 'Tangas y complementos', gid: '1468535729' },
    ],
  },
  {
    key: 'juegos-eroticos',
    label: 'Juegos eróticos',
    short: 'Juegos',
    description: 'Sado, fetiches y juegos para encender la complicidad en pareja.',
    subcategories: [
      { key: 'sado-y-fetiches', sheet: 'Sado y fetiches', label: 'Sado y fetiches', gid: '1367925886' },
      { key: 'juegos', sheet: 'Juegos eróticos', label: 'Juegos eróticos', gid: '2027277774' },
    ],
  },
  {
    // Categoría propia (antes estaba dentro de Cosméticos eróticos).
    // La subcategoría usa la clave "cositas" para que la dirección no repita
    // el nombre: /cositas-varias/cositas/producto
    key: 'cositas-varias',
    label: 'Cositas varias',
    short: 'Cositas varias',
    description: 'Detalles, accesorios y sorpresas para darle un toque distinto a la intimidad.',
    subcategories: [{ key: 'cositas', sheet: 'Cositas varias', label: 'Cositas varias', gid: '19589054' }],
  },
];

// Lista plana de subcategorías (cada una sabe a qué grupo pertenece).
// Es la que se usa para leer la hoja.
export const CATEGORIES = GROUPS.flatMap((g) =>
  g.subcategories.map((s) => ({ ...s, group: g.key, groupLabel: g.label }))
);

// Conexión con Google Sheets.
// - Con VITE_SHEETS_API_KEY en el .env: usa la API oficial v4.
// - Sin API Key: lee la hoja pública como CSV (la hoja debe estar compartida
//   como "Cualquier persona con el enlace · Lector"). No necesita configuración.
export const SHEETS = {
  apiKey: import.meta.env.VITE_SHEETS_API_KEY || '',
  sheetId: import.meta.env.VITE_SHEET_ID || '1_zSXvU7D5v-Tfpo1bRy7nniQhRaOxcHH49mNWZZjQvs',
  cacheMinutes: 2, // tiempo que se reutilizan los datos antes de volver a pedirlos
  timeoutMs: 15000, // tiempo máximo de espera por respuesta
};

// Claves usadas en localStorage / sessionStorage
export const STORAGE_KEYS = {
  ageGate: 'sintabu_mayor_de_edad',
  cart: 'sintabu_carrito_v1',
  productsCache: 'sintabu_productos_v7',
};

// Rutas de imágenes en /public (BASE_URL hace que funcionen en GitHub Pages)
export const ASSETS = {
  logo: `${import.meta.env.BASE_URL}logo.png`,
  // Versión minimalista (solo "Sin Tabú" + corazón, fondo transparente) para el encabezado
  logoHeader: `${import.meta.env.BASE_URL}logo-header.png`,
  placeholder: `${import.meta.env.BASE_URL}placeholder.svg`,
};
