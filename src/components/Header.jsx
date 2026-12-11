import { ASSETS, STORE } from '../config.js';
import { buildWhatsAppUrl, GREETING_MESSAGE } from '../utils/whatsapp.js';
import { BagIcon, WhatsAppIcon } from './Icons.jsx';
import SearchBar from './SearchBar.jsx';
import CategoryNav from './CategoryNav.jsx';
import { Link } from '../router.jsx';

/**
 * Encabezado fijo.
 *  - Barra principal (vino): logo | buscador | WhatsApp y carrito.
 *    En móvil el buscador baja a una segunda fila.
 *  - Subencabezado (claro): categorías centradas.
 */
export default function Header({ cartCount, onOpenCart, query, onQueryChange, route }) {
  return (
    <header className="header">
      <div className="header__bar">
        <div className="header__inner container">
          <Link to="/" className="header__brand" aria-label={`${STORE.name}, ir al inicio`}>
            <img src={ASSETS.logoHeader} alt="" className="header__logo" width="186" height="64" />
            <span className="sr-only">{STORE.name}</span>
          </Link>

          <div className="header__search">
            <SearchBar value={query} onChange={onQueryChange} />
          </div>

          <div className="header__actions">
            <a
              href={buildWhatsAppUrl(GREETING_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-btn"
              aria-label="Escríbenos por WhatsApp (se abre en otra pestaña)"
              title="WhatsApp"
            >
              <WhatsAppIcon />
            </a>

            <button
              type="button"
              className="icon-btn"
              data-cart-target
              onClick={onOpenCart}
              aria-label={`Abrir carrito, ${cartCount} producto(s)`}
              title="Carrito"
            >
              <BagIcon />
              {cartCount > 0 && (
                <span className="badge-count" aria-hidden="true">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <CategoryNav route={route} cartCount={cartCount} onOpenCart={onOpenCart} />
    </header>
  );
}
