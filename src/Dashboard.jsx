import { useCallback, useEffect, useRef, useState } from "react";
import { MapPin, RefreshCw } from "lucide-react";
import { Current, Daily, Details, Hourly } from "./Forecast.jsx";
import { PlacePicker } from "./PlacePicker.jsx";
import { clock, timeInZone } from "./format.js";
import { findPlace, hasLocationPermission, loadSavedPlace, storePlace } from "./location.js";
import { useForecast } from "./useForecast.js";

function LocalTime({ timeZone }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(id);
  }, []);
  const time = timeInZone(timeZone, now);
  return time && <span>Local time {time}</span>;
}

function Dashboard() {
  const [saved] = useState(loadSavedPlace);
  const [place, setPlace] = useState(saved);
  const [remember, setRemember] = useState(saved !== null);
  const [storageBlocked, setStorageBlocked] = useState(false);
  const [checking, setChecking] = useState(saved === null);
  const [locating, setLocating] = useState(false);
  const [problem, setProblem] = useState("");
  const [picking, setPicking] = useState(false);
  const { data, air, error, loading, refresh } = useForecast(place);
  // A newer choice makes a pending geolocation answer irrelevant.
  const choice = useRef(0);
  const heading = useRef(null);
  const changeButton = useRef(null);

  const show = useCallback(next => {
    choice.current += 1;
    setPlace(next);
    setLocating(false);
    setProblem("");
    setPicking(false);
  }, []);

  // While "remember" is on, the saved place follows the one on screen.
  useEffect(() => {
    if (remember) storePlace(place);
  }, [remember, place]);

  const locate = useCallback(async () => {
    const mine = ++choice.current;
    setLocating(true);
    setProblem("");
    try {
      const found = await findPlace();
      if (mine !== choice.current) return false;
      show(found);
      return true;
    } catch (failure) {
      if (mine === choice.current) {
        setLocating(false);
        setProblem(failure.message);
      }
      return false;
    }
  }, [show]);

  useEffect(() => {
    if (saved) return undefined;
    let active = true;
    hasLocationPermission().then(granted => {
      if (!active) return;
      setChecking(false);
      if (granted && choice.current === 0) locate();
    });
    return () => {
      active = false;
    };
  }, [saved, locate]);

  function chooseByHand(next) {
    show(next);
    heading.current.focus();
  }

  // The button that was pressed disappears with the panel, so move focus.
  async function locateByHand() {
    if (await locate()) heading.current.focus();
  }

  function toggleRemember(event) {
    const wanted = event.target.checked;
    const done = storePlace(wanted ? place : null);
    setStorageBlocked(!done);
    setRemember(wanted && done);
  }

  function closePicker(event) {
    if (event.key === "Escape" && picking) {
      setPicking(false);
      changeButton.current.focus();
    }
  }

  const today = data ? Math.max(0, data.daily.time.indexOf(data.current.time.slice(0, 10))) : 0;
  const failure = error && (error.name === "TimeoutError"
    ? "Open-Meteo took too long to answer."
    : "Check your connection and try again.");

  return (
    <div className="app" onKeyDown={closePicker}>
      <header>
        <div>
          <h1 ref={heading} tabIndex={-1}>{place ? place.name : "Weather where you are"}</h1>
          {place && (
            <p className="meta">
              {data && <LocalTime timeZone={data.timezone} />}
              <span>{place.lat.toFixed(2)}, {place.lon.toFixed(2)}</span>
            </p>
          )}
        </div>
        {place && (
          <div className="actions">
            <button type="button" className="icon-button" onClick={refresh} disabled={loading} aria-label="Refresh">
              <RefreshCw size={20} aria-hidden="true" className={loading ? "spin" : undefined} />
            </button>
            <button
              type="button"
              ref={changeButton}
              className="icon-button"
              aria-label="Change location"
              aria-expanded={picking}
              onClick={() => setPicking(open => !open)}
            >
              <MapPin size={20} aria-hidden="true" />
            </button>
          </div>
        )}
      </header>

      <main>
        {problem && <p className="alert" role="alert">{problem}</p>}
        {!place && !checking && (
          <>
            <img className="art" src={`${import.meta.env.BASE_URL}illustration-location.svg`} alt="" width="280" height="180" />
            <p className="lead">Share your location or search for a city to see the forecast.</p>
          </>
        )}
        {((!place && !checking) || picking) && (
          <PlacePicker onChoose={chooseByHand} onLocate={locateByHand} locating={locating} autoFocus={picking} />
        )}

        {!data && (loading || checking || locating) && !picking && (
          <p className="loading" role="status">
            {locating || checking ? "Finding your location…" : "Loading weather…"}
          </p>
        )}

        {failure && !data && (
          <img className="art" src={`${import.meta.env.BASE_URL}illustration-error.svg`} alt="" width="280" height="180" />
        )}
        {failure && (
          <div className="alert" role="alert">
            <p>
              {data
                ? `Couldn't refresh. Showing the reading from ${clock(data.current.time)}. ${failure}`
                : `Couldn't load the weather. ${failure}`}
            </p>
            <button type="button" className="button" onClick={refresh}>Try again</button>
          </div>
        )}

        {data && (
          <div className="forecast">
            <Current data={data} today={today} />
            <Hourly data={data} />
            <Daily data={data} today={today} />
            <Details data={data} air={air} today={today} />
          </div>
        )}
      </main>

      <footer>
        <p>
          Your coordinates, rounded to about 1 km, are sent only to Open-Meteo to get the forecast.
          City searches go to Open-Meteo too. Nothing is stored unless you choose to remember a location.
        </p>
        {place && (
          <label className="remember">
            <input type="checkbox" checked={remember} onChange={toggleRemember} />
            Remember this location on this device
          </label>
        )}
        {storageBlocked && <p role="alert">This browser blocked storage, so the location was not saved.</p>}
        <p>
          Weather and place data by{" "}
          <a href="https://open-meteo.com/" rel="noreferrer">Open-Meteo.com</a>
          {" "}(CC BY 4.0).
        </p>
      </footer>
    </div>
  );
}

export default Dashboard;
