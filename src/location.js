const KEY = "season.location";

// Two decimals is about 1 km: enough for a forecast, too coarse to find a house.
const round = value => Math.round(value * 100) / 100;

export const isCoordinate = (lat, lon) =>
  Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

export const toPlace = (name, lat, lon) => ({ name, lat: round(lat), lon: round(lon) });

export function loadSavedPlace() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (typeof saved?.name === "string" && isCoordinate(saved.lat, saved.lon)) {
      // A position fixed on an earlier visit may no longer be where the user is.
      const name = saved.name === "Your location" ? "Saved location" : saved.name;
      return toPlace(name, saved.lat, saved.lon);
    }
  } catch {
    // Damaged JSON or blocked storage: start as if nothing was saved.
  }
  return null;
}

/** Saves the place, or forgets it when given null. Returns false if the browser refuses. */
export function storePlace(place) {
  try {
    if (place) localStorage.setItem(KEY, JSON.stringify(place));
    else localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}

export async function hasLocationPermission() {
  try {
    const status = await navigator.permissions.query({ name: "geolocation" });
    return status.state === "granted";
  } catch {
    return false;
  }
}

const PROBLEMS = {
  1: "Location access is blocked. Allow it in your browser settings, or search for a city.",
  2: "Your location is unavailable right now. Try again, or search for a city.",
  3: "Finding your location took too long. Try again, or search for a city."
};

/** Asks the browser once. Rejects with an Error whose message can be shown as is. */
export function findPlace() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("This browser can't share a location. Search for a city instead."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve(toPlace("Your location", coords.latitude, coords.longitude)),
      error => reject(new Error(PROBLEMS[error.code] ?? PROBLEMS[2])),
      { timeout: 10000, maximumAge: 10 * 60 * 1000 }
    );
  });
}
