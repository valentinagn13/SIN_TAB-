import { useEffect, useState } from 'react';
import { CATEGORIES } from '../config.js';
import { Link } from '../router.jsx';
import { discountLabel } from '../utils/pricing.js';
import SafeImage from '../components/SafeImage.jsx';
import PriceTag from '../components/PriceTag.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import ProductMarquee from '../components/ProductMarquee.jsx';
import { flyToCart } from '../utils/flyToCart.js';
import Breadcrumb from '../components/Breadcrumb.jsx';

/** Página propia de cada producto: /categoria-grande/subcategoria/Nombre_Del_Producto */
export default function ProductPage({ product, categoryKey, products, qtyById, onAdd }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  useEffect(() => setPhotoIndex(0), [product?.id]);

  const category = CATEGORIES.find((c) => c.key === categoryKey);
  const subPath = `/${category.group}/${category.key}`; // página de la subcategoría
  const groupCrumb = { label: category.groupLabel, to: `/${category.group}` };

  // Producto inexistente o eliminado de la hoja
  if (!product) {
    return (
      <>
        <Breadcrumb items={[{ label: 'Inicio', to: '/' }, groupCrumb, { label: category.label, to: subPath }, { label: 'No encontrado' }]} />
        <div className="state">
          <h1 className="state__title">Este producto no está disponible</h1>
          <p className="state__text">Puede que el enlace esté mal escrito o que ya no lo tengamos en el catálogo.</p>
          <Link to={subPath} className="btn btn--primary">
            Ver {category.label.toLowerCase()}
          </Link>
        </div>
      </>
    );
  }

  // FOTO1 siempre (o relleno); FOTO2 solo si existe
  const photos = [product.photo1, product.photo2].filter((p, i) => i === 0 || p);
  const inCart = qtyById[product.id] ?? 0;
  const outOfStock = product.stock <= 0;
  const atLimit = !outOfStock && inCart >= product.stock;

  // "También te puede gustar": primero de la misma subcategoría y, si son
  // pocos, se completa con otros de la misma categoría grande (máximo 12).
  const others = products.filter((p) => p.id !== product.id);
  const related = [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.group === product.group && p.category !== product.category),
  ].slice(0, 12);

  return (
    <>
      <Breadcrumb
        items={[
          { label: 'Inicio', to: '/' },
          groupCrumb,
          { label: category.label, to: subPath },
          { label: product.name },
        ]}
      />

      <article className="pdp">
        <div className="pdp__gallery">
          <div className="pdp__main">
            <SafeImage
              src={photos[photoIndex]}
              alt={`${product.name}, foto ${photoIndex + 1} de ${photos.length}`}
              className="pdp__img"
              loading="eager"
            />
            {outOfStock ? (
              <span className="tag tag--out">SIN STOCK</span>
            ) : (
              product.discount > 0 && (
                <span className="corner-tag corner-tag--large">
                  <span className="corner-tag__text">
                    <span className="sr-only">Descuento </span>
                    {discountLabel(product.discount)}
                  </span>
                </span>
              )
            )}
          </div>

          {photos.length > 1 && (
            <div className="pdp__thumbs" role="group" aria-label="Fotos del producto">
              {photos.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  className={`pdp__thumb ${i === photoIndex ? 'is-active' : ''}`}
                  onClick={() => setPhotoIndex(i)}
                  aria-label={`Ver foto ${i + 1}`}
                  aria-pressed={i === photoIndex}
                >
                  <SafeImage src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp__info">
          <span className="card__ref">
            {category.label}
          </span>
          <h1 className="pdp__title">{product.name}</h1>
          <PriceTag product={product} large />
          {product.description && <p className="pdp__desc">{product.description}</p>}

          {atLimit && (
            <p className="notice notice--warning" role="status">
              Ya tienes todas las unidades disponibles en tu carrito.
            </p>
          )}

          <button type="button" className="btn btn--brand btn--block btn--lg" onClick={(e) => onAdd(product) && flyToCart(e.currentTarget, product.photo1)} disabled={outOfStock}>
            {outOfStock ? 'Sin stock' : 'Agregar al carrito'}
          </button>
          <Link to={subPath} className="pdp__back">
            ← Ver más {category.label.toLowerCase()}
          </Link>
        </div>
      </article>

      {related.length > 0 && (
        <section className="cat-section" aria-labelledby="related-title">
          <div className="cat-section__head">
            <h2 id="related-title" className="cat-section__title">
              También te puede gustar
            </h2>
            <Link to={subPath} className="cat-section__link">
              Ver todos →
            </Link>
          </div>
          {/* Con 3 o más productos se mueven solos de lado; con menos, cuadrícula normal */}
          {related.length >= 3 ? (
            <ProductMarquee products={related} qtyById={qtyById} onAdd={onAdd} label="Productos relacionados" />
          ) : (
            <ProductGrid products={related} qtyById={qtyById} onAdd={onAdd} />
          )}
        </section>
      )}
    </>
  );
}
