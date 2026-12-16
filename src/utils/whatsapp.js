// =====================================================================
// MENSAJES Y ENLACES DE WHATSAPP
// =====================================================================
import { STORE } from '../config.js';
import { formatPrice } from './format.js';

/**
 * Enlace para abrir el chat de WhatsApp con el texto ya escrito.
 * Se usa api.whatsapp.com/send en vez de wa.me: con wa.me, WhatsApp en el
 * computador (Windows) muestra los emojis del mensaje como "�".
 */
export function buildWhatsAppUrl(text = '') {
  const base = `https://api.whatsapp.com/send?phone=${STORE.whatsappNumber}`;
  return text ? `${base}&text=${encodeURIComponent(text)}` : base;
}

/**
 * Construye el mensaje del pedido.
 * @param {Array<{name:string, ref:string, qty:number, price:number}>} items
 * @param {number} total
 */
// Formas de entrega y medios de pago del pedido.
// La tarjeta (débito o crédito) solo se acepta en la tienda física.
export const DELIVERY = {
  pickup: 'Recoger en tienda física',
  home: 'Envío a domicilio',
};
export const PAYMENTS = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia',
  sistecredito: 'Sistecrédito',
  tarjeta: 'Tarjeta débito o crédito',
};
/** Medios de pago permitidos según la forma de entrega. */
export function paymentsFor(delivery) {
  return delivery === 'home' ? ['efectivo', 'transferencia', 'sistecredito'] : ['efectivo', 'transferencia', 'tarjeta', 'sistecredito'];
}

/**
 * Mensaje del pedido para WhatsApp: productos, total y datos de entrega.
 * @param {Array} items   productos del carrito
 * @param {number} total  total del pedido
 * @param {object} [order] { delivery: 'pickup'|'home', name, idNumber, address, neighborhood, city, payment }
 */
export function buildOrderMessage(items, total, order) {
  const lines = items.map((item, i) => {
    const subtotal = item.price * item.qty;
    return (
      `${i + 1}. ${item.name} (Ref: ${item.ref})\n` +
      `   Cantidad: ${item.qty} x ${formatPrice(item.price)} = ${formatPrice(subtotal)}`
    );
  });

  const data = [];
  if (order) {
    // Cada dato con su emoji para que el mensaje se lea claro en WhatsApp
    data.push(`📦 *Entrega:* ${DELIVERY[order.delivery]}`);
    if (order.delivery === 'pickup') data.push(`🏬 *Tienda:* ${STORE.address}`);
    data.push(`👤 *Nombre:* ${order.name}`);
    if (order.delivery === 'home') {
      if (order.idNumber) data.push(`🪪 *Cédula:* ${order.idNumber}`);
      data.push(`📍 *Dirección:* ${order.address}`, `🏘️ *Barrio:* ${order.neighborhood}`, `🏙️ *Ciudad:* ${order.city}`);
    }
    data.push(`💰 *Medio de pago:* ${PAYMENTS[order.payment]}`);
  }

  return [
    `Hola ${STORE.name}, quiero hacer el siguiente pedido:`,
    '',
    lines.join('\n'),
    '',
    `*TOTAL:* ${formatPrice(total)}`,
    ...(data.length ? ['', ...data] : []),
    '',
    'Quedo atento a la confirmación. ¡Gracias!',
  ].join('\n');
}

/** Mensaje del botón flotante "Pide tu asesoría". */
export const ADVICE_MESSAGE = `Hola ${STORE.name}, quiero pedir una asesoría.`;

/** Mensaje genérico para el botón de WhatsApp del encabezado y pie. */
export const GREETING_MESSAGE = `Hola ${STORE.name}, quiero más información sobre sus productos.`;
