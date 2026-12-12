import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, GROUPS, STORE } from '../config.js';
import { Link } from '../router.jsx';
import { normalizeText } from '../utils/format.js';
import { discountLabel } from '../utils/pricing.js';
import ProductGrid from '../components/ProductGrid.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Breadcrumb from '../components/Breadcrumb.jsx';
// Fondos del título de cada categoría grande (imágenes del banner, src/img/)
import heroCosmeticos from '../img/f0722b79-9601-4684-8891-7e72ed58b54d.jfif';
import heroJuguetes from '../img/c8faa695-781c-4f30-9481-1a6248d4094a.jfif';
import heroLenceria from '../img/f093c469-c68f-4beb-8038-b8d50154feff.jfif';
import heroJuegos from '../img/dcf72937-910c-4e2d-8060-8c8331e12f87.jfif';
import heroCositas from '../img/1acdc38a-c4da-4a02-a02f-4f251fa56d74.jfif';
import heroPromos from '../img/f3244bcb-a676-49cc-b00f-a0c404d1752e.jfif';

// Cuántos productos se muestran por sección antes del enlace "Ver todo".
// Al buscar se muestran todos.
const SECTION_LIMIT = 8;
// En el inicio cada categoría grande muestra hasta 7 productos + 1 tarjeta
// "Explorar". El CSS oculta los que sobran: 3 en móvil, 5 en tablet, 7 en escritorio.
const HOME_LIMIT = 7;

// Imágenes de las categorías grandes en "Explora por categoría".
// Se toman de src/img/categorias/ y el archivo debe llamarse como la "key"
// del grupo en config.js: cosmeticos-eroticos.png, lenceria.webp, etc.
// Para cambiar una, reemplaza el archivo (mejor PNG con fondo transparente).
const GROUP_IMAGES = Object.fromEntries(
  Object.entries(import.meta.glob('../img/categorias/*.{png,webp,jpg,jpeg,avif}', { eager: true, import: 'default' })).map(
    ([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url]
  )
);


// Imagen de fondo del título de cada categoría grande.
// Para cambiar una, cambia el nombre del archivo en los import de arriba.
const GROUP_HEROES = {
  'cosmeticos-eroticos': heroCosmeticos,
  'juguetes-sexuales': heroJuguetes,
  lenceria: heroLenceria,
  'juegos-eroticos': heroJuegos,
  'cositas-varias': heroCositas,
};

/** Sección con título, enlace "Ver todo" y cuadrícula de productos. */
function ProductSection({ id, title, to, total, items, qtyById, onAdd }) {
  return (
    <section className="cat-section" aria-labelledby={id}>
      <div className="cat-section__head">
        <h2 id={id} className="cat-section__title">
          {title}
        </h2>
        {to && (
          <Link to={to} className="cat-section__link">
            Ver todo ({total}) →
          </Link>
        )}
      </div>
      <ProductGrid products={items} qtyById={qtyById} onAdd={onAdd} />
    </section>
  );
}

/**
 * Sección de una categoría grande en el inicio:
 *  - Píldoras: "Destacados" (lo que se ve aquí) + enlaces a cada subcategoría
 *    con productos, que abren su página completa (/categoria/subcategoria).
 *  - Productos + última tarjeta que invita a ver la categoría completa.
 */
function HomeGroupSection({ group, products, qtyById, onAdd }) {
  const subs = group.subcategories.filter((s) => products.some((p) => p.category === s.key));

  return (
    <CtaSection
      id={`sec-${group.key}`}
      title={group.label}
      to={`/${group.key}`}
      ctaLabel={group.label}
      products={products}
      qtyById={qtyById}
      onAdd={onAdd}
    >
      {subs.length > 1 && (
        <PillsRow label={`Subcategorías de ${group.label}`}>
          <span className="pill is-active" aria-current="true">
            Destacados
          </span>
          {subs.map((s) => (
            <Link key={s.key} to={`/${group.key}/${s.key}`} className="pill">
              {s.label}
            </Link>
          ))}
        </PillsRow>
      )}
    </CtaSection>
  );
}

/**
 * Fila de píldoras que se desliza de lado. Mientras queden píldoras ocultas a
 * la derecha muestra una flecha ">" (al tocarla avanza la fila).
 */
function PillsRow({ label, children }) {
  const ref = useRef(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div className="pills-row">
      <nav ref={ref} className="home-sec__pills" aria-label={label}>
        {children}
      </nav>
      {more && (
        <button
          type="button"
          className="pills-row__more"
          aria-label="Ver más subcategorías"
          onClick={() => ref.current?.scrollBy({ left: ref.current.clientWidth * 0.7, behavior: 'smooth' })}
        >
          ›
        </button>
      )}
    </div>
  );
}

/**
 * Sección con título centrado, hasta 7 productos y una última tarjeta que
 * invita a ver todo (categoría o subcategoría). Entre secciones seguidas se
 * dibuja la línea con el corazón (CSS: .home-sec + .home-sec).
 * `children` va entre el título y los productos (p. ej. las píldoras).
 */
function CtaSection({ id, title, to, ctaLabel, products, qtyById, onAdd, children }) {
  const items = products.slice(0, HOME_LIMIT);
  // Fondo de la tarjeta "Explorar": la foto del siguiente producto de la lista
  // (el primero que NO se ve). Como en móvil se ven 3, en tablet 5 y en
  // escritorio 7, se pasa una foto para cada tamaño y el CSS elige.
  const photoAt = (i) => (products[i]?.photo1 ? `url("${products[i].photo1}")` : undefined);
  const ctaStyle = { '--next-m': photoAt(3), '--next-t': photoAt(5), '--next-d': photoAt(7) };
  return (
    <section className="home-sec" aria-labelledby={id}>
      <h2 id={id} className="home-sec__title">
        {title}
      </h2>
      {children}
      <ul className="grid home-sec__grid">
        {items.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} inCart={qtyById[p.id] ?? 0} onAdd={onAdd} />
          </li>
        ))}
        {/* Última tarjeta: invita a ver la categoría (o subcategoría) completa */}
        <li className="home-sec__cta-item">
          <Link to={to} className="cta-card" style={ctaStyle}>
            <span className="cta-card__title">Explorar</span>
            <span className="cta-card__btn">
              {ctaLabel} <span aria-hidden="true">→</span>
            </span>
          </Link>
        </li>
      </ul>
    </section>
  );
}

