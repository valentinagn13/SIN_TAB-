import { useEffect, useRef } from 'react';
import SafeImage from './SafeImage.jsx';
import { CloseIcon, TrashIcon, ChatIcon } from './Icons.jsx';
import { formatPrice } from '../utils/format.js';
import { buildOrderMessage, buildWhatsAppUrl } from '../utils/whatsapp.js';
import { Link } from '../router.jsx';

/** Panel lateral del carrito. */
export default function CartDrawer({ open, items, total, onClose, onSetQty, onRemove }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const isEmpty = items.length === 0;

  const sendOrder = () => {
    if (isEmpty) return;
    const url = buildWhatsAppUrl(buildOrderMessage(items, total));
    window.open(url, '_blank', 'noopener,noreferrer');
  };


  return (
    <>
      <div className={`overlay overlay--drawer ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside
        className={`drawer ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        aria-hidden={!open}
        inert={!open ? true : undefined}
      >
        <div className="drawer__head">
          <h2 id="cart-title" className="drawer__title">
            Tu carrito
          </h2>
          <button ref={closeRef} type="button" className="modal__close" onClick={onClose} aria-label="Cerrar carrito">
            <CloseIcon />
          </button>
        </div>

        {isEmpty ? (
          <div className="drawer__empty">
            <p className="state__title">Tu carrito está vacío</p>
            <p className="state__text">Explora el catálogo y agrega los productos que te gusten.</p>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Ver productos
            </button>
          </div>
        ) : (
          <ul className="drawer__list">
            {items.map((item) => {
              const atMax = item.qty >= item.stock;
              return (
                <li key={item.id} className="line">
                  <SafeImage src={item.photo} alt={item.name} className="line__img" />
                  <div className="line__info">
                    <p className="line__name">
                      {item.path ? (
                        <Link to={item.path} onClick={onClose}>
                          {item.name}
                        </Link>
                      ) : (
                        item.name
                      )}
                    </p>
                    <p className="line__meta">
                      {formatPrice(item.price)} c/u
                    </p>

                    <div className="line__row">
                      <div className="qty" role="group" aria-label={`Cantidad de ${item.name}`}>
                        <button
                          type="button"
                          className="qty__btn"
                          onClick={() => onSetQty(item.id, item.qty - 1)}
                          disabled={item.qty <= 1}
                          aria-label="Quitar una unidad"
                        >
                          −
                        </button>
                        <span className="qty__value" aria-live="polite">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          className="qty__btn"
                          onClick={() => onSetQty(item.id, item.qty + 1)}
                          disabled={atMax}
                          aria-label="Agregar una unidad"
                        >
                          +
                        </button>
                      </div>
                      <span className="line__subtotal">{formatPrice(item.price * item.qty)}</span>
                    </div>

                    {atMax && <p className="line__limit">Máximo disponible: {item.stock}</p>}
                  </div>

                  <button
                    type="button"
                    className="line__remove"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Eliminar ${item.name} del carrito`}
                  >
                    <TrashIcon />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="drawer__foot">
          <div className="drawer__total">
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>
          <button type="button" className="btn btn--whatsapp btn--block" onClick={sendOrder} disabled={isEmpty}>
            <ChatIcon width={20} height={20} /> Enviar pedido por WhatsApp
          </button>
          {isEmpty && <p className="drawer__hint">Agrega productos para poder enviar tu pedido.</p>}
        </div>
      </aside>
    </>
  );
}
