import { useCallback, useEffect, useState } from 'react';
import { CATEGORIES, GROUPS, STORAGE_KEYS, STORE } from './config.js';
import { useProducts } from './hooks/useProducts.js';
import { useCart } from './hooks/useCart.js';
import { useRoute, navigate, findProduct, Link } from './router.jsx';

import AgeGate from './components/AgeGate.jsx';
import Header from './components/Header.jsx';
import Banner from './components/Banner.jsx';
import StarProducts from './components/StarProducts.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Footer from './components/Footer.jsx';
import Toasts from './components/Toasts.jsx';
import WhatsAppFloat from './components/WhatsAppFloat.jsx';
import CatalogPage, { PromosPage } from './pages/CatalogPage.jsx';
import ProductPage from './pages/ProductPage.jsx';

// Título y descripción por defecto (los de index.html)
const DEFAULT_TITLE = document.title;
const DEFAULT_DESCRIPTION = document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';

function readAgeAccepted() {
  try {
    return localStorage.getItem(STORAGE_KEYS.ageGate) === 'si';
  } catch {
    return false;
  }
}

/** Actualiza el título de la pestaña y la descripción SEO de cada página. */
function setPageMeta(title, description) {
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', description);
}

export default function App() {
  // ---- Aviso de mayoría de edad ----------------------------------------
  const [isAdult, setIsAdult] = useState(readAgeAccepted);
  const acceptAge = () => {
    try {
      localStorage.setItem(STORAGE_KEYS.ageGate, 'si');
    } catch {
      /* sin almacenamiento: se volverá a preguntar la próxima vez */
    }
    setIsAdult(true);
  };

  // ---- Avisos (toasts) -------------------------------------------------
  const [toasts, setToasts] = useState([]);
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const notify = useCallback(
    (message, type = 'info') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((t) => [...t.slice(-3), { id, message, type }]); // máximo 4 a la vez
      setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast]
  );

  // ---- Datos, carrito y ruta actual ------------------------------------
  const { products, status, errorType, retry } = useProducts();
  const cart = useCart(products, status === 'ready', notify);
  const route = useRoute();
  const product = route.name === 'product' ? findProduct(products, route) : null;
  const category = CATEGORIES.find((c) => c.key === route.category);
  const group = GROUPS.find((g) => g.key === route.group);

  // Direcciones viejas (/sexo-oral/...) -> nueva (/cosmeticos-eroticos/sexo-oral/...)
  useEffect(() => {
    if (route.name === 'redirect') navigate(route.to, { replace: true });
  }, [route]);

  // ---- Búsqueda --------------------------------------------------------
  const [query, setQuery] = useState('');
  const handleQuery = (value) => {
    setQuery(value);
    // Si se busca desde la página de un producto, se muestran los resultados en el inicio
    if (route.name === 'product' && value.trim()) navigate('/');
  };

  // ---- Carrito lateral -------------------------------------------------
  const [cartOpen, setCartOpen] = useState(false);
  const closeCart = useCallback(() => setCartOpen(false), []);

  // Bloquea el scroll del fondo cuando hay una ventana abierta
  useEffect(() => {
    document.body.style.overflow = !isAdult || cartOpen ? 'hidden' : '';
  }, [isAdult, cartOpen]);

  // Título y descripción de la pestaña según la página
  useEffect(() => {
    if (product) {
      setPageMeta(`${product.name} | ${STORE.name}`, product.description.slice(0, 155) || DEFAULT_DESCRIPTION);
    } else if (category) {
      setPageMeta(
        `${category.label} | ${STORE.name}`,
        `${category.label} en ${STORE.name}, boutique erótica en Manizales. Pide por WhatsApp.`
      );
    } else if (group) {
      setPageMeta(`${group.label} | ${STORE.name}`, `${group.description} ${STORE.name}, Manizales.`);
    } else if (route.name === 'promos') {
      setPageMeta(`Promociones | ${STORE.name}`, `Productos con descuento en ${STORE.name}, boutique erótica en Manizales.`);
    } else {
      setPageMeta(DEFAULT_TITLE, DEFAULT_DESCRIPTION);
    }
  }, [product, category, group, route.name]);

  // ---- Contenido según la ruta -----------------------------------------
  let content;
  if (status === 'loading') {
    content = (
      <div className="state" role="status">
        <span className="spinner" aria-hidden="true" />
        <p className="state__text">Cargando productos…</p>
      </div>
    );
  } else if (status === 'error') {
    content = (
      <div className="state" role="alert">
        <p className="state__title">¡Ups! No pudimos cargar el catálogo</p>
        <p className="state__text">
          {errorType === 'config'
            ? 'La tienda aún no está configurada (falta el ID de la hoja de cálculo).'
            : 'Revisa tu conexión a internet e inténtalo de nuevo en un momento.'}
        </p>
        <button type="button" className="btn btn--primary" onClick={retry}>
          Reintentar
        </button>
      </div>
    );
  } else if (route.name === 'redirect') {
    content = null; // se redirige enseguida a la dirección nueva
  } else if (route.name === 'notfound') {
    content = (
      <div className="state">
        <h1 className="state__title">Página no encontrada</h1>
        <p className="state__text">La dirección que buscas no existe.</p>
        <Link to="/" className="btn btn--primary">
          Ir al inicio
        </Link>
      </div>
    );
  } else if (route.name === 'promos') {
    content = <PromosPage products={products} query={query} qtyById={cart.qtyById} onAdd={cart.addItem} />;
  } else if (route.name === 'product') {
    content = (
      <ProductPage
        product={product}
        categoryKey={route.category}
        products={products}
        qtyById={cart.qtyById}
        onAdd={cart.addItem}
      />
    );
  } else {
    content = (
      <CatalogPage
        groupKey={route.group}
        categoryKey={route.category}
        products={products}
        query={query}
        qtyById={cart.qtyById}
        onAdd={cart.addItem}
      />
    );
  }

  return (
    <>
      {!isAdult && <AgeGate onAccept={acceptAge} />}

      {/* Aviso superior (no queda fijo: se va al hacer scroll) */}
      <p className="topbar">🛵 Domicilio Manizales y Villamaría · 🇨🇴 Envíos nacionales · Envío discreto</p>

      <Header
        cartCount={cart.count}
        onOpenCart={() => setCartOpen(true)}
        query={query}
        onQueryChange={handleQuery}
        route={route}
      />

      {/* Banner a todo el ancho: solo en el inicio, y se oculta mientras se busca */}
      {route.name === 'home' && !query.trim() && <Banner />}

      {/* Productos estrella (columna ESTRELLA de la hoja), debajo del banner */}
      {route.name === 'home' && !query.trim() && status === 'ready' && <StarProducts products={products} />}

      <main id="catalogo" className="container main">
        {content}
      </main>

      <Footer />

      <CartDrawer
        open={cartOpen}
        items={cart.items}
        total={cart.total}
        onClose={closeCart}
        onSetQty={cart.setQty}
        onRemove={cart.removeItem}
      />

      <WhatsAppFloat />

      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