/**
 * Productos en promoción (columna REBAJA con valor): primero los que tienen
 * stock y, entre ellos, los de mayor descuento.
 */
export function getPromos(products) {
  return products
    .filter((p) => p.discount > 0)
    .sort((a, b) => (b.stock > 0) - (a.stock > 0) || b.discount - a.discount || a.name.localeCompare(b.name));
}

// ---------------------------------------------------------------------
// Efecto de entrada de /promociones: los porcentajes de descuento que hay
// salen "volando" desde abajo como globos, se mecen de lado y se desvanecen
// arriba. Dura unos 5 segundos y luego desaparece solo.
// ---------------------------------------------------------------------
const BURST_COUNT = 26; // cuántas etiquetas salen
const BURST_STYLES = ['red', 'wine', 'gold', 'blush']; // colores (ver CSS .burst__tag--*)

function PromoBurst({ discounts }) {
  const [done, setDone] = useState(false);

  // Las etiquetas se calculan una sola vez al entrar
  const [tags] = useState(() => {
    const labels = [...new Set(discounts.map((d) => discountLabel(d)))];
    if (!labels.length) return [];
    return Array.from({ length: BURST_COUNT }, (_, i) => {
      const r = (min, max) => min + Math.random() * (max - min);
      return {
        id: i,
        label: labels[i % labels.length],
        style: BURST_STYLES[i % BURST_STYLES.length],
        left: r(3, 92), // posición horizontal (% del ancho)
        size: r(0.8, 1.55), // tamaño relativo
        delay: r(0, 1.6), // segundos
        duration: r(2.8, 4.2), // segundos de subida
        sway: r(18, 55) * (Math.random() < 0.5 ? -1 : 1), // vaivén lateral (px)
        spin: r(-25, 25), // giro (grados)
        shape: Math.random() < 0.25 ? 'heart' : 'tag',
      };
    });
  });

  useEffect(() => {
    if (!tags.length) return undefined;
    const t = setTimeout(() => setDone(true), 6500);
    return () => clearTimeout(t);
  }, [tags.length]);

  if (done || !tags.length) return null;

  return (
    <div className="burst" aria-hidden="true">
      {tags.map((t) => (
        <span
          key={t.id}
          className="burst__rise"
          style={{
            left: `${t.left}%`,
            '--size': t.size,
            '--delay': `${t.delay}s`,
            '--dur': `${t.duration}s`,
            '--sway': `${t.sway}px`,
            '--spin': `${t.spin}deg`,
          }}
        >
          <span className={`burst__tag burst__tag--${t.style} burst__tag--${t.shape}`}>{t.label}</span>
        </span>
      ))}
    </div>
  );
}

