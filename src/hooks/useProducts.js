// =====================================================================
// useProducts: carga los productos de todas las categorías desde
// Google Sheets, con caché de 2 minutos en sessionStorage.
// =====================================================================
import { useCallback, useEffect, useRef, useState } from 'react';
import { CATEGORIES, SHEETS, STORAGE_KEYS } from '../config.js';
import { fetchAllProducts } from '../utils/sheets.js';
import { readJSON, writeJSON } from '../utils/storage.js';

const CACHE_MS = SHEETS.cacheMinutes * 60 * 1000;

/** Devuelve los productos en caché si aún no vencen; si no, null. */
function readCache() {
  const cached = readJSON(sessionStorage, STORAGE_KEYS.productsCache);
  if (!cached || Date.now() - cached.savedAt > CACHE_MS) return null;
  return cached.products;
}

function writeCache(products) {
  writeJSON(sessionStorage, STORAGE_KEYS.productsCache, { savedAt: Date.now(), products });
}

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [errorType, setErrorType] = useState(null); // 'config' | 'network'
  const controllerRef = useRef(null);

  /**
   * Carga los productos.
   * force:  ignora la caché (botón "Reintentar").
   * silent: no muestra el indicador de carga ni el error (recarga en segundo plano).
   */
  const load = useCallback(async ({ force = false, silent = false } = {}) => {
    if (!force) {
      const cached = readCache();
      if (cached) {
        setProducts(cached);
        setStatus('ready');
        return;
      }
    }

    if (!SHEETS.sheetId) {
      console.error('Falta VITE_SHEET_ID (ID de la hoja) en el .env o en src/config.js');
      setErrorType('config');
      setStatus('error');
      return;
    }

    // Cancela una petición anterior que siga en curso
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const timer = setTimeout(() => controller.abort(), SHEETS.timeoutMs);

    if (!silent) setStatus('loading');

    try {
      const all = await fetchAllProducts(CATEGORIES, controller.signal);
      writeCache(all);
      setProducts(all);
      setErrorType(null);
      setStatus('ready');
    } catch (err) {
      // Si fue reemplazada por una petición más nueva, no hacemos nada
      if (controllerRef.current !== controller) return;
      console.error('Error cargando productos:', err);
      if (!silent) {
        setErrorType('network');
        setStatus('error');
      }
    } finally {
      clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    load();

    // Al volver a la pestaña, si la caché venció, recarga en segundo plano
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !readCache()) load({ silent: true });
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, [load]);

  const retry = useCallback(() => load({ force: true }), [load]);

  return { products, status, errorType, retry };
}
