import { useEffect, useRef, useState } from 'react';
import { GROUPS } from '../config.js';
import { Link } from '../router.jsx';
import { BagIcon } from './Icons.jsx';
import heartImg from '../img/ui/corazon.webp';

/** Centra en la franja (con desplazamiento lateral) el enlace activo. */
function useCenterActive(dep) {
  const ref = useRef(null);
  useEffect(() => {
    const list = ref.current;
    const item = list?.querySelector('.is-active');
    if (!list || !item || list.scrollWidth <= list.clientWidth) return;
    const left = item.offsetLeft - list.clientWidth / 2 + item.offsetWidth / 2;
    list.scrollTo({ left, behavior: 'smooth' });
  }, [dep]);
  return ref;
}

/**
 * Marca la franja con "has-more" mientras queden nombres ocultos a la derecha,
 * para mostrar un desvanecido que invita a deslizar.
 */
function useMoreHint(ref, dep) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => el.classList.toggle('has-more', el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ref, dep]);
}

// Al elegir una opción del menú desplegable, se quita el foco para que se cierre
const closeDropdown = () => document.activeElement?.blur?.();

/**
 * Menú de categorías del subencabezado:
 *  - Fila 1: Inicio + las 4 categorías grandes. En PC, al pasar el mouse
 *    se despliega la lista de subcategorías.
 *  - Fila 2 (solo dentro de una categoría grande): sus subcategorías,
 *    para saltar entre ellas con un toque (ideal en móvil).
 *  - En móvil y tablet la fila 1 se reemplaza por un botón "Categorías" que
 *    abre un menú lateral con cada categoría y sus subcategorías (MobileMenu).
 */
