# Season

A one-page weather dashboard: current conditions, the next 24 hours, seven days ahead and air
quality for your location or any city. React and Vite, data from
[Open-Meteo](https://open-meteo.com/). No API key, no backend.

## Run

Needs Node 22.22+, 24.15+ or 26+.

```sh
npm ci
npm start         # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm test` | Vitest and Testing Library; every API call is mocked |
| `npx vitest run --coverage` | The same tests with a coverage report |
| `npm run lint` | ESLint |
| `npm run build` | Production build in `build/` |
| `npm run preview` | Serves the build locally |

There are no environment variables. The build expects to be served from the root of a domain;
for a sub-path set `base` in `vite.config.js` and make the absolute paths in `index.html`,
`src/Dashboard.css` and the `og:image` tag match. Geolocation only works over HTTPS or on
localhost.

## Privacy

- The browser is asked for the location only when you press "Use my location", or on load if you
  have already granted permission.
- Coordinates are rounded to two decimals (about 1 km) and sent only to Open-Meteo.
- Nothing is stored unless you tick "Remember this location on this device". It is then kept in
  `localStorage` under `season.location`; unticking removes it.
- The production build carries a Content-Security-Policy that only allows the three Open-Meteo
  hosts. A `<meta>` policy cannot set `frame-ancestors`; add that header at the host if needed.

## Layout

```
src/Dashboard.jsx     screen state: chosen place, location errors, remember option
src/useForecast.js    loads weather and air quality, cancels stale requests, refreshes
src/api.js            the three Open-Meteo calls, 10 s timeout, response checks
src/location.js       geolocation and the saved place
src/Forecast.jsx      current, hourly, daily and detail sections
src/PlacePicker.jsx   location button and city search
src/format.js         units, rounding, labels and location-local time
src/conditions.jsx    WMO weather codes and icons
```

Times are shown in the zone of the place being viewed, not of the device. A missing value is
shown as "—", never as zero.

## Data

Weather, air quality and place search by Open-Meteo, licensed CC BY 4.0. The free API is for
non-commercial use; see [their terms](https://open-meteo.com/en/terms).

More: [security audit](docs/SECURITY_AUDIT.md), [research notes](docs/RESEARCH.md).
