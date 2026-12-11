import SafeImage from './SafeImage.jsx';
import PriceTag from './PriceTag.jsx';
import { Link } from '../router.jsx';
import { discountLabel } from '../utils/pricing.js';
import { flyToCart } from '../utils/flyToCart.js';

/** Tarjeta de producto en la cuadrícula. Foto y nombre llevan a su página. */
export default function ProductCard({ product, inCart, onAdd }) {
  const outOfStock = product.stock <= 0;
  const atLimit = !outOfStock && inCart >= product.stock;
  const fewLeft = !outOfStock && product.stock <= 3;

  return (
    <article className={`card ${outOfStock ? 'card--out' : ''}`}>
      {/* Zona clicable que abre la página del producto */}
      <Link to={product.path} className="card__open" aria-label={`Ver ${product.name}`}>
        <div className="card__media">
          <SafeImage src={product.photo1} alt={product.name} className="card__img" />
          {outOfStock ? (
            <span className="tag tag--out">SIN STOCK</span>
          ) : (
            product.discount > 0 && (
              // Triángulo en la esquina superior derecha de la tarjeta
              <span className="corner-tag">
                <span className="corner-tag__text">
                  <span className="sr-only">Descuento </span>
                  {discountLabel(product.discount)}
                </span>
              </span>
            )
          )}
        </div>
        <div className="card__body">
          <h3 className="card__name">{product.name}</h3>
        </div>
      </Link>

      <div className="card__footer">
        <PriceTag product={product} />
        {fewLeft && <p className="card__stock">¡Quedan {product.stock}!</p>}
        <button
          type="button"
          className="btn btn--brand btn--block"
          onClick={(e) => onAdd(product) && flyToCart(e.currentTarget, product.photo1)}
          disabled={outOfStock}
          aria-label={outOfStock ? `${product.name} sin stock` : `Agregar ${product.name} al carrito`}
        >
          {outOfStock ? 'Sin stock' : atLimit ? 'Máximo en carrito' : 'Agregar'}
        </button>
      </div>
    </article>
  );
}
