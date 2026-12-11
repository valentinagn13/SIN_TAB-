import { useEffect, useState } from 'react';
import { buildWhatsAppUrl, ADVICE_MESSAGE } from '../utils/whatsapp.js';
import { WhatsAppIcon } from './Icons.jsx';

// Tiempos del texto "Pide tu asesoría" (en milisegundos)
const FIRST_SHOW_MS = 2500; // espera antes de mostrarlo la primera vez
const VISIBLE_MS = 5000; // cuánto se ve
const HIDDEN_MS = 12000; // cuánto se oculta antes de volver a salir

/**
 * Botón flotante de WhatsApp (esquina inferior derecha).
 * El texto "Pide tu asesoría" aparece y se oculta solo, a intervalos.
 */
export default function WhatsAppFloat() {
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    const delay = showText ? VISIBLE_MS : HIDDEN_MS;
    const t = setTimeout(() => setShowText((v) => !v), delay);
    return () => clearTimeout(t);
  }, [showText]);

  // Primera aparición más rápida que el ciclo normal
  useEffect(() => {
    const t = setTimeout(() => setShowText(true), FIRST_SHOW_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <a
      href={buildWhatsAppUrl(ADVICE_MESSAGE)}
      target="_blank"
      rel="noopener noreferrer"
      className={`wa-float ${showText ? 'is-open' : ''}`}
      aria-label="Pide tu asesoría por WhatsApp (se abre en otra pestaña)"
    >
      <span className="wa-float__text" aria-hidden="true">
        Pide tu asesoría
      </span>
      <span className="wa-float__icon">
        <WhatsAppIcon width={30} height={30} strokeWidth={1.8} />
      </span>
    </a>
  );
}