export default function CategoryNav({ route, cartCount, onOpenCart }) {
  const activeGroup = GROUPS.find((g) => g.key === route.group) ?? null;
  const groupsRef = useCenterActive(route.group);
  const subsRef = useCenterActive(`${route.group}/${route.category}`);
  useMoreHint(subsRef, route.group);

  return (
    <nav className="subheader" aria-label="Categorías">
      {/* Móvil / tablet: botón que abre el menú lateral */}
      <MobileMenu route={route} activeGroup={activeGroup} cartCount={cartCount} onOpenCart={onOpenCart} />

      <div className="container nav-desktop">
        <ul className="tabs nav-groups" ref={groupsRef}>
          <li>
            <Link
              to="/"
              className={`tabs__btn ${route.name === 'home' ? 'is-active' : ''}`}
              aria-current={route.name === 'home' ? 'page' : undefined}
            >
              Inicio
            </Link>
          </li>
          {GROUPS.map((g) => {
            const isActive = activeGroup?.key === g.key;
            return (
              <li key={g.key} className="nav-groups__item">
                <Link
                  to={`/${g.key}`}
                  className={`tabs__btn ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive && route.name === 'group' ? 'page' : undefined}
                >
                  {g.label}
                  <span className="nav-groups__caret" aria-hidden="true">
                    ▾
                  </span>
                </Link>

                {/* Menú desplegable (solo PC, se abre con el mouse o el teclado) */}
                <div className={`dropdown ${g.subcategories.length > 7 ? 'dropdown--wide' : ''}`}>
                  <Link to={`/${g.key}`} className="dropdown__all" onClick={closeDropdown}>
                    Ver todo {g.label.toLowerCase()} →
                  </Link>
                  <ul className="dropdown__list">
                    {g.subcategories.map((s) => (
                      <li key={s.key}>
                        <Link
                          to={`/${g.key}/${s.key}`}
                          className={route.category === s.key ? 'is-active' : ''}
                          onClick={closeDropdown}
                        >
                          {s.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
          <li>
            <Link
              to="/promociones"
              className={`tabs__btn tabs__btn--promo ${route.name === 'promos' ? 'is-active' : ''}`}
              aria-current={route.name === 'promos' ? 'page' : undefined}
            >
              Promociones
            </Link>
          </li>
        </ul>
      </div>

      {activeGroup && (
        <div className="subnav">
          <div className="container">
            <div className="tabs subnav__list" ref={subsRef} aria-label={`Subcategorías de ${activeGroup.label}`}>
              <Link
                to={`/${activeGroup.key}`}
                className={`tabs__btn ${route.name === 'group' ? 'is-active' : ''}`}
                aria-current={route.name === 'group' ? 'page' : undefined}
              >
                Todo
              </Link>
              {activeGroup.subcategories.map((s) => {
                const isActive = route.category === s.key;
                return (
                  <Link
                    key={s.key}
                    to={`/${activeGroup.key}/${s.key}`}
                    className={`tabs__btn ${isActive ? 'is-active' : ''}`}
                    aria-current={isActive && route.name === 'category' ? 'page' : undefined}
                  >
                    {s.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

/**
 * Menú de categorías para móvil y tablet.
 * Barra con el botón "Categorías" (y dónde está el usuario). Al tocarlo se abre
 * un panel lateral: Inicio y las 4 categorías grandes, cada una desplegable
 * con "Ver todo" y sus subcategorías.
 */
function MobileMenu({ route, activeGroup, cartCount = 0, onOpenCart }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(activeGroup?.key ?? null);
  const closeRef = useRef(null);

  // Al cambiar de página se cierra el menú
  useEffect(() => setOpen(false), [route.name, route.group, route.category]);

  // Al abrir: despliega la categoría actual, bloquea el scroll de fondo y escucha Escape
  useEffect(() => {
    if (!open) return undefined;
    setExpanded(activeGroup?.key ?? null);
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const where = activeGroup ? activeGroup.label : route.name === 'promos' ? 'Promociones' : 'Inicio';

  return (
    <div className="mnav">
      <div className="container mnav__bar">
        <button type="button" className="mnav__toggle" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="mnav-panel">
          <span className="mnav__burger" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          Categorías
        </button>
        <span className="mnav__where" aria-hidden="true">
          {where}
        </span>
      </div>

      <div className={`overlay overlay--drawer ${open ? 'is-open' : ''}`} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside
        id="mnav-panel"
        className={`mnav__panel ${open ? 'is-open' : ''}`}
        aria-label="Menú de categorías"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="mnav__head">
          <span className="mnav__title">
            <img src={heartImg} alt="" className="mnav__heart" width="22" height="26" />
            Categorías
          </span>
          <button ref={closeRef} type="button" className="modal__close" onClick={() => setOpen(false)} aria-label="Cerrar menú">
            ✕
          </button>
        </div>

        <ul className="mnav__list">
          <li>
            <Link to="/" className={`mnav__link ${route.name === 'home' ? 'is-active' : ''}`}>
              Inicio
            </Link>
          </li>
          <li>
            <Link to="/promociones" className={`mnav__link mnav__link--promo ${route.name === 'promos' ? 'is-active' : ''}`}>
              Promociones
            </Link>
          </li>
          {GROUPS.map((g) => {
            const isOpen = expanded === g.key;
            return (
              <li key={g.key} className="mnav__group">
                <button
                  type="button"
                  className={`mnav__link mnav__group-btn ${activeGroup?.key === g.key ? 'is-active' : ''}`}
                  aria-expanded={isOpen}
                  onClick={() => setExpanded(isOpen ? null : g.key)}
                >
                  {g.label}
                  <span className={`mnav__chev ${isOpen ? 'is-open' : ''}`} aria-hidden="true">
                    ▾
                  </span>
                </button>
                {isOpen && (
                  <ul className="mnav__subs">
                    <li>
                      <Link to={`/${g.key}`} className="mnav__sub mnav__sub--all">
                        Ver todo {g.label.toLowerCase()} →
                      </Link>
                    </li>
                    {g.subcategories.map((s) => (
                      <li key={s.key}>
                        <Link
                          to={`/${g.key}/${s.key}`}
                          className={`mnav__sub ${route.category === s.key ? 'is-active' : ''}`}
                        >
                          {s.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>

        {/* Carrito, al final del menú */}
        <div className="mnav__extra">
          <button
            type="button"
            className="mnav__cart"
            onClick={() => {
              setOpen(false);
              onOpenCart?.();
            }}
          >
            <span className="mnav__cart-icon">
              <BagIcon width={24} height={24} />
              {cartCount > 0 && (
                <span className="badge-count" aria-hidden="true">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </span>
            Mi carrito de compras
            <span className="sr-only">, {cartCount} producto(s)</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
