import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: ruta donde vive el sitio.
//  - Netlify / Vercel / dominio propio: "/" (por defecto).
//  - GitHub Pages: "/nombre-del-repo/" (el workflow lo pasa en BASE_PATH).
// Debe ser absoluta (no "./") porque hay páginas en subcarpetas,
// como /lubricantes/Nombre_Producto.
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/',
});
