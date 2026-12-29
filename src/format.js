// Every formatter returns "—" for a missing value: Math.round(null) is 0, which
// would present an absent reading as a real one.
export const DASH = "—";
const has = Number.isFinite;

export const rounded = value => (has(value) ? String(Math.round(value)) : DASH);
export const degrees = value => (has(value) ? `${Math.round(value)}°` : DASH);
export const percent = value => (has(value) ? `${Math.round(value)}%` : DASH);
export const pressure = value => (has(value) ? `${Math.round(value)} hPa` : DASH);
export const kilometres = metres => (has(metres) ? `${(metres / 1000).toFixed(1)} km` : DASH);

const DIRECTIONS = [
  "north", "northeast", "east", "southeast",
  "south", "southwest", "west", "northwest"
];

export function wind(speed, direction) {
  if (!has(speed)) return DASH;
  const from = has(direction) ? ` from ${DIRECTIONS[Math.round(direction / 45) % 8]}` : "";
  return `${Math.round(speed)} km/h${from}`;
}

// US AQI categories: https://www.airnow.gov/aqi/aqi-basics/
export function aqiLabel(aqi) {
  if (!has(aqi)) return DASH;
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy for sensitive groups";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very unhealthy";
  return "Hazardous";
}

// WHO UV index categories apply to the rounded number that is shown.
export function uvLabel(uv) {
  if (!has(uv)) return DASH;
  const value = Math.round(uv);
  if (value <= 2) return "Low";
  if (value <= 5) return "Moderate";
  if (value <= 7) return "High";
  if (value <= 10) return "Very high";
  return "Extreme";
}

// Open-Meteo sends the location's own wall-clock time without an offset
// ("2026-12-29T13:45"). Reading and printing it as UTC keeps the device's time
// zone out of it.
const parseWallClock = iso => {
  if (typeof iso !== "string") return NaN;
  return Date.parse(iso.length === 10 ? iso : `${iso}Z`);
};

const formatWith = options => {
  const formatter = new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" });
  return iso => {
    const time = parseWallClock(iso);
    return Number.isNaN(time) ? DASH : formatter.format(time);
  };
};

export const clock = formatWith({ hour: "numeric", minute: "2-digit" });
export const hourOfDay = formatWith({ hour: "numeric" });
export const dayLabel = formatWith({ weekday: "short", month: "short", day: "numeric" });

/** How far `now` is between sunrise and sunset, from 0 to 1, or null if unknown. */
export function daylightProgress(sunrise, sunset, now) {
  const [start, end, at] = [sunrise, sunset, now].map(parseWallClock);
  if (!(end > start) || Number.isNaN(at)) return null;
  return Math.min(1, Math.max(0, (at - start) / (end - start)));
}

/** The time right now at an IANA time zone, or null if the zone is unknown. */
export function timeInZone(timeZone, date = new Date()) {
  try {
    return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone }).format(date);
  } catch {
    return null;
  }
}
