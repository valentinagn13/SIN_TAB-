import ProductCard from './ProductCard.jsx';

// Segundos que tarda cada producto en pasar (más alto = más lento)
const SECONDS_PER_PRODUCT = 7;

/**
 * Franja de productos que se desplaza sola y sin fin hacia la izquierda.
 * La lista se dibuja dos veces seguidas: cuando la primera termina de salir,
 * la animación vuelve al inicio sin que se note el salto.
 * Se detiene al pasar el mouse, al tocarla o al navegar con el teclado.
 */
export default function ProductMarquee({ products, qtyById, onAdd, label }) {
  return (
    <div className="marquee" role="region" aria-label={label}>
      <ul className="marquee__track" style={{ '--marquee-duration': `${products.length * SECONDS_PER_PRODUCT}s` }}>
        {[...products, ...products].map((p, i) => {
          const isCopy = i >= products.length; // la copia es solo visual
          return (
            <li key={`${p.id}-${i}`} className="marquee__item" aria-hidden={isCopy || undefined} inert={isCopy || undefined}>
              <ProductCard product={p} inCart={qtyById[p.id] ?? 0} onAdd={onAdd} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
