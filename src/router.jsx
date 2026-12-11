// =====================================================================
// ENRUTADOR MÍNIMO (sin librerías) usando la History API del navegador.
//
// Rutas:
//   /                                   -> inicio
//   /lenceria                           -> categoría grande (con sus subcategorías)
//   /lenceria/lenceria-y-disfraces      -> subcategoría
//   /lenceria/lenceria-y-disfraces/Nombre_Producto -> producto
// =====================================================================
import { useEffect, useState } from 'react';
import { CATEGORIES, GROUPS } from './config.js';

// Prefijo del sitio ('' en Netlify/Vercel, '/nombre-repo' en GitHub Pages)
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const EVENT = 'sintabu:navegar';

/** Ruta actual sin el prefijo del sitio, p. ej. "/lubricantes/Gel_X". */
function currentPath() {
  let path = decodeURIComponent(window.location.pathname);
  if (BASE && path.startsWith(BASE)) path = path.slice(BASE.length);
  return path.replace(/\/+$/, '') || '/';
}

/** Convierte una ruta interna en el href real (con prefijo). */
export function toHref(path) {
  return `${BASE}${path}`;
}

const findGroup = (key) => GROUPS.find((g) => g.key === key?.toLowerCase());
const findSub = (key) => CATEGORIES.find((c) => c.key === key?.toLowerCase());

/**
 * Interpreta la ruta y devuelve qué página mostrar:
 *   /                                 -> { name: 'home' }
 *   /lenceria                         -> { name: 'group', group }
 *   /lenceria/tangas-y-complementos   -> { name: 'category', group, category }
 *   /lenceria/tangas-y-complementos/X -> { name: 'product', group, category, slug }
 * Las direcciones viejas (/sexo-oral/X, sin la categoría grande) se
 * redirigen a la nueva: { name: 'redirect', to }.
 */
export function parseRoute(path) {
  const parts = path.split('/').filter(Boolean);
  const [first, second, third, ...rest] = parts;
  if (!first) return { name: 'home' };
  if (rest.length) return { name: 'notfound' };
  // Página de promociones: todos los productos con rebaja
  if (first === 'promociones') return second ? { name: 'notfound' } : { name: 'promos' };

  const group = findGroup(first);
  if (group) {
    if (!second) return { name: 'group', group: group.key };
    const sub = findSub(second);
    if (!sub || sub.group !== group.key) return { name: 'notfound' };
    if (!third) return { name: 'category', group: group.key, category: sub.key };
    return { name: 'product', group: group.key, category: sub.key, slug: third };
  }

  // Dirección vieja: /subcategoria o /subcategoria/Producto
  const legacy = findSub(first);
  if (legacy && !third) {
    return { name: 'redirect', to: `/${legacy.group}/${legacy.key}${second ? `/${second}` : ''}` };
  }
  return { name: 'notfound' };
}

/** Cambia de página sin recargar. */
export function navigate(path, { replace = false } = {}) {
  if (path === currentPath()) return;
  window.history[replace ? 'replaceState' : 'pushState']({}, '', toHref(path));
  window.dispatchEvent(new Event(EVENT));
  window.scrollTo(0, 0);
}

/** Hook: devuelve la ruta actual y se actualiza al navegar o usar "Atrás". */
export function useRoute() {
  const [path, setPath] = useState(currentPath);

  useEffect(() => {
    const update = () => setPath(currentPath());
    window.addEventListener('popstate', update);
    window.addEventListener(EVENT, update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener(EVENT, update);
    };
  }, []);

  return parseRoute(path);
}

/**
 * Enlace interno. Es un <a> real (se puede abrir en otra pestaña o copiar),
 * pero al hacer clic normal cambia de página sin recargar.
 */
export function Link({ to, onClick, children, ...rest }) {
  const handleClick = (e) => {
    onClick?.(e);
    const modified = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
    if (e.defaultPrevented || modified || rest.target) return;
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={toHref(to)} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

/** Busca el producto de una ruta (por URL amigable o por referencia). */
export function findProduct(products, route) {
  const slug = route.slug.toLowerCase();
  return (
    products.find(
      (p) => p.category === route.category && (p.slug.toLowerCase() === slug || p.ref.toLowerCase() === slug)
    ) ?? null
  );
}
