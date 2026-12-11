// =====================================================================
// LECTURA DE GOOGLE SHEETS
// Dos modos (se elige solo según exista o no la API Key):
//   - API v4 con API Key:  sheets.googleapis.com/v4/...
//   - Sin API Key:         CSV público de la hoja (docs.google.com/.../gviz)
// =====================================================================
import { SHEETS } from '../config.js';
import { parseInteger, parseStock, resolvePricing } from './pricing.js';
import { slugify } from './format.js';

/** Normaliza un encabezado: " Descripción " -> "DESCRIPCION". */
function normalizeHeader(header) {
  return String(header ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '_');
}

/**
 * Convierte la matriz de valores de la hoja en objetos usando la fila 1
 * como encabezados. Recorta espacios e ignora filas vacías.
 */
export function rowsToObjects(values = []) {
  if (!values.length) return [];
  const headers = values[0].map(normalizeHeader);

  return values
    .slice(1)
    .map((row) => {
      const obj = {};
      headers.forEach((h, i) => {
        if (h) obj[h] = String(row[i] ?? '').trim();
      });
      return obj;
    })
    .filter((obj) => Object.values(obj).some((v) => v !== ''));
}

/**
 * Lector de CSV sencillo: respeta comillas, comas y saltos de línea
 * dentro de los textos (por ejemplo, en DESCRIPCION).
 */
export function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"'; // comilla escapada ""
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (c !== '\r') {
      field += c;
    }
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/** Convierte una fila (objeto) en un producto listo para la interfaz. */
export function toProduct(row, category, index) {
  const ref = row.NUMERO_REFERENCIA || `SIN-REF-${index + 1}`;
  const price = parseInteger(row.PRECIO);
  const { discount, finalPrice } = resolvePricing(price, row.REBAJA);

  return {
    // El id combina categoría + referencia por si una referencia se repite en otra pestaña
    id: `${category.key}:${ref}`,
    ref,
    // URL amigable: se toma de la columna opcional "URL"; si no existe, del NOMBRE
    slug: slugify(row.URL || row.NOMBRE) || slugify(ref),
    name: row.NOMBRE,
    description: row.DESCRIPCION || '',
    price,
    discount,
    finalPrice,
    stock: parseStock(row.CANTIDAD),
    // ESTRELLA: 1 = producto central del carrusel destacado, 2, 3, 4... a los lados. Vacío = 0 (no destacado)
    star: parseInteger(row.ESTRELLA),
    photo1: row.FOTO1 || '',
    photo2: row.FOTO2 || '',
    category: category.key, // subcategoría
    group: category.group, // categoría grande
    categoryLabel: category.label,
  };
}

/** Convierte las filas crudas de una pestaña en productos. */
function rowsToProducts(values, category) {
  const usedSlugs = new Set();

  return rowsToObjects(values)
    .filter((row) => row.NOMBRE) // sin nombre no se puede mostrar
    .map((row, i) => {
      const product = toProduct(row, category, i);
      // Si dos productos generan la misma URL, se le agrega la referencia al segundo
      let slug = product.slug;
      if (usedSlugs.has(slug.toLowerCase())) slug = `${slug}_${slugify(product.ref)}`;
      usedSlugs.add(slug.toLowerCase());
      return { ...product, slug, path: `/${category.group}/${category.key}/${slug}` };
    });
}

/**
 * Modo API v4: UNA sola petición (batchGet) trae todas las pestañas,
 * para no gastar cuota con muchas categorías.
 */
async function fetchAllWithApi(categories, signal) {
  const id = encodeURIComponent(SHEETS.sheetId);
  // Los nombres van entre comillas simples por los espacios y tildes
  const ranges = categories.map((c) => `ranges=${encodeURIComponent(`'${c.sheet.replace(/'/g, "''")}'`)}`).join('&');
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${id}/values:batchGet?${ranges}&key=${encodeURIComponent(SHEETS.apiKey)}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    // 400: alguna pestaña mal escrita · 403: API Key inválida/restringida · 404: ID de hoja incorrecto
    let detail = '';
    try {
      detail = (await response.json())?.error?.message ?? '';
    } catch {
      /* sin detalle */
    }
    throw new Error(`Google Sheets respondió ${response.status}. ${detail}`);
  }
  const { valueRanges = [] } = await response.json();
  return categories.flatMap((c, i) => rowsToProducts(valueRanges[i]?.values ?? [], c));
}

/**
 * Modo CSV público: una petición por pestaña, identificada por su gid.
 * (Por nombre NO es seguro: si el nombre no coincide exactamente, Google
 * devuelve la primera pestaña sin avisar.)
 */
async function fetchCategoryCsv(category, signal) {
  const id = encodeURIComponent(SHEETS.sheetId);
  const which = category.gid != null ? `gid=${encodeURIComponent(category.gid)}` : `sheet=${encodeURIComponent(category.sheet)}`;
  const url = `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1&${which}`;

  const response = await fetch(url, { signal });
  const text = await response.text();
  if (!response.ok || text.trimStart().startsWith('<')) {
    // Si devuelve HTML, la hoja no está compartida como pública
    throw new Error(
      `No se pudo leer la pestaña "${category.sheet}" (${response.status}). ` +
        '¿La hoja está compartida como "Cualquier persona con el enlace · Lector"?'
    );
  }
  return rowsToProducts(parseCSV(text), category);
}

/**
 * Descarga todas las categorías.
 * En modo CSV, si alguna pestaña falla se muestran las demás; solo se
 * considera error si no se pudo leer ninguna.
 */
export async function fetchAllProducts(categories, signal) {
  if (SHEETS.apiKey) return fetchAllWithApi(categories, signal);

  const results = await Promise.allSettled(categories.map((c) => fetchCategoryCsv(c, signal)));
  const failed = results.filter((r) => r.status === 'rejected');
  failed.forEach((r) => console.error(r.reason));
  if (failed.length === results.length) throw failed[0].reason;
  return results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
}
