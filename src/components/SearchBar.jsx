import { CloseIcon, SearchIcon } from './Icons.jsx';

/** Búsqueda por nombre o número de referencia. */
export default function SearchBar({ value, onChange }) {
  return (
    <div className="search">
      <label htmlFor="search-input" className="sr-only">
        Buscar productos
      </label>
      <SearchIcon className="search__icon" />
      <input
        id="search-input"
        type="search"
        className="search__input"
        placeholder="Buscar productos…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
      />
      {value && (
        <button type="button" className="search__clear" onClick={() => onChange('')} aria-label="Borrar búsqueda">
          <CloseIcon width={16} height={16} />
        </button>
      )}
    </div>
  );
}
