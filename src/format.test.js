import { describe, expect, test } from "vitest";
import { CONDITIONS, conditionLabel } from "./conditions.jsx";
import {
  aqiLabel, clock, dayLabel, daylightProgress, degrees, kilometres, percent, pressure,
  timeInZone, uvLabel, wind
} from "./format.js";

describe("missing values", () => {
  test.each([degrees, percent, pressure, kilometres, clock, dayLabel, aqiLabel, uvLabel, wind])(
    "%o never turns nothing into a number",
    format => {
      for (const missing of [null, undefined, NaN]) expect(format(missing)).toBe("—");
    }
  );
});

describe("rounding and units", () => {
  test("rounds to whole units without a minus zero", () => {
    expect(degrees(-0.4)).toBe("0°");
    expect(degrees(-1.6)).toBe("-2°");
    expect(pressure(1008.6)).toBe("1009 hPa");
    expect(kilometres(24140)).toBe("24.1 km");
    expect(percent(0)).toBe("0%");
  });

  test.each([
    [0, "north"], [22, "north"], [23, "northeast"], [295, "northwest"], [359, "north"]
  ])("wind from %i degrees is %s", (direction, name) => {
    expect(wind(12.4, direction)).toBe(`12 km/h from ${name}`);
  });

  test.each([
    [50, "Good"], [51, "Moderate"], [101, "Unhealthy for sensitive groups"],
    [151, "Unhealthy"], [201, "Very unhealthy"], [301, "Hazardous"]
  ])("US AQI %i is %s", (aqi, label) => expect(aqiLabel(aqi)).toBe(label));

  test.each([
    [2.4, "Low"], [2.6, "Moderate"], [5.6, "High"], [7.6, "Very high"], [10.6, "Extreme"]
  ])("UV %f is labelled after rounding as %s", (uv, label) => expect(uvLabel(uv)).toBe(label));

  test("every WMO code Open-Meteo documents has a name", () => {
    const codes = [0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 97, 99];
    expect(Object.keys(CONDITIONS).map(Number)).toEqual(codes);
    expect(conditionLabel(4)).toBe("Unknown conditions");
  });
});

describe("location wall-clock time", () => {
  test("prints the string's own time and date on any device", () => {
    expect(clock("2026-12-29T05:43")).toBe("5:43 AM");
    expect(dayLabel("2026-12-30")).toBe("Wed, Dec 30");
  });

  test("daylight progress is clamped, and unknown without both ends", () => {
    const sun = ["2026-12-29T06:00", "2026-12-29T18:00"];
    expect(daylightProgress(...sun, "2026-12-29T12:00")).toBe(0.5);
    expect(daylightProgress(...sun, "2026-12-29T03:00")).toBe(0);
    expect(daylightProgress(...sun, "2026-12-29T23:00")).toBe(1);
    expect(daylightProgress(undefined, sun[1], sun[0])).toBeNull();
  });

  test("current time follows the location zone and survives an unknown one", () => {
    const at = new Date("2026-12-29T06:45:00Z");
    expect(timeInZone("Asia/Jakarta", at)).toBe("1:45 PM");
    expect(timeInZone("Not/AZone", at)).toBeNull();
  });
});
