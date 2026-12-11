// =====================================================================
// MENSAJES Y ENLACES DE WHATSAPP
// =====================================================================
import { STORE } from '../config.js';
import { formatPrice } from './format.js';

/** Enlace wa.me con el texto codificado con encodeURIComponent. */
export function buildWhatsAppUrl(text = '') {
  const base = `https://wa.me/${STORE.whatsappNumber}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/**
 * Construye el mensaje del pedido.
 * @param {Array<{name:string, ref:string, qty:number, price:number}>} items
 * @param {number} total
 */
export function buildOrderMessage(items, total) {
  const lines = items.map((item, i) => {
    const subtotal = item.price * item.qty;
    return (
      `${i + 1}. ${item.name} (Ref: ${item.ref})\n` +
      `   Cantidad: ${item.qty} x ${formatPrice(item.price)} = ${formatPrice(subtotal)}`
    );
  });

  return [
    `Hola ${STORE.name}, quiero hacer el siguiente pedido:`,
    '',
    lines.join('\n'),
    '',
    `TOTAL: ${formatPrice(total)}`,
    '',
    'Quedo atento a la confirmación. ¡Gracias!',
  ].join('\n');
}

/** Mensaje del botón flotante "Pide tu asesoría". */
export const ADVICE_MESSAGE = `Hola ${STORE.name}, quiero pedir una asesoría.`;

/** Mensaje genérico para el botón de WhatsApp del encabezado y pie. */
export const GREETING_MESSAGE = `Hola ${STORE.name}, quiero más información sobre sus productos.`;
