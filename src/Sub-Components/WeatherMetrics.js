const WeatherMetrics = ({ current, date }) => (
  <div className="hero-right">
    <MetricItem label="Wind" value={`${Math.round(current.wind_speed_10m)} km/h`} />
    <MetricItem label="Humidity" value={`${current.relative_humidity_2m}%`} />
    <MetricItem label="Rain" value={`${current.precipitation} mm`} />
    <MetricItem label="Today" value={date} />
  </div>
);

const MetricItem = ({ label, value }) => (
  <div className="metric-card">
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);