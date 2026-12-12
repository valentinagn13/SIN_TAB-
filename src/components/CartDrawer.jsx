import { useEffect, useRef, useState } from 'react';
import SafeImage from './SafeImage.jsx';
import { CloseIcon, TrashIcon, ChatIcon } from './Icons.jsx';
import { formatPrice } from '../utils/format.js';
import { STORE } from '../config.js';
import { buildOrderMessage, buildWhatsAppUrl, DELIVERY, PAYMENTS, paymentsFor } from '../utils/whatsapp.js';
import { Link } from '../router.jsx';

// Datos vacíos del formulario de entrega
const EMPTY_FORM = { name: '', idNumber: '', address: '', neighborhood: '', city: '', payment: '' };

/**
 * Panel lateral del carrito, en dos pasos:
 *  1. Productos + elegir "Recoger en tienda" o "Envío a domicilio".
 *  2. Datos de entrega y medio de pago. Al enviar se abre WhatsApp con
 *     el pedido completo (productos, total y datos).
 */
export default function CartDrawer({ open, items, total, onClose, onSetQty, onRemove }) {
  const closeRef = useRef(null);
  const [step, setStep] = useState('cart'); // 'cart' | 'checkout'
  const [delivery, setDelivery] = useState('pickup'); // 'pickup' | 'home'
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const isEmpty = items.length === 0;

  // Al cerrar el carrito se vuelve al primer paso (los datos escritos se conservan)
  useEffect(() => {
    if (!open) setStep('cart');
  }, [open]);

  // Si el carrito queda vacío, se vuelve al primer paso
  useEffect(() => {
    if (isEmpty) setStep('cart');
  }, [isEmpty]);

  // La tarjeta no se acepta a domicilio: si estaba elegida, se borra
  const allowedPayments = paymentsFor(delivery);
  useEffect(() => {
    if (form.payment && !allowedPayments.includes(form.payment)) setForm((f) => ({ ...f, payment: '' }));
  }, [delivery]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const sendOrder = (e) => {
    e.preventDefault();
    if (isEmpty) return;
    const clean = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
    const order = { delivery, ...clean };
    const url = buildWhatsAppUrl(buildOrderMessage(items, total, order));
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const isHome = delivery === 'home';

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
          {step === 'checkout' && (
            <button type="button" className="drawer__back" onClick={() => setStep('cart')} aria-label="Volver al carrito">
              ←
            </button>
          )}
          <h2 id="cart-title" className="drawer__title">
            {step === 'cart' ? 'Tu carrito' : 'Datos del pedido'}
          </h2>
          <button ref={closeRef} type="button" className="modal__close" onClick={onClose} aria-label="Cerrar carrito">
            <CloseIcon />
          </button>
        </div>

        {/* ---------------- PASO 1: productos ---------------- */}
        {step === 'cart' && (
          <>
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
                        <p className="line__meta">{formatPrice(item.price)} c/u</p>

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

              {!isEmpty && (
                <fieldset className="choice">
                  <legend className="choice__legend">¿Cómo quieres recibir tu pedido?</legend>
                  {Object.entries(DELIVERY).map(([key, label]) => (
                    <label key={key} className={`choice__opt ${delivery === key ? 'is-active' : ''}`}>
                      <input
                        type="radio"
                        name="delivery"
                        value={key}
                        checked={delivery === key}
                        onChange={() => setDelivery(key)}
                      />
                      {label}
                    </label>
                  ))}
                </fieldset>
              )}

              <button type="button" className="btn btn--brand btn--block" onClick={() => setStep('checkout')} disabled={isEmpty}>
                Continuar →
              </button>
              {isEmpty && <p className="drawer__hint">Agrega productos para poder enviar tu pedido.</p>}
            </div>
          </>
        )}

        {/* ---------------- PASO 2: datos de entrega ---------------- */}
        {step === 'checkout' && (
          <form className="checkout" onSubmit={sendOrder}>
            <div className="checkout__body">
              {/* Cambiar la forma de entrega sin volver atrás */}
              <div className="seg" role="radiogroup" aria-label="Forma de entrega">
                {Object.entries(DELIVERY).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={delivery === key}
                    className={`seg__btn ${delivery === key ? 'is-active' : ''}`}
                    onClick={() => setDelivery(key)}
                  >
                    {key === 'pickup' ? 'Recoger en tienda' : 'Domicilio'}
                  </button>
                ))}
              </div>

              {!isHome && (
                <p className="checkout__info">
                  Recoges en: <strong>{STORE.address}</strong>
                  <br />
                  {STORE.hours}
                </p>
              )}

              <label className="field">
                <span className="field__label">Nombre *</span>
                <input className="field__input" value={form.name} onChange={update('name')} required autoComplete="name" />
              </label>

              {isHome && (
                <>
                  <label className="field">
                    <span className="field__label">
                      Cédula <span className="field__opt">(opcional, para envíos nacionales)</span>
                    </span>
                    <input className="field__input" value={form.idNumber} onChange={update('idNumber')} inputMode="numeric" />
                  </label>
                  <label className="field">
                    <span className="field__label">Dirección *</span>
                    <input className="field__input" value={form.address} onChange={update('address')} required autoComplete="street-address" />
                  </label>
                  <label className="field">
                    <span className="field__label">Barrio *</span>
                    <input className="field__input" value={form.neighborhood} onChange={update('neighborhood')} required />
                  </label>
                  <label className="field">
                    <span className="field__label">Ciudad *</span>
                    <input className="field__input" value={form.city} onChange={update('city')} required autoComplete="address-level2" />
                  </label>
                </>
              )}

              <fieldset className="choice">
                <legend className="choice__legend">Medio de pago *</legend>
                {allowedPayments.map((key) => (
                  <label key={key} className={`choice__opt ${form.payment === key ? 'is-active' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value={key}
                      checked={form.payment === key}
                      onChange={update('payment')}
                      required
                    />
                    {PAYMENTS[key]}
                  </label>
                ))}
                {isHome && <p className="choice__note">El pago con tarjeta débito o crédito solo se recibe en la tienda física.</p>}
              </fieldset>

              {/* Resumen del pedido */}
              <div className="summary">
                <p className="summary__title">Tu pedido</p>
                <ul className="summary__list">
                  {items.map((item) => (
                    <li key={item.id}>
                      <span>
                        {item.qty} × {item.name}
                      </span>
                      <span>{formatPrice(item.price * item.qty)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="drawer__foot">
              <div className="drawer__total">
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              <button type="submit" className="btn btn--whatsapp btn--block">
                <ChatIcon width={20} height={20} /> Enviar pedido por WhatsApp
              </button>
            </div>
          </form>
        )}
      </aside>
    </>
  );
}
