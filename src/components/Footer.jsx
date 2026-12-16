import { STORE } from '../config.js';
import { buildWhatsAppUrl, GREETING_MESSAGE } from '../utils/whatsapp.js';
import { InstagramIcon } from './Icons.jsx';

/** Pie de página con nombre, dirección y WhatsApp. */
// Contacto de quien desarrolla el catálogo (línea final del pie de página)
const DEV_WHATSAPP = '573113630754';
const DEV_URL = `https://api.whatsapp.com/send?phone=${DEV_WHATSAPP}&text=${encodeURIComponent('Hola, quiero un catálogo web como el de Sin Tabú.')}`;

// Medios de pago: el ícono es el nombre del archivo en src/img/pagos/
const PAY_ICONS = Object.fromEntries(
  Object.entries(import.meta.glob('../img/pagos/*.webp', { eager: true, import: 'default' })).map(([path, url]) => [
    path.split('/').pop().replace(/\.\w+$/, ''),
    url,
  ])
);
const PAYMENTS = [
  { icon: 'efectivo', name: 'Efectivo' },
  { icon: 'transferencia', name: 'Transferencia' },
  { icon: 'tarjeta', name: 'Tarjeta', note: 'Débito y crédito en tienda' },
  { icon: 'sistecredito', name: 'Sistecrédito', note: 'O sistema de separado' },
];

export default function Footer() {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE.address)}`;

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <p className="footer__name">{STORE.name}</p>
          <p className="footer__tagline">{STORE.tagline}</p>
          <p className="footer__tagline">{STORE.hours}</p>
        </div>
        <address className="footer__contact">
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
            {STORE.address}
          </a>
          <a href={buildWhatsAppUrl(GREETING_MESSAGE)} target="_blank" rel="noopener noreferrer">
            WhatsApp: {STORE.whatsappDisplay}
          </a>
          {STORE.instagram.map((ig) => (
            <a
              key={ig.user}
              href={ig.url}
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social"
              aria-label={`Instagram ${ig.user} (se abre en otra pestaña)`}
            >
              <InstagramIcon /> {ig.user}
            </a>
          ))}
        </address>
      </div>

      {/* Medios de pago (íconos en src/img/pagos/) */}
      <div className="container pay">
        <p className="pay__title">Medios de pago</p>
        <ul className="pay__list">
          {PAYMENTS.map((m) => (
            <li key={m.icon} className="pay__item">
              <img src={PAY_ICONS[m.icon]} alt="" className="pay__icon" width="40" height="40" loading="lazy" />
              <span>
                <strong className="pay__name">{m.name}</strong>
                {m.note && <span className="pay__note">{m.note}</span>}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="footer__credit container">
        <a href={DEV_URL} target="_blank" rel="noopener noreferrer">
          ¿Quieres un catálogo como este? Escríbenos
        </a>
      </p>
    </footer>
  );
}
