// =====================================================================
// LECTURA/ESCRITURA SEGURA EN localStorage Y sessionStorage
// (en modo incógnito o con almacenamiento lleno pueden lanzar errores)
// =====================================================================

export function readJSON(storage, key, fallback = null) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    /* Si no se puede guardar, la página sigue funcionando igual */
  }
}
