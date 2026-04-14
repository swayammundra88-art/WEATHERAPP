export const weatherCodes = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Depositing rime fog", 51: "Light drizzle",
  // ... (rest of your codes)
  99: "Thunderstorm with heavy hail",
};

export const getWeatherIcon = (code, isDay = true) => {
  if (code === 0) return isDay ? "☀️" : "🌙";
  if ([1, 2].includes(code)) return isDay ? "🌤️" : "☁️";
  if (code === 3) return "☁️";
  if ([45, 48].includes(code)) return "🌫️";
  if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
  if ([95, 96, 99].includes(code)) return "⛈️";
  return "🌍";
};

export const formatters = {
  time: (str) => new Date(str).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
  day: (str) => new Date(str).toLocaleDateString([], { weekday: "short" }),
  fullDate: (str) => new Date(str).toLocaleDateString([], { weekday: "long", day: "numeric", month: "short" }),
};