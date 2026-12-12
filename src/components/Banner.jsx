import { useCallback, useEffect, useRef, useState } from 'react';
import { buildWhatsAppUrl, ADVICE_MESSAGE } from '../utils/whatsapp.js';

// =====================================================================
// BANNER DEL INICIO (todo el ancho de la página, sin flechas ni puntos)
// Toma automáticamente TODAS las imágenes de la carpeta src/img.
// Orden: primero las de FIRST_IMAGES (en ese orden) y después el resto en
// orden aleatorio, distinto en cada visita.
// =====================================================================

// Nombres de archivo (sin carpeta) que van primero en el banner
const FIRST_IMAGES = [
  'f3244bcb-a676-49cc-b00f-a0c404d1752e.jfif', // 1.ª
  'f0722b79-9601-4684-8891-7e72ed58b54d.jfif', // 2.ª
  'c8faa695-781c-4f30-9481-1a6248d4094a.jfif', // 3.ª
];

const ALL = Object.entries(
  import.meta.glob('../img/*.{jpg,jpeg,jfif,png,webp,avif}', { eager: true, import: 'default' })
).map(([path, url]) => ({ name: path.split('/').pop(), url }));

/** Mezcla una lista al azar (Fisher-Yates). */
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const IMAGES = [
  ...FIRST_IMAGES.map((name) => ALL.find((img) => img.name === name)).filter(Boolean),
  ...shuffle(ALL.filter((img) => !FIRST_IMAGES.includes(img.name))),
].map((img) => img.url);

const INTERVAL_MS = 4500; // tiempo que se ve cada imagen
const SLIDE_MS = 700; // duración del deslizamiento

// Si la persona pidió "reducir movimiento" en su dispositivo, no avanza solo
const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function Banner() {
  const count = IMAGES.length;
  // Se agrega una copia de la primera imagen al final: así, al pasar de la
  // última a la primera, el banner sigue deslizándose hacia el mismo lado.
  const slides = count > 1 ? [...IMAGES, IMAGES[0]] : IMAGES;

  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [hovered, setHovered] = useState(false); // pausa mientras el mouse está encima
  const touchX = useRef(null);

  const next = useCallback(() => {
    setAnimate(true);
    setIndex((i) => (i >= count ? 1 : i + 1));
  }, [count]);

  const prev = useCallback(() => {
    if (index === 0) {
      // Salta sin animación a la copia final y luego desliza a la última imagen
      setAnimate(false);
      setIndex(count);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setAnimate(true);
          setIndex(count - 1);
        })
      );
    } else {
      setAnimate(true);
      setIndex((i) => i - 1);
    }
  }, [index, count]);

  // Al llegar a la copia de la primera imagen, vuelve a la real sin animación
  useEffect(() => {
    if (index !== count || count < 2) return;
    const t = setTimeout(() => {
      setAnimate(false);
      setIndex(0);
    }, SLIDE_MS + 30);
    return () => clearTimeout(t);
  }, [index, count]);

  // Avance automático
  useEffect(() => {
    if (prefersReducedMotion || hovered || count < 2) return;
    const t = setTimeout(next, INTERVAL_MS);
    return () => clearTimeout(t);
  }, [index, hovered, count, next]);

  if (!count) return null;

  // Deslizar con el dedo en móvil
  const onTouchStart = (e) => (touchX.current = e.touches[0].clientX);
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
    touchX.current = null;
  };

  return (
    <section
      className="banner"
      aria-label="Imágenes destacadas"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        className="banner__track"
        style={{
          transform: `translateX(-${index * 100}%)`,
          transition: animate ? `transform ${SLIDE_MS}ms ease-in-out` : 'none',
        }}
      >
        {slides.map((src, i) => (
          <div key={i} className="banner__slide" aria-hidden={i !== index}>
            <img
              src={src}
              alt=""
              className="banner__img"
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding="async"
              draggable="false"
            />
          </div>
        ))}
      </div>

      {/* Texto fijo encima de las imágenes (las imágenes siguen pasando detrás) */}
      <div className="banner__overlay">
        <div className="banner__content container">
          <p className="banner__eyebrow">Estimula tus sentidos</p>
          <h2 className="banner__title">Descubre el placer sin tabúes</h2>
          <p className="banner__text">Juguetes, lencería y cosmética para disfrutar a solas o en pareja.</p>
          <div className="banner__actions">
            <button
              type="button"
              className="btn btn--brand banner__btn"
              onClick={() => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Ver productos
            </button>
            <a
              href={buildWhatsAppUrl(ADVICE_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn banner__btn banner__btn--outline"
            >
              Pedir asesoría privada
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
