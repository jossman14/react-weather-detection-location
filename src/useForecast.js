import { useCallback, useEffect, useState } from "react";
import { getAirQuality, getForecast } from "./api.js";

const STALE_AFTER_MS = 15 * 60 * 1000;

/**
 * Loads weather and air quality for a place. A result is only ever shown for the
 * place it was requested for, and changing the place aborts the older request.
 */
export function useForecast(place) {
  const [attempt, setAttempt] = useState(0);
  const [weather, setWeather] = useState(null);
  const [air, setAir] = useState(null);
  const refresh = useCallback(() => setAttempt(n => n + 1), []);

  useEffect(() => {
    if (!place) return undefined;
    const controller = new AbortController();
    const { signal } = controller;
    getForecast(place, signal).then(
      data => {
        if (!signal.aborted) setWeather({ place, attempt, data, error: null, loadedAt: Date.now() });
      },
      error => {
        if (signal.aborted) return;
        // Keep the last real reading for this place, if there is one.
        setWeather(last => {
          const kept = last?.place === place ? last : { data: null, loadedAt: 0 };
          return { place, attempt, data: kept.data, loadedAt: kept.loadedAt, error };
        });
      }
    );
    getAirQuality(place, signal).then(
      reading => {
        if (!signal.aborted) setAir({ place, reading });
      },
      () => {
        // Air quality is optional; the screen says it is unavailable.
        if (!signal.aborted) setAir({ place, reading: null });
      }
    );
    return () => controller.abort();
  }, [place, attempt]);

  const mine = weather && weather.place === place ? weather : null;
  const loadedAt = mine?.loadedAt ?? 0;

  useEffect(() => {
    if (!loadedAt) return undefined;
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - loadedAt > STALE_AFTER_MS) refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [loadedAt, refresh]);

  return {
    data: mine?.data ?? null,
    error: mine && mine.attempt === attempt ? mine.error : null,
    loading: Boolean(place) && mine?.attempt !== attempt,
    // undefined while loading, null when unavailable
    air: air && air.place === place ? air.reading : undefined,
    refresh
  };
}
