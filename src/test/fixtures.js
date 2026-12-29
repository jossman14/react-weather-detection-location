import { vi } from "vitest";

// Open-Meteo response shapes for a location in Asia/Jakarta (UTC+7).
export function forecast() {
  const days = Array.from({ length: 7 }, (_, i) =>
    new Date(Date.UTC(2026, 11, 29 + i)).toISOString().slice(0, 10)
  );
  const hours = days.flatMap(day =>
    Array.from({ length: 24 }, (_, h) => `${day}T${String(h).padStart(2, "0")}:00`)
  );
  const each = value => hours.map((_, i) => value(i % 24));
  return {
    timezone: "Asia/Jakarta",
    current: {
      time: "2026-12-29T13:45",
      temperature_2m: 31.4,
      apparent_temperature: 36.8,
      relative_humidity_2m: 68,
      is_day: 1,
      weather_code: 2,
      surface_pressure: 1008.6,
      wind_speed_10m: 12.4,
      wind_direction_10m: 295,
      visibility: 24140
    },
    hourly: {
      time: hours,
      temperature_2m: each(h => 20 + h / 2),
      weather_code: each(() => 3),
      precipitation_probability: each(h => h),
      is_day: each(h => (h >= 6 && h < 18 ? 1 : 0))
    },
    daily: {
      time: days,
      weather_code: [95, 63, 80, 3, 2, 61, 0],
      temperature_2m_max: [32.1, 30.4, 31, 32.6, 33.2, 29.8, 32],
      temperature_2m_min: [24.3, 24, 23.6, 24.8, 25.1, 23.9, 24.2],
      sunrise: days.map(d => `${d}T05:43`),
      sunset: days.map(d => `${d}T18:11`),
      uv_index_max: [10.6, 8, 9, 11, 11.2, 6, 10],
      precipitation_probability_max: [86, 90, 70, 30, 20, 75, 5]
    }
  };
}

export const air = { current: { us_aqi: 72, pm2_5: 22.4 } };

export const places = {
  results: [
    { id: 1, name: "Serang", admin1: "Banten", country: "Indonesia", latitude: -6.11528, longitude: 106.15417 },
    { id: 2, name: "Bandung", admin1: "West Java", country: "Indonesia", latitude: -6.92222, longitude: 107.60694 }
  ]
};

export const reply = (body, status = 200) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

/** Stubs fetch by host. A handler gets (url, init) and returns a promise of a response. */
export function stubFetch(overrides = {}) {
  const handlers = {
    "api.open-meteo.com": () => reply(forecast()),
    "air-quality-api.open-meteo.com": () => reply(air),
    "geocoding-api.open-meteo.com": () => reply(places),
    ...overrides
  };
  const mock = vi.fn((url, init) => {
    const handler = handlers[new URL(url).host];
    return handler ? handler(url, init) : Promise.reject(new TypeError("unmocked " + url));
  });
  vi.stubGlobal("fetch", mock);
  return mock;
}

export const hostsOf = mock => mock.mock.calls.map(([url]) => new URL(url).host);
export const callsTo = (mock, host) => mock.mock.calls.filter(([url]) => new URL(url).host === host);

/** A request that only settles when the caller aborts it. */
export const hang = (url, init) =>
  new Promise((_, reject) => {
    init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
  });

export function stubGeolocation({ permission = "granted", errorCode, latitude = -6.12345, longitude = 106.15678 } = {}) {
  const getCurrentPosition = vi.fn((success, failure) => {
    if (errorCode) failure({ code: errorCode, message: "stub" });
    else success({ coords: { latitude, longitude } });
  });
  Object.defineProperty(navigator, "geolocation", { configurable: true, value: { getCurrentPosition } });
  Object.defineProperty(navigator, "permissions", {
    configurable: true,
    value: { query: () => Promise.resolve({ state: permission }) }
  });
  return getCurrentPosition;
}
