import { useEffect, useRef, useState } from "react";
import { LocateFixed, Search } from "lucide-react";
import { searchPlaces } from "./api.js";

export function PlacePicker({ onChoose, onLocate, locating, autoFocus }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [results, setResults] = useState([]);
  const request = useRef(null);
  const input = useRef(null);

  useEffect(() => {
    if (autoFocus) input.current.focus();
    return () => request.current?.abort();
  }, [autoFocus]);

  async function submit(event) {
    event.preventDefault();
    request.current?.abort();
    setResults([]);
    const name = query.trim();
    if (name.length < 2) {
      setStatus("Type at least 2 letters.");
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setStatus("Searching…");
    try {
      const found = await searchPlaces(name, controller.signal);
      if (controller.signal.aborted) return;
      setResults(found);
      setStatus(found.length ? `${found.length} places found.` : `No places found for “${name}”.`);
    } catch {
      if (!controller.signal.aborted) setStatus("Search failed. Check your connection and try again.");
    }
  }

  return (
    <div className="picker">
      <button type="button" className="button primary" onClick={onLocate} disabled={locating}>
        <LocateFixed size={18} aria-hidden="true" />
        {locating ? "Finding your location…" : "Use my location"}
      </button>
      <form role="search" onSubmit={submit}>
        <label htmlFor="city">City name</label>
        <div className="search-row">
          <input
            ref={input}
            id="city"
            type="search"
            autoComplete="address-level2"
            maxLength={80}
            value={query}
            onChange={event => setQuery(event.target.value)}
          />
          <button type="submit" className="button">
            <Search size={18} aria-hidden="true" />
            Search
          </button>
        </div>
      </form>
      <p className="hint" role="status">{status}</p>
      {results.length > 0 && (
        <ul className="results">
          {results.map(({ label, ...place }) => (
            <li key={`${label}${place.lat}${place.lon}`}>
              <button type="button" onClick={() => onChoose(place)}>{label}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
