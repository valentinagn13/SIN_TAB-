import { useEffect, useState } from 'react';
import { ASSETS } from '../config.js';

/**
 * Imagen que muestra el relleno si la URL está vacía o falla la carga.
 */
export default function SafeImage({ src, alt, className, ...rest }) {
  const [current, setCurrent] = useState(src || ASSETS.placeholder);

  // Si cambia la URL (otro producto), vuelve a intentar con la nueva
  useEffect(() => setCurrent(src || ASSETS.placeholder), [src]);

  return (
    <img
      src={current}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (current !== ASSETS.placeholder) setCurrent(ASSETS.placeholder);
      }}
      {...rest}
    />
  );
}
