// Mock weather data for development when API key is not yet active
export const mockGeoResults = [
  { name: 'London', lat: 51.5074, lon: -0.1278, country: 'GB', state: 'England' },
  { name: 'London', lat: 42.9834, lon: -81.233, country: 'CA', state: 'Ontario' },
  { name: 'New York', lat: 40.7128, lon: -74.006, country: 'US', state: 'New York' },
  { name: 'Tokyo', lat: 35.6762, lon: 139.6503, country: 'JP' },
  { name: 'Paris', lat: 48.8566, lon: 2.3522, country: 'FR' },
];

export const mockCurrentWeather = (lat: number, lon: number) => ({
  coord: { lon, lat },
  weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }],
  main: {
    temp: 22.5,
    feels_like: 21.8,
    temp_min: 18.0,
    temp_max: 25.0,
    pressure: 1013,
    humidity: 55,
  },
  visibility: 10000,
  wind: { speed: 4.2, deg: 220, gust: 6.1 },
  clouds: { all: 5 },
  dt: Math.floor(Date.now() / 1000),
  sys: {
    country: 'GB',
    sunrise: Math.floor(Date.now() / 1000) - 21600,
    sunset: Math.floor(Date.now() / 1000) + 21600,
  },
  timezone: 3600,
  name: 'London',
});

export const mockForecast = (lat: number, lon: number) => {
  const now = Math.floor(Date.now() / 1000);
  const list = Array.from({ length: 40 }, (_, i) => ({
    dt: now + i * 10800,
    main: {
      temp: 18 + Math.sin(i * 0.5) * 6,
      feels_like: 17 + Math.sin(i * 0.5) * 5,
      temp_min: 15 + Math.sin(i * 0.5) * 4,
      temp_max: 22 + Math.sin(i * 0.5) * 6,
      pressure: 1010 + Math.floor(Math.random() * 10),
      humidity: 50 + Math.floor(Math.random() * 30),
    },
    weather: [
      i % 8 < 2
        ? { id: 500, main: 'Rain', description: 'light rain', icon: '10d' }
        : i % 8 < 4
        ? { id: 801, main: 'Clouds', description: 'few clouds', icon: '02d' }
        : { id: 800, main: 'Clear', description: 'clear sky', icon: '01d' },
    ],
    wind: { speed: 3 + Math.random() * 5, deg: 180 + Math.floor(Math.random() * 90) },
    pop: i % 8 < 2 ? 0.7 : 0.1,
    dt_txt: new Date((now + i * 10800) * 1000).toISOString().replace('T', ' ').slice(0, 19),
  }));

  return {
    list,
    city: { name: 'London', country: 'GB', timezone: 3600 },
  };
};

export const mockAirQuality = () => ({
  list: [
    {
      main: { aqi: 2 },
      components: {
        co: 233.65,
        no: 0.0,
        no2: 9.38,
        o3: 68.26,
        so2: 0.64,
        pm2_5: 4.6,
        pm10: 6.18,
        nh3: 1.27,
      },
      dt: Math.floor(Date.now() / 1000),
    },
  ],
  description: { label: 'Fair', color: '#ffff00', description: 'Acceptable air quality.' },
});
