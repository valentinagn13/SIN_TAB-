// =====================================================================
// FORMATO DE TEXTO Y PRECIOS
// =====================================================================

/**
 * Formatea un número como pesos colombianos: 65000 -> "$65.000".
 * Se hace a mano (y no con Intl) porque el locale "es" no agrupa
 * números de 4 cifras (mostraría "$5000" en vez de "$5.000").
 */
export function formatPrice(value) {
  const n = Math.round(Number(value) || 0);
  const sign = n < 0 ? '-' : '';
  const digits = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}$${digits}`;
}

/**
 * Convierte un texto en una URL amigable:
 * "Lubricante Base Agua 100 ml" -> "Lubricante_Base_Agua_100_ml".
 */
export function slugify(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ñ/gi, 'n')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/** Quita tildes y pasa a minúsculas, para búsquedas tolerantes. */
export function normalizeText(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}