/** Página /promociones: todos los productos con rebaja. */
export function PromosPage({ products, query, qtyById, onAdd }) {
  const q = normalizeText(query);
  const allPromos = getPromos(products);
  const promos = allPromos.filter((p) => !q || normalizeText(p.name).includes(q));
  return (
    <>
      {/* Porcentajes que salen volando al entrar */}
      <PromoBurst discounts={allPromos.map((p) => p.discount)} />
      <section className="cat-hero" style={{ '--hero': `url("${heroPromos}")` }}>
        <h1 className="cat-hero__title">Promociones</h1>
        <p className="cat-hero__text">
          {q ? `${promos.length} resultado(s) para "${query.trim()}"` : 'Productos con descuento por tiempo limitado'}
        </p>
      </section>
      <Breadcrumb items={[{ label: 'Inicio', to: '/' }, { label: 'Promociones' }]} />
      {promos.length ? (
        <ProductGrid products={promos} qtyById={qtyById} onAdd={onAdd} />
      ) : (
        <div className="state">
          <p className="state__title">{q ? 'No encontramos promociones con ese nombre' : 'Por ahora no hay promociones'}</p>
          <p className="state__text">Vuelve pronto o mira el resto del catálogo.</p>
          <Link to="/" className="btn btn--primary">
            Ver todo el catálogo
          </Link>
        </div>
      )}
    </>
  );
}

/** Mensaje para categorías creadas en la hoja pero aún sin productos. */
function ComingSoon({ label }) {
  return (
    <div className="state">
      <p className="state__title">Muy pronto tendremos productos aquí</p>
      <p className="state__text">Estamos preparando {label.toLowerCase()}. Mientras tanto, mira el resto del catálogo.</p>
      <Link to="/" className="btn btn--primary">
        Ver todo el catálogo
      </Link>
    </div>
  );
}

/**
 * Tres páginas en una, según la URL:
 *  - Inicio (/): tarjetas de las 4 categorías grandes y una sección por cada una.
 *  - Categoría grande (/lenceria): sus subcategorías y una sección por cada una.
 *  - Subcategoría (/lenceria/tangas-y-complementos): todos sus productos.
 */
