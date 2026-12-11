import { useEffect, useRef } from 'react';
import { ASSETS, STORE } from '../config.js';

/**
 * Aviso de mayoría de edad. La decisión se recuerda en localStorage (desde App).
 */
export default function AgeGate({ onAccept }) {
  const acceptRef = useRef(null);
  useEffect(() => acceptRef.current?.focus(), []);

  const handleExit = () => {
    // Sale del sitio. Se usa replace para que "Atrás" no regrese aquí.
    window.location.replace('https://www.google.com');
  };

  return (
    <div className="age-gate" role="dialog" aria-modal="true" aria-labelledby="age-title" aria-describedby="age-text">
      <div className="age-gate__box">
        {/* El logo tiene letras blancas: va sobre una franja de color vino */}
        <div className="age-gate__brand">
          <img src={ASSETS.logo} alt={`${STORE.name} – ${STORE.tagline}`} className="age-gate__logo logo-blend" />
        </div>
        <h2 id="age-title" className="age-gate__title">Aviso importante</h2>
        <p id="age-text" className="age-gate__text">
          Este sitio es solo para mayores de 18 años.
        </p>
        <div className="age-gate__actions">
          <button ref={acceptRef} type="button" className="btn btn--primary" onClick={onAccept}>
            Soy mayor de 18
          </button>
          <button type="button" className="btn btn--ghost" onClick={handleExit}>
            Salir
          </button>
        </div>
      </div>
    </div>
  );
}
