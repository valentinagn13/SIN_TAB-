import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../router.jsx';
import SafeImage from './SafeImage.jsx';
import PriceTag from './PriceTag.jsx';
import { normalizeText } from '../utils/format.js';

// =====================================================================
// PRODUCTOS ESTRELLA (carrusel 3D del inicio)
// Muestra los productos que tienen número en la columna ESTRELLA de la hoja:
//   1 = tarjeta del centro; 2, 3, 4, 5... alrededor, en ese orden.
// Va girando solo; las flechas y el botón de pausa lo controlan.
// =====================================================================
const INTERVAL_MS = 4000;

const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function StarProducts({ products }) {
  const stars = useMemo(() => {
    const sorted = products
      .filter((p) => p.star > 0)
      .sort((a, b) => a.star - b.star || a.name.localeCompare(b.name));
    // Si el mismo producto está copiado en varias pestañas de la hoja, se
    // muestra una sola vez (se reconoce por el nombre, sin tildes ni mayúsculas)
    const seen = new Set();
    return sorted.filter((p) => {
      const key = normalizeText(p.name);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [products]);
  const n = stars.length;

  const [active, setActive] = useState(0); // índice del producto en el centro
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [hovered, setHovered] = useState(false);
  const touchX = useRef(null);

  useEffect(() => {
    if (active >= n) setActive(0);
  }, [active, n]);

  const next = useCallback(() => setActive((a) => (a + 1) % n), [n]);
  const prev = useCallback(() => setActive((a) => (a - 1 + n) % n), [n]);

  // Giro automático
  useEffect(() => {
    if (paused || hovered || n < 2) return;
    const t = setTimeout(next, INTERVAL_MS);
    return () => clearTimeout(t);
  }, [active, paused, hovered, n, next]);

  if (!n) return null;

  /** Posición de cada tarjeta respecto al centro: 0, ±1, ±2 (el resto se oculta). */
  const positionOf = (i) => {
    let o = (i - active + n) % n;
    if (o > n / 2) o -= n;
    return Math.abs(o) > 2 ? 'hidden' : String(o);
  };

  // Deslizar con el dedo en móvil
  const onTouchStart = (e) => (touchX.current = e.touches[0].clientX);
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
    touchX.current = null;
  };

  const current = stars[Math.min(active, n - 1)];

  return (
    <section className="stars" aria-labelledby="stars-title">
      <h2 id="stars-title" className="stars__title">
        Los más vendidos
      </h2>

      <div
        className="stars__stage"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {stars.map((p, i) => {
          const pos = positionOf(i);
          const isCenter = pos === '0';
          const content = (
            <>
              <div className="star-card__media">
                <SafeImage src={p.photo1} alt={isCenter ? p.name : ''} />
              </div>
              <div className="star-card__body">
                <h3 className="star-card__name">{p.name}</h3>
                <PriceTag product={p} />
                <span className="star-card__cta">Ver producto ↗</span>
              </div>
            </>
          );

          return (
            <div key={p.id} className="star-card" data-pos={pos} aria-hidden={!isCenter}>
              {isCenter ? (
                // La del centro lleva a la página del producto
                <Link to={p.path} className="star-card__inner">
                  {content}
                </Link>
              ) : (
                // Las de los lados giran el carrusel hasta ponerlas en el centro
                <button type="button" className="star-card__inner" tabIndex={-1} onClick={() => setActive(i)}>
                  {content}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <div className="stars__controls">
          <button type="button" className="stars__btn" onClick={prev} aria-label="Producto anterior">
            ❮
          </button>
          <button
            type="button"
            className="stars__btn stars__btn--pause"
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? 'Reanudar el giro automático' : 'Pausar el giro automático'}
          >
            {paused ? '▶' : 'II'}
          </button>
          <button type="button" className="stars__btn" onClick={next} aria-label="Producto siguiente">
            ❯
          </button>
        </div>
      )}

      {/* Para lectores de pantalla: qué producto está al centro */}
      <p className="sr-only" aria-live={paused ? 'polite' : 'off'}>
        Producto destacado {Math.min(active, n - 1) + 1} de {n}: {current.name}
      </p>
    </section>
  );
}
