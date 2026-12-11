// =====================================================================
// REGLAS DE PRECIO, REBAJA Y STOCK
// =====================================================================

/**
 * Convierte el texto de una celda a número entero.
 * Acepta "65000", "65.000", "$ 65.000", "65,000" y "$65.000,00".
 * Si está vacía o no es un número, devuelve 0.
 */
export function parseInteger(value) {
  if (value === null || value === undefined) return 0;
  let text = String(value).trim();
  if (!text) return 0;
  // Quita decimales de 1-2 cifras al final (",00" o ".50"), sin tocar miles (".000")
  text = text.replace(/[.,]\d{1,2}$/, '');
  const n = parseInt(text.replace(/[^\d-]/g, ''), 10);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Interpreta la columna REBAJA. Acepta dos formas de escribirla:
 *   1. PORCENTAJE (1 a 100): "20", "20%" o "12,5"  -> 20 % de descuento.
 *   2. PRECIO FINAL (mayor que 100 y menor que PRECIO): "52000" -> se vende a $52.000
 *      y el porcentaje de la etiqueta se calcula solo (65.000 -> 52.000 = -20%).
 * Vacía, 0, negativa o mayor/igual al precio: sin descuento.
 * Devuelve { discount (porcentaje), finalPrice }.
 */
export function resolvePricing(price, rawDiscount) {
  const none = { discount: 0, finalPrice: Math.round(price) };
  const text = String(rawDiscount ?? '').trim();
  if (!text || price <= 0) return none;

  // Con "%" siempre es porcentaje
  if (text.includes('%')) {
    const pct = parseFloat(text.replace('%', '').replace(',', '.'));
    return pct > 0 && pct <= 100 ? { discount: pct, finalPrice: getFinalPrice(price, pct) } : none;
  }

  // Número pequeño (≤ 100) sin separador de miles: porcentaje
  const asNumber = parseFloat(text.replace(',', '.'));
  if (Number.isFinite(asNumber) && asNumber > 0 && asNumber <= 100 && !/\d[.,]\d{3}/.test(text)) {
    return { discount: asNumber, finalPrice: getFinalPrice(price, asNumber) };
  }

  // Número grande: es el precio final con rebaja
  const finalPrice = parseInteger(text);
  if (finalPrice > 0 && finalPrice < price) {
    return { discount: ((price - finalPrice) / price) * 100, finalPrice };
  }
  return none;
}

/** Precio final = PRECIO − (PRECIO × REBAJA / 100), redondeado al entero. */
export function getFinalPrice(price, discount) {
  if (!discount) return Math.round(price);
  return Math.round(price - (price * discount) / 100);
}

/** Texto de la etiqueta de descuento: 20 -> "-20%". */
export function discountLabel(discount) {
  return `-${Math.round(discount)}%`;
}

/** CANTIDAD: unidades disponibles (vacía o negativa = 0). */
export function parseStock(value) {
  return Math.max(0, parseInteger(value));
}
