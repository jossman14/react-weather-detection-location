import { ConditionIcon, conditionLabel } from "./conditions.jsx";
import {
  DASH, aqiLabel, clock, dayLabel, daylightProgress, degrees, hourOfDay, kilometres,
  percent, pressure, rounded, uvLabel, wind
} from "./format.js";

const HOURS_SHOWN = 24;

export function Current({ data, today }) {
  const { current, daily } = data;
  return (
    <section className="current" aria-labelledby="current-title">
      <h2 id="current-title" className="sr-only">Current conditions</h2>
      <div className="reading">
        <p className="temperature">
          {rounded(current.temperature_2m)}<span>°C</span>
        </p>
        <ConditionIcon code={current.weather_code} isDay={current.is_day} size={72} />
      </div>
      <p className="condition">{conditionLabel(current.weather_code)}</p>
      <p>
        Feels like {degrees(current.apparent_temperature)}
        {" · "}High {degrees(daily.temperature_2m_max[today])}
        {" · "}Low {degrees(daily.temperature_2m_min?.[today])}
      </p>
      <p className="rain">Chance of rain today {percent(daily.precipitation_probability_max?.[today])}</p>
      <p className="as-of">Reading from {clock(current.time)}</p>
    </section>
  );
}

// Returns a 0..1 position of each value between the lowest and highest one.
function scale(values) {
  const known = values.filter(Number.isFinite);
  const low = Math.min(...known);
  const span = Math.max(...known) - low;
  return value => (Number.isFinite(value) && span > 0 ? (value - low) / span : 0.5);
}

export function Hourly({ data }) {
  const { hourly, current } = data;
  const first = hourly.time.findIndex(time => time > current.time);
  const times = first < 0 ? [] : hourly.time.slice(first, first + HOURS_SHOWN);
  const height = scale(times.map((_, i) => hourly.temperature_2m[first + i]));

  return (
    <section className="hourly" aria-labelledby="hourly-title">
      <h2 id="hourly-title">Next 24 hours</h2>
      {times.length === 0 ? (
        <p className="hint">No hourly forecast for this place.</p>
      ) : (
        <div className="strip" tabIndex={0} role="group" aria-label="Hourly forecast, scrolls sideways">
          <ol>
            {times.map((time, offset) => {
              const i = first + offset;
              const rain = hourly.precipitation_probability?.[i];
              return (
                <li key={`${time}-${i}`}>
                  <span className="hour">{hourOfDay(time)}</span>
                  <ConditionIcon code={hourly.weather_code?.[i]} isDay={hourly.is_day?.[i]} />
                  <span className="sr-only">{conditionLabel(hourly.weather_code?.[i])}</span>
                  {/* The numbers rise and fall with the temperature. */}
                  <span className="curve">
                    <span style={{ "--level": height(hourly.temperature_2m[i]) }}>
                      {degrees(hourly.temperature_2m[i])}
                    </span>
                  </span>
                  <span className="rain">
                    {rain > 0 && <><span className="sr-only">Rain </span>{percent(rain)}</>}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
}

export function Daily({ data, today }) {
  const { daily } = data;
  const days = daily.time.slice(today);
  const position = scale([...daily.temperature_2m_max, ...(daily.temperature_2m_min ?? [])]);

  return (
    <section className="daily" aria-labelledby="daily-title">
      <h2 id="daily-title">Next days</h2>
      <ol>
        {days.map((date, offset) => {
          const i = today + offset;
          const low = daily.temperature_2m_min?.[i];
          const high = daily.temperature_2m_max[i];
          const rain = daily.precipitation_probability_max?.[i];
          return (
            <li key={date}>
              <ConditionIcon code={daily.weather_code?.[i]} />
              <span className="summary">
                <span className="day">{offset === 0 ? "Today" : dayLabel(date)}</span>
                <span>
                  {conditionLabel(daily.weather_code?.[i])}
                  {Number.isFinite(rain) && <span className="rain"> · {percent(rain)} rain</span>}
                </span>
              </span>
              <span className="low"><span className="sr-only">Low </span>{degrees(low)}</span>
              <span className="range" aria-hidden="true">
                {Number.isFinite(low) && Number.isFinite(high) && (
                  <span style={{ "--from": position(low), "--to": position(high) }} />
                )}
              </span>
              <span className="high"><span className="sr-only">High </span>{degrees(high)}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function airText(air) {
  if (air === undefined) return "Loading…";
  if (air === null) return "Unavailable";
  return `${rounded(air.aqi)} · ${aqiLabel(air.aqi)}`;
}

export function Details({ data, air, today }) {
  const { current, daily } = data;
  const sunrise = daily.sunrise?.[today];
  const sunset = daily.sunset?.[today];
  const uv = daily.uv_index_max?.[today];
  const sun = daylightProgress(sunrise, sunset, current.time);
  const rows = [
    ["Wind", wind(current.wind_speed_10m, current.wind_direction_10m)],
    ["Humidity", percent(current.relative_humidity_2m)],
    ["UV index", Number.isFinite(uv) ? `${rounded(uv)} · ${uvLabel(uv)}` : DASH],
    ["Air quality", airText(air), Number.isFinite(air?.pm25) && `US AQI. PM2.5 ${rounded(air.pm25)} µg/m³`],
    ["Pressure", pressure(current.surface_pressure)],
    ["Visibility", kilometres(current.visibility)],
    ["Sunrise", clock(sunrise)],
    ["Sunset", clock(sunset)]
  ];

  return (
    <section className="details" aria-labelledby="details-title">
      <h2 id="details-title">Details</h2>
      <dl>
        {rows.map(([term, value, note]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
            {note && <dd className="note">{note}</dd>}
          </div>
        ))}
      </dl>
      {sun !== null && (
        <div className="daylight" aria-hidden="true">
          <span style={{ "--sun": sun }} />
        </div>
      )}
    </section>
  );
}
