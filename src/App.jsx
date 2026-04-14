import { useEffect, useMemo, useState } from "react";
import "./App.css";

const weatherCodes = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Light freezing drizzle",
  57: "Dense freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Light freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow fall",
  73: "Moderate snow fall",
  75: "Heavy snow fall",
  77: "Snow grains",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail",
};

function getWeatherIcon(code, isDay = true) {
  if (code === 0) return isDay ? "☀️" : "🌙";
  if ([1, 2].includes(code)) return isDay ? "🌤️" : "☁️";
  if (code === 3) return "☁️";
  if ([45, 48].includes(code)) return "🌫️";
  if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
  if ([95, 96, 99].includes(code)) return "⛈️";
  return "🌍";
}

function formatTime(timeStr) {
  return new Date(timeStr).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDay(dateStr) {
  return new Date(dateStr).toLocaleDateString([], {
    weekday: "short",
  });
}

function formatFullDate(dateStr) {
  return new Date(dateStr).toLocaleDateString([], {
    weekday: "long",
    day: "numeric",
    month: "short",
  });
}

export default function App() {
  const [query, setQuery] = useState("Jaipur");
  const [input, setInput] = useState("Jaipur");
  const [location, setLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchWeather(city) {
    try {
      setLoading(true);
      setError("");

      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          city
        )}&count=1&language=en&format=json`
      );

      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found. Try another location.");
      }

      const place = geoData.results[0];
      setLocation(place);

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum&timezone=auto&forecast_days=7`
      );

      const weatherData = await weatherRes.json();
      setWeather(weatherData);
    } catch (err) {
      setError(err.message || "Failed to fetch weather data.");
      setWeather(null);
      setLocation(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWeather(query);
  }, [query]);

  const hourlyForecast = useMemo(() => {
    if (!weather?.hourly?.time || !weather?.hourly?.temperature_2m) return [];

    const now = new Date();
    const times = weather.hourly.time;
    const temps = weather.hourly.temperature_2m;
    const codes = weather.hourly.weather_code;

    const startIndex = times.findIndex((t) => new Date(t) >= now);
    const safeStart = startIndex === -1 ? 0 : startIndex;

    return times.slice(safeStart, safeStart + 8).map((time, index) => ({
      time,
      temp: temps[safeStart + index],
      code: codes[safeStart + index],
    }));
  }, [weather]);

  const dailyForecast = useMemo(() => {
    if (!weather?.daily?.time) return [];

    return weather.daily.time.map((day, index) => ({
      day,
      code: weather.daily.weather_code[index],
      max: weather.daily.temperature_2m_max[index],
      min: weather.daily.temperature_2m_min[index],
      sunrise: weather.daily.sunrise[index],
      sunset: weather.daily.sunset[index],
      rain: weather.daily.precipitation_sum[index],
    }));
  }, [weather]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setQuery(input.trim());
  };

  return (
    <div className="app">
      <div className="overlay" />
      <main className="weather-app">
        <header className="topbar">
          <div>
            <p className="eyebrow">Professional Weather Dashboard</p>
            <h1>KLIMATE</h1>
          </div>

          <form className="searchbar" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Search city..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>
        </header>

        {loading && (
          <section className="status-card">
            <p>Loading weather data...</p>
          </section>
        )}

        {error && !loading && (
          <section className="status-card error">
            <p>{error}</p>
          </section>
        )}

        {!loading && !error && weather && location && (
          <>
            <section className="hero-card">
              <div className="hero-left">
                <p className="location">
                  {location.name}
                  {location.admin1 ? `, ${location.admin1}` : ""}
                  {location.country ? `, ${location.country}` : ""}
                </p>

                <div className="temp-row">
                  <span className="big-icon">
                    {getWeatherIcon(
                      weather.current.weather_code,
                      weather.current.is_day === 1
                    )}
                  </span>
                  <h2>{Math.round(weather.current.temperature_2m)}°C</h2>
                </div>

                <p className="condition">
                  {weatherCodes[weather.current.weather_code] || "Unknown"}
                </p>
                <p className="feels-like">
                  Feels like {Math.round(weather.current.apparent_temperature)}°C
                </p>
              </div>

              <div className="hero-right">
                <div className="metric-card">
                  <span>Wind</span>
                  <strong>{Math.round(weather.current.wind_speed_10m)} km/h</strong>
                </div>
                <div className="metric-card">
                  <span>Humidity</span>
                  <strong>{weather.current.relative_humidity_2m}%</strong>
                </div>
                <div className="metric-card">
                  <span>Rain</span>
                  <strong>{weather.current.precipitation} mm</strong>
                </div>
                <div className="metric-card">
                  <span>Today</span>
                  <strong>{formatFullDate(dailyForecast[0]?.day)}</strong>
                </div>
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h3>Next Hours</h3>
                <p>8-hour forecast</p>
              </div>

              <div className="hourly-grid">
                {hourlyForecast.map((item) => (
                  <div className="hour-card" key={item.time}>
                    <p>{formatTime(item.time)}</p>
                    <span className="hour-icon">{getWeatherIcon(item.code)}</span>
                    <strong>{Math.round(item.temp)}°</strong>
                    <small>{weatherCodes[item.code] || "Weather"}</small>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h3>7-Day Forecast</h3>
                <p>Weekly outlook</p>
              </div>

              <div className="daily-list">
                {dailyForecast.map((item) => (
                  <div className="day-row" key={item.day}>
                    <div className="day-main">
                      <p className="day-name">{formatDay(item.day)}</p>
                      <small>{formatFullDate(item.day)}</small>
                    </div>

                    <div className="day-condition">
                      <span>{getWeatherIcon(item.code)}</span>
                      <small>{weatherCodes[item.code] || "Weather"}</small>
                    </div>

                    <div className="sun-times">
                      <small>🌅 {formatTime(item.sunrise)}</small>
                      <small>🌇 {formatTime(item.sunset)}</small>
                    </div>

                    <div className="temps">
                      <strong>{Math.round(item.max)}°</strong>
                      <span>{Math.round(item.min)}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}