export default function CatalogPage({ groupKey, categoryKey, products, query, qtyById, onAdd }) {
  const q = normalizeText(query);
  const matches = (p) => !q || normalizeText(p.name).includes(q) || normalizeText(p.ref).includes(q);
  const visible = products.filter(matches);
  const countIn = (filter) => products.filter(filter).length;
  const limit = (list, max = SECTION_LIMIT) => (q ? list : list.slice(0, max));

  const group = GROUPS.find((g) => g.key === groupKey) ?? null;
  const sub = CATEGORIES.find((c) => c.key === categoryKey) ?? null;

  // ------------------------------------------------------------------
  // SUBCATEGORÍA
  // ------------------------------------------------------------------
  if (sub) {
    const items = visible.filter((p) => p.category === sub.key);
    return (
      <>
        <Breadcrumb items={[{ label: 'Inicio', to: '/' }, { label: group.label, to: `/${group.key}` }, { label: sub.label }]} />
        <section className="intro">
          <h1 className="intro__title">{sub.label}</h1>
          <p className="intro__text">
            {q ? `${items.length} resultado(s) para "${query.trim()}"` : `${items.length} producto(s) disponibles`}
          </p>
        </section>
        {!items.length && !q ? <ComingSoon label={sub.label} /> : <ProductGrid products={items} qtyById={qtyById} onAdd={onAdd} />}
      </>
    );
  }

  // ------------------------------------------------------------------
  // CATEGORÍA GRANDE
  // ------------------------------------------------------------------
  if (group) {
    const sections = group.subcategories.map((s) => {
      const all = visible.filter((p) => p.category === s.key);
      return { sub: s, all, items: limit(all) };
    });
    const total = sections.reduce((sum, s) => sum + s.all.length, 0);

    return (
      <>
        {/* Título sobre una imagen de fondo a todo el ancho de la pantalla */}
        <section className="cat-hero" style={GROUP_HEROES[group.key] ? { '--hero': `url("${GROUP_HEROES[group.key]}")` } : undefined}>
          <h1 className="cat-hero__title">{group.label}</h1>
          {/* Sin descripción para que se vea minimalista; solo al buscar se muestra el conteo */}
          {q && <p className="cat-hero__text">{`${total} resultado(s) para "${query.trim()}"`}</p>}
        </section>
        <Breadcrumb items={[{ label: 'Inicio', to: '/' }, { label: group.label }]} />

        {/* Accesos directos a cada subcategoría */}
        {!q && (
          <ul className="sub-tiles" aria-label={`Subcategorías de ${group.label}`}>
            {group.subcategories.map((s) => {
              const n = countIn((p) => p.category === s.key);
              return (
                <li key={s.key}>
                  <Link
                    to={`/${group.key}/${s.key}`}
                    className={`sub-tile ${n ? '' : 'sub-tile--empty'}`}
                    title={n ? undefined : 'Próximamente'}
                  >
                    {s.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {total === 0 ? (
          q ? <ProductGrid products={[]} qtyById={qtyById} onAdd={onAdd} /> : <ComingSoon label={group.label} />
        ) : !q ? (
          // Igual que el inicio: una sección por subcategoría, separadas por el
          // corazón, con la última tarjeta para entrar a la subcategoría
          sections
            .filter((s) => s.all.length)
            .map(({ sub: s, all }) => (
              <CtaSection
                key={s.key}
                id={`sec-${s.key}`}
                title={s.label}
                to={`/${group.key}/${s.key}`}
                ctaLabel={s.label}
                products={all}
                qtyById={qtyById}
                onAdd={onAdd}
              />
            ))
        ) : (
          sections
            .filter((s) => s.items.length)
            .map(({ sub: s, all, items }) => (
              <ProductSection
                key={s.key}
                id={`sec-${s.key}`}
                title={s.label}
                to={`/${group.key}/${s.key}`}
                total={all.length}
                items={items}
                qtyById={qtyById}
                onAdd={onAdd}
              />
            ))
        )}
      </>
    );
  }

  // ------------------------------------------------------------------
  // INICIO
  // ------------------------------------------------------------------
  const sections = GROUPS.map((g) => {
    const all = visible.filter((p) => p.group === g.key);
    return { group: g, all, items: limit(all, HOME_LIMIT) };
  });
  const total = sections.reduce((sum, s) => sum + s.all.length, 0);
  const promos = getPromos(visible);

  return (
    <>
      {q ? (
        <section className="intro">
          <h1 className="intro__title">Resultados</h1>
          <p className="intro__text">{`${total} resultado(s) para "${query.trim()}"`}</p>
        </section>
      ) : (
        <>
          {/* Sin título visible en el inicio; el h1 oculto es para SEO */}
          <h1 className="sr-only">
            {STORE.name} – {STORE.tagline}
          </h1>

          {/* Las 4 categorías grandes */}
          <GroupCards />
        </>
      )}

      {total === 0 ? (
        <ProductGrid products={[]} qtyById={qtyById} onAdd={onAdd} />
      ) : !q ? (
        // Inicio sin búsqueda: una sección por categoría grande (píldoras +
        // tarjeta "Explorar") y al final Promociones
        <>
          {sections
            .filter((s) => s.all.length)
            .map(({ group: g, all }) => (
              <HomeGroupSection key={g.key} group={g} products={all} qtyById={qtyById} onAdd={onAdd} />
            ))}
          {promos.length > 0 && (
            <CtaSection
              id="sec-promociones"
              title="Promociones"
              to="/promociones"
              ctaLabel="Promociones"
              products={promos}
              qtyById={qtyById}
              onAdd={onAdd}
            />
          )}
        </>
      ) : (
        sections
          .filter((s) => s.items.length)
          .map(({ group: g, all, items }) => (
            <ProductSection
              key={g.key}
              id={`sec-${g.key}`}
              title={g.label}
              to={`/${g.key}`}
              total={all.length}
              items={items}
              qtyById={qtyById}
              onAdd={onAdd}
            />
          ))
      )}
    </>
  );
}

// "Explora por categoría": cuando la sección entra en pantalla, los íconos
// hacen el mismo salto que al pasar el mouse, uno tras otro. Se repite cada
// vez que el usuario vuelve a bajar hasta ella.
function GroupCards() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className={`groups${visible ? ' is-visible' : ''}`} aria-labelledby="groups-title">
      <h2 id="groups-title" className="groups__title">
        Explora por categoría
      </h2>
      <ul className="groups__grid">
        {GROUPS.map((g, i) => (
          <li key={g.key} style={{ '--i': i }}>
            <Link to={`/${g.key}`} className="group-card">
              <span className="group-card__media" aria-hidden="true">
                {GROUP_IMAGES[g.key] && <img src={GROUP_IMAGES[g.key]} alt="" className="group-card__img" loading="lazy" />}
              </span>
              <span className="group-card__name">{g.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
