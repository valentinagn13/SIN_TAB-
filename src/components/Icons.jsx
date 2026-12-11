// Íconos SVG sencillos (sin librerías). Son decorativos: aria-hidden.
const base = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
};

// Íconos del encabezado: trazo fino, sin fondo ni borde
const thin = { ...base, width: 28, height: 28, strokeWidth: 1.6 };

export const BagIcon = (p) => (
  <svg {...thin} {...p}>
    <path d="M6 8h12l1 12H5L6 8z" />
    <path d="M9 8V7a3 3 0 0 1 6 0v1" />
  </svg>
);

// Contorno del logo de WhatsApp: burbuja + teléfono
export const WhatsAppIcon = (p) => (
  <svg {...thin} {...p}>
    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
  </svg>
);

// Alias usado en el botón "Enviar pedido por WhatsApp"
export const ChatIcon = WhatsAppIcon;

export const CloseIcon = (p) => (
  <svg {...base} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const TrashIcon = (p) => (
  <svg {...base} width={18} height={18} {...p}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </svg>
);

export const SearchIcon = (p) => (
  <svg {...base} width={18} height={18} {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4" />
  </svg>
);

// Instagram: cámara redondeada
export const InstagramIcon = (p) => (
  <svg {...base} width={20} height={20} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>
);
