import { formatPrice } from '../utils/format.js';

/**
 * Muestra el precio. Con rebaja: original tachado + precio final destacado.
 * Sin rebaja: solo el precio normal.
 * En las tarjetas (large = false) el precio grande va sin "$"; el tachado sí lo lleva.
 */
export default function PriceTag({ product, large = false }) {
  const hasDiscount = product.discount > 0;

  return (
    <p className={`price ${large ? 'price--large' : ''}`}>
      {hasDiscount && (
        <del className="price__old">
          <span className="sr-only">Antes </span>
          {formatPrice(product.price)}
        </del>
      )}
      <span className={`price__final ${hasDiscount ? 'price__final--sale' : ''}`}>
        {hasDiscount && <span className="sr-only">Ahora </span>}
        {large ? formatPrice(product.finalPrice) : formatPrice(product.finalPrice).replace('$', '')}
      </span>
    </p>
  );
}
