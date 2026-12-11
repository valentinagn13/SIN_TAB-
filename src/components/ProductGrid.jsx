import ProductCard from './ProductCard.jsx';

/** Cuadrícula: 2 columnas en móvil, 3 en tablet, 4 en escritorio (ver CSS). */
export default function ProductGrid({ products, qtyById, onAdd }) {
  if (!products.length) {
    return (
      <div className="state">
        <p className="state__title">No encontramos productos</p>
        <p className="state__text">Prueba con otra búsqueda o cambia de categoría.</p>
      </div>
    );
  }

  return (
    <ul className="grid">
      {products.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} inCart={qtyById[p.id] ?? 0} onAdd={onAdd} />
        </li>
      ))}
    </ul>
  );
}
