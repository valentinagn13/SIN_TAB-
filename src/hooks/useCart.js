// =====================================================================
// useCart: estado del carrito, guardado en localStorage y revalidado
// contra los datos actuales de la hoja cada vez que llegan productos.
// =====================================================================
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE_KEYS } from '../config.js';
import { readJSON, writeJSON } from '../utils/storage.js';
import { formatPrice } from '../utils/format.js';

/** Datos del producto que se guardan dentro de cada ítem del carrito. */
function snapshot(product, qty) {
  return {
    id: product.id,
    ref: product.ref,
    name: product.name,
    price: product.finalPrice, // precio unitario final (con rebaja)
    photo: product.photo1,
    path: product.path, // enlace a la página del producto
    stock: product.stock,
    qty,
  };
}

function readStoredCart() {
  const stored = readJSON(localStorage, STORAGE_KEYS.cart, []);
  return Array.isArray(stored) ? stored.filter((i) => i && i.id && i.qty > 0) : [];
}

/**
 * @param {Array} products  productos actuales de la hoja
 * @param {boolean} ready   true cuando los productos ya cargaron
 * @param {(msg:string, type?:string) => void} notify  muestra avisos al usuario
 */
export function useCart(products, ready, notify) {
  const [items, setItems] = useState(readStoredCart);

  // Copia siempre actualizada de los ítems, para leerla en eventos y efectos
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
    writeJSON(localStorage, STORAGE_KEYS.cart, items);
  }, [items]);

  // ---- Revalidación contra la hoja --------------------------------------
  const validatedRef = useRef(null);
  useEffect(() => {
    if (!ready || validatedRef.current === products) return;
    validatedRef.current = products;

    const byId = new Map(products.map((p) => [p.id, p]));
    const notices = [];
    let changed = false;
    const next = [];

    for (const item of itemsRef.current) {
      const product = byId.get(item.id);

      if (!product) {
        notices.push(`"${item.name}" ya no está disponible y se quitó de tu carrito.`);
        changed = true;
        continue;
      }
      if (product.stock <= 0) {
        notices.push(`"${product.name}" se agotó y se quitó de tu carrito.`);
        changed = true;
        continue;
      }

      let qty = item.qty;
      if (qty > product.stock) {
        qty = product.stock;
        notices.push(`Solo quedan ${product.stock} unidad(es) de "${product.name}". Ajustamos la cantidad.`);
      }
      if (product.finalPrice !== item.price) {
        notices.push(
          `El precio de "${product.name}" cambió de ${formatPrice(item.price)} a ${formatPrice(product.finalPrice)}.`
        );
      }

      const updated = snapshot(product, qty);
      if (JSON.stringify(updated) !== JSON.stringify(item)) changed = true;
      next.push(updated);
    }

    if (changed) setItems(next);
    notices.forEach((msg) => notify(msg, 'warning'));
  }, [products, ready, notify]);

  // ---- Acciones ---------------------------------------------------------

  /** Agrega 1 unidad respetando el stock. Devuelve true si se pudo. */
  const addItem = useCallback(
    (product) => {
      if (product.stock <= 0) {
        notify(`"${product.name}" está sin stock.`, 'error');
        return false;
      }
      const current = itemsRef.current.find((i) => i.id === product.id)?.qty ?? 0;
      if (current >= product.stock) {
        notify(
          `Ya tienes en el carrito las ${product.stock} unidad(es) disponibles de "${product.name}".`,
          'warning'
        );
        return false;
      }

      setItems((prev) => {
        const exists = prev.some((i) => i.id === product.id);
        if (!exists) return [...prev, snapshot(product, 1)];
        return prev.map((i) =>
          i.id === product.id ? snapshot(product, Math.min(i.qty + 1, product.stock)) : i
        );
      });

      // Sin aviso de texto al agregar: la animación hacia el carrito lo muestra.
      // Solo se avisa cuando se agrega la última unidad disponible.
      if (current + 1 === product.stock) {
        notify(`Agregaste la última unidad disponible de "${product.name}".`, 'warning');
      }
      return true;
    },
    [notify]
  );

  /** Cambia la cantidad de un ítem, entre 1 y el stock disponible. */
  const setQty = useCallback(
    (id, qty) => {
      const item = itemsRef.current.find((i) => i.id === id);
      if (!item) return;
      if (qty > item.stock) {
        notify(`Solo hay ${item.stock} unidad(es) disponibles de "${item.name}".`, 'warning');
      }
      const clamped = Math.max(1, Math.min(qty, item.stock));
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: clamped } : i)));
    },
    [notify]
  );

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  // ---- Totales ----------------------------------------------------------
  const count = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items]);
  const total = useMemo(() => items.reduce((sum, i) => sum + i.price * i.qty, 0), [items]);
  const qtyById = useMemo(() => Object.fromEntries(items.map((i) => [i.id, i.qty])), [items]);

  return { items, count, total, qtyById, addItem, setQty, removeItem, clearCart };
}
