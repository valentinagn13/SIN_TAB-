// =====================================================================
// Animación "el producto vuela al carrito"
// Una miniatura redonda del producto sale del botón "Agregar", hace un arco
// y cae en el ícono del carrito del encabezado, que da un pequeño salto.
// El ícono destino se marca con el atributo data-cart-target.
// =====================================================================
const DURATION_MS = 750;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Pequeño salto del ícono del carrito al recibir el producto. */
function bumpCart(target) {
  target.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(0.92)' }, { transform: 'scale(1)' }],
    { duration: 420, easing: 'ease-out' }
  );
}

/**
 * @param {HTMLElement} fromEl  botón desde el que sale la animación
 * @param {string} [imgSrc]     foto del producto (si no hay, sale un punto de color)
 */
export function flyToCart(fromEl, imgSrc) {
  const target = document.querySelector('[data-cart-target]');
  if (!fromEl || !target || typeof document.body.animate !== 'function') return;
  if (prefersReducedMotion()) {
    bumpCart(target);
    return;
  }

  const from = fromEl.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const size = 46;

  const dot = document.createElement('div');
  dot.className = 'fly-dot';
  dot.setAttribute('aria-hidden', 'true');
  if (imgSrc) dot.style.backgroundImage = `url("${imgSrc}")`;
  // Punto de partida: centro del botón
  dot.style.left = `${from.left + from.width / 2 - size / 2}px`;
  dot.style.top = `${from.top + from.height / 2 - size / 2}px`;
  document.body.appendChild(dot);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  // El punto intermedio sube un poco más que el destino para dibujar un arco
  const lift = Math.min(-80, dy * 0.4 - 80);

  const anim = dot.animate(
    [
      { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0 },
      { transform: `translate(${dx * 0.45}px, ${lift}px) scale(1.1)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.25)`, opacity: 0.6, offset: 1 },
    ],
    { duration: DURATION_MS, easing: 'cubic-bezier(0.45, 0, 0.55, 1)', fill: 'forwards' }
  );
  anim.onfinish = () => {
    dot.remove();
    bumpCart(target);
  };
}
