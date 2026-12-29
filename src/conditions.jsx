import {
  CircleQuestionMark, Cloud, CloudDrizzle, CloudFog, CloudHail, CloudLightning,
  CloudMoon, CloudRain, CloudRainWind, CloudSnow, CloudSun, Moon, Snowflake, Sun
} from "lucide-react";

// WMO weather interpretation codes used by Open-Meteo.
export const CONDITIONS = {
  0: ["Clear sky", Sun, Moon],
  1: ["Mainly clear", Sun, Moon],
  2: ["Partly cloudy", CloudSun, CloudMoon],
  3: ["Overcast", Cloud],
  45: ["Fog", CloudFog],
  48: ["Rime fog", CloudFog],
  51: ["Light drizzle", CloudDrizzle],
  53: ["Drizzle", CloudDrizzle],
  55: ["Heavy drizzle", CloudDrizzle],
  56: ["Light freezing drizzle", CloudDrizzle],
  57: ["Freezing drizzle", CloudDrizzle],
  61: ["Light rain", CloudRain],
  63: ["Rain", CloudRain],
  65: ["Heavy rain", CloudRainWind],
  66: ["Light freezing rain", CloudRain],
  67: ["Heavy freezing rain", CloudRainWind],
  71: ["Light snow", CloudSnow],
  73: ["Snow", CloudSnow],
  75: ["Heavy snow", Snowflake],
  77: ["Snow grains", CloudSnow],
  80: ["Light showers", CloudRain],
  81: ["Showers", CloudRain],
  82: ["Violent showers", CloudRainWind],
  85: ["Light snow showers", CloudSnow],
  86: ["Heavy snow showers", CloudSnow],
  95: ["Thunderstorm", CloudLightning],
  96: ["Thunderstorm with hail", CloudHail],
  97: ["Heavy thunderstorm", CloudLightning],
  99: ["Thunderstorm with heavy hail", CloudHail]
};

export const conditionLabel = code => CONDITIONS[code]?.[0] ?? "Unknown conditions";

/** Decorative: callers always print conditionLabel() as text beside or within it. */
export function ConditionIcon({ code, isDay = 1, size = 24 }) {
  const [, Day, Night] = CONDITIONS[code] ?? [null, CircleQuestionMark];
  const Icon = isDay === 0 && Night ? Night : Day;
  return <Icon size={size} strokeWidth={1.5} aria-hidden="true" />;
}
