import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import Dashboard from "./Dashboard";
import {
  callsTo, forecast, hang, hostsOf, places, reply, stubFetch, stubGeolocation
} from "./test/fixtures";

const WEATHER = "api.open-meteo.com";
const AIR = "air-quality-api.open-meteo.com";
const GEO = "geocoding-api.open-meteo.com";

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const loaded = () => screen.findByRole("region", { name: "Current conditions" });
const textOf = element => element.textContent.replace(/\s+/g, " ");

async function search(user, query) {
  const box = await screen.findByRole("searchbox", { name: "City name" });
  await user.clear(box);
  await user.type(box, query);
  await user.click(screen.getByRole("button", { name: "Search" }));
}

describe("location", () => {
  test("loads weather straight away when permission is already granted", async () => {
    stubGeolocation();
    stubFetch();
    render(<Dashboard />);
    const now = textOf(await loaded());
    expect(now).toContain("31°C");
    expect(now).toContain("Partly cloudy");
    expect(now).toContain("Feels like 37°");
    expect(now).toContain("Reading from 1:45 PM");
  });

  test("does not ask for the location before the user presses the button", async () => {
    const locate = stubGeolocation({ permission: "prompt" });
    const fetch = stubFetch();
    render(<Dashboard />);
    const button = await screen.findByRole("button", { name: "Use my location" });
    expect(locate).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
    await userEvent.click(button);
    await loaded();
    expect(locate).toHaveBeenCalledTimes(1);
  });

  test("denied permission shows no made-up location and offers a city search", async () => {
    stubGeolocation({ permission: "prompt", errorCode: 1 });
    const fetch = stubFetch();
    const user = userEvent.setup();
    render(<Dashboard />);
    await user.click(await screen.findByRole("button", { name: "Use my location" }));
    expect(textOf(await screen.findByRole("alert"))).toContain("Location access is blocked");
    expect(fetch).not.toHaveBeenCalled();

    await search(user, "ser");
    await user.click(await screen.findByRole("button", { name: "Serang, Banten, Indonesia" }));
    await loaded();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Serang");
    expect(callsTo(fetch, WEATHER)[0][0]).toContain("latitude=-6.12&longitude=106.15");
  });

  test.each([
    [2, "Your location is unavailable"],
    [3, "took too long"]
  ])("geolocation error %i is explained", async (errorCode, message) => {
    stubGeolocation({ errorCode });
    stubFetch();
    render(<Dashboard />);
    expect(textOf(await screen.findByRole("alert"))).toContain(message);
  });

  test("a browser without geolocation can still search", async () => {
    Object.defineProperty(navigator, "geolocation", { configurable: true, value: undefined });
    Object.defineProperty(navigator, "permissions", { configurable: true, value: undefined });
    stubFetch();
    const user = userEvent.setup();
    render(<Dashboard />);
    await user.click(await screen.findByRole("button", { name: "Use my location" }));
    expect(textOf(await screen.findByRole("alert"))).toContain("can't share a location");
    expect(screen.getByRole("searchbox", { name: "City name" })).toBeTruthy();
  });

  test("a late location answer does not replace a city the user picked meanwhile", async () => {
    let answer;
    stubGeolocation();
    navigator.geolocation.getCurrentPosition = success => {
      answer = success;
    };
    stubFetch();
    const user = userEvent.setup();
    render(<Dashboard />);
    await search(user, "ser");
    await user.click(await screen.findByRole("button", { name: "Serang, Banten, Indonesia" }));
    await loaded();
    await act(async () => answer({ coords: { latitude: 51.5, longitude: -0.12 } }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Serang");
  });

  test("blocked storage is reported instead of pretending to remember", async () => {
    stubGeolocation();
    stubFetch();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });
    const user = userEvent.setup();
    render(<Dashboard />);
    await loaded();
    const box = screen.getByRole("checkbox", { name: /Remember this location/ });
    await user.click(box);
    expect(box.checked).toBe(false);
    expect(textOf(screen.getByRole("alert"))).toContain("blocked storage");
    vi.restoreAllMocks();
  });

  test("a remembered location follows the next choice, and focus moves to it", async () => {
    stubGeolocation();
    stubFetch();
    const user = userEvent.setup();
    render(<Dashboard />);
    await loaded();
    await user.click(screen.getByRole("checkbox", { name: /Remember this location/ }));
    await user.click(screen.getByRole("button", { name: "Change location" }));
    await search(user, "ba");
    await user.click(await screen.findByRole("button", { name: "Bandung, West Java, Indonesia" }));
    expect(JSON.parse(localStorage.getItem("season.location")).name).toBe("Bandung");
    await user.click(screen.getByRole("button", { name: "Change location" }));
    await user.click(screen.getByRole("button", { name: "Use my location" }));
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  });

  test("Escape closes the location panel and returns focus to its button", async () => {
    stubGeolocation();
    stubFetch();
    const user = userEvent.setup();
    render(<Dashboard />);
    await loaded();
    const change = screen.getByRole("button", { name: "Change location" });
    await user.click(change);
    expect(document.activeElement).toBe(screen.getByRole("searchbox", { name: "City name" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(document.activeElement).toBe(change);
  });
});

describe("search", () => {
  test.each([
    ["a", {}, "at least 2 letters"],
    ["zzzz", { [GEO]: () => reply({}) }, "No places found"],
    ["serang", { [GEO]: () => Promise.reject(new TypeError("offline")) }, "Search failed"]
  ])("query %s reports the outcome", async (query, overrides, message) => {
    stubGeolocation({ permission: "prompt" });
    stubFetch(overrides);
    const user = userEvent.setup();
    render(<Dashboard />);
    await search(user, query);
    expect(await screen.findByText(new RegExp(message))).toBeTruthy();
  });

  test("malformed results are dropped", async () => {
    stubGeolocation({ permission: "prompt" });
    stubFetch({ [GEO]: () => reply({ results: [null, { name: "No coordinates" }, places.results[0]] }) });
    const user = userEvent.setup();
    render(<Dashboard />);
    await search(user, "serang");
    await screen.findByRole("button", { name: "Serang, Banten, Indonesia" });
    expect(screen.queryByRole("button", { name: /No coordinates/ })).toBeNull();
  });

  test("picking another city cancels the request still in flight", async () => {
    stubGeolocation({ permission: "prompt" });
    let first = true;
    const fetch = stubFetch({
      [WEATHER]: (url, init) => {
        if (!first) return reply(forecast());
        first = false;
        return hang(url, init);
      }
    });
    const user = userEvent.setup();
    render(<Dashboard />);
    await search(user, "se");
    await user.click(await screen.findByRole("button", { name: "Serang, Banten, Indonesia" }));
    await user.click(screen.getByRole("button", { name: "Change location" }));
    await search(user, "ba");
    await user.click(await screen.findByRole("button", { name: "Bandung, West Java, Indonesia" }));
    await loaded();
    expect(callsTo(fetch, WEATHER)[0][1].signal.aborted).toBe(true);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Bandung");
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("failures", () => {
  test.each([
    ["rate limit", () => reply({ error: true, reason: "limit" }, 429)],
    ["error body", () => reply({ error: true, reason: "bad" })],
    ["network failure", () => Promise.reject(new TypeError("offline"))],
    ["unexpected shape", () => reply({ current: {} })],
    ["invalid JSON", () => Promise.resolve({ ok: true, status: 200, json: () => Promise.reject(new SyntaxError()) })]
  ])("%s shows an error with a working retry, and no numbers", async (_, broken) => {
    stubGeolocation();
    let fail = true;
    stubFetch({ [WEATHER]: () => (fail ? broken() : reply(forecast())) });
    render(<Dashboard />);
    expect(textOf(await screen.findByRole("alert"))).toContain("Couldn't load the weather");
    expect(document.body.textContent).not.toMatch(/°|NaN/);
    fail = false;
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    await loaded();
  });

  test("a slow service is given up on after 10 seconds", async () => {
    vi.useFakeTimers();
    stubGeolocation();
    const fetch = stubFetch({ [WEATHER]: hang, [AIR]: hang });
    render(<Dashboard />);
    await act(() => vi.advanceTimersByTimeAsync(0));
    await act(() => vi.advanceTimersByTimeAsync(9000));
    expect(screen.queryByRole("alert")).toBeNull();
    await act(() => vi.advanceTimersByTimeAsync(1500));
    expect(textOf(screen.getByRole("alert"))).toContain("took too long");
    expect(callsTo(fetch, WEATHER)[0][1].signal.aborted).toBe(true);
  });

  test("a failed refresh keeps the last real reading and says so", async () => {
    stubGeolocation();
    let fail = false;
    stubFetch({ [WEATHER]: () => (fail ? reply({}, 500) : reply(forecast())) });
    render(<Dashboard />);
    await loaded();
    fail = true;
    await userEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(textOf(await screen.findByRole("alert"))).toContain("Showing the reading from 1:45 PM");
    expect(textOf(await loaded())).toContain("31°C");
  });

  test("air quality can fail without taking the weather down", async () => {
    stubGeolocation();
    stubFetch({ [AIR]: () => reply({ error: true }, 500) });
    render(<Dashboard />);
    await loaded();
    expect(textOf(screen.getByRole("region", { name: "Details" }))).toContain("Air qualityUnavailable");
  });

  test("missing values are shown as a dash, never as zero or NaN", async () => {
    stubGeolocation();
    const body = forecast();
    body.current.visibility = null;
    body.current.surface_pressure = null;
    body.current.wind_speed_10m = null;
    body.current.weather_code = null;
    body.daily.temperature_2m_max[1] = null;
    body.daily.precipitation_probability_max[1] = null;
    body.daily.uv_index_max[0] = null;
    stubFetch({ [WEATHER]: () => reply(body) });
    render(<Dashboard />);
    expect(textOf(await loaded())).toContain("Unknown conditions");
    const details = textOf(screen.getByRole("region", { name: "Details" }));
    expect(details).toContain("Visibility—");
    expect(details).toContain("Pressure—");
    expect(details).toContain("UV index—");
    const tomorrow = textOf(within(screen.getByRole("region", { name: "Next days" })).getAllByRole("listitem")[1]);
    expect(tomorrow).toContain("High —");
    expect(tomorrow).not.toContain("%");
    expect(document.body.textContent).not.toMatch(/NaN|null|undefined/);
  });

  test("returning to a tab with an old reading loads a new one", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    stubGeolocation();
    const fetch = stubFetch();
    render(<Dashboard />);
    await loaded();
    document.dispatchEvent(new Event("visibilitychange"));
    expect(callsTo(fetch, WEATHER)).toHaveLength(1);
    vi.setSystemTime(Date.now() + 16 * 60 * 1000);
    await act(async () => document.dispatchEvent(new Event("visibilitychange")));
    expect(callsTo(fetch, WEATHER)).toHaveLength(2);
  });
});

describe("times belong to the location, not the device", () => {
  test("hours, days and sun times follow Asia/Jakarta on a New York device", async () => {
    expect(new Date(Date.UTC(2026, 11, 29)).getTimezoneOffset()).toBe(300);
    stubGeolocation();
    stubFetch();
    render(<Dashboard />);
    await loaded();

    const hours = within(screen.getByRole("region", { name: "Next 24 hours" })).getAllByRole("listitem");
    expect(hours).toHaveLength(24);
    expect(textOf(hours[0])).toContain("2 PM");
    expect(textOf(hours[0])).toContain("27°");

    const days = within(screen.getByRole("region", { name: "Next days" })).getAllByRole("listitem");
    expect(textOf(days[0])).toContain("Today");
    expect(textOf(days[1])).toContain("Wed, Dec 30");

    const details = textOf(screen.getByRole("region", { name: "Details" }));
    expect(details).toContain("Sunrise5:43 AM");
    expect(details).toContain("Sunset6:11 PM");
  });
});

describe("privacy", () => {
  test("rounded coordinates go to Open-Meteo and nowhere else", async () => {
    stubGeolocation();
    const fetch = stubFetch();
    const { container } = render(<Dashboard />);
    await loaded();
    expect(hostsOf(fetch).sort()).toEqual([AIR, WEATHER]);
    for (const [url] of fetch.mock.calls) {
      expect(url).toContain("latitude=-6.12&longitude=106.16");
    }
    expect(container.querySelector("iframe, img[src^='http']")).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  test("the location is stored only on request, reused, and forgotten on request", async () => {
    const locate = stubGeolocation();
    stubFetch();
    const user = userEvent.setup();
    render(<Dashboard />);
    await loaded();
    const remember = () => screen.getByRole("checkbox", { name: /Remember this location/ });
    expect(remember().checked).toBe(false);
    await user.click(remember());
    expect(JSON.parse(localStorage.getItem("season.location"))).toEqual({
      name: "Your location", lat: -6.12, lon: 106.16
    });

    cleanup();
    locate.mockClear();
    render(<Dashboard />);
    await loaded();
    expect(locate).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Saved location");
    expect(remember().checked).toBe(true);
    await user.click(remember());
    expect(localStorage.length).toBe(0);
  });

  test.each(["not json", "{}", '{"name":"x","lat":999,"lon":0}'])(
    "ignores a damaged saved location %s",
    async stored => {
      localStorage.setItem("season.location", stored);
      stubGeolocation({ permission: "prompt" });
      const fetch = stubFetch();
      render(<Dashboard />);
      await screen.findByRole("button", { name: "Use my location" });
      expect(fetch).not.toHaveBeenCalled();
    }
  );
});
