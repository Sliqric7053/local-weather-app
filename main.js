const field = document.getElementById('city');
const display = document.getElementById('temp-data');
let requestId = 0;
let reading;
let fahrenheit = false;

function condition(code) {
  if (code === 0) return '☀️ Clear';
  if (code === 1) return '🌤️ Mainly clear';
  if (code === 2) return '🌤️ Partly cloudy';
  if (code === 3) return '☁️ Overcast';
  if ([45, 48].includes(code)) return '🌫️ Fog';
  if ([51, 53, 55].includes(code)) return '🌧️ Drizzle';
  if ([56, 57, 66, 67].includes(code)) return '🌧️ Freezing precipitation';
  if ([61, 63, 65].includes(code)) return '🌧️ Rain';
  if ([80, 81, 82].includes(code)) return '🌧️ Rain showers';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return '❄️ Snow';
  if ([95, 96, 99].includes(code)) return '⛈️ Thunderstorm';
  return 'Conditions unavailable';
}

const weatherData = document.getElementById('weather-data');
const celsiusButton = document.getElementById('show-celcius');
const fahrenheitButton = document.getElementById('show-fahrenheit');
const setText = (id,text) => { document.getElementById(id).textContent = text; };

function render() {
  celsiusButton.setAttribute('aria-pressed',String(!fahrenheit));
  fahrenheitButton.setAttribute('aria-pressed',String(fahrenheit));
  if (!reading) return;
  const temp = value => Math.round(fahrenheit ? value * 9 / 5 + 32 : value) + (fahrenheit ? ' °F' : ' °C');
  setText('weather-place',reading.place);
  setText('weather-condition',condition(reading.code));
  setText('weather-now',temp(reading.now));
  setText('weather-low',temp(reading.min));
  setText('weather-high',temp(reading.max));
  setText('weather-date',reading.date ? 'Local date · ' + reading.date : '');
  display.textContent = '';
  weatherData.hidden = false;
}
function start() {
  reading = null;
  weatherData.hidden = true;
  display.textContent = 'Loading weather…';
  document.dispatchEvent(new Event('forecast-change'));
  return ++requestId;
}
async function json(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Weather service unavailable');
  return response.json();
}
async function forecast(lat,lon,place,id) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude: lat, longitude: lon, current: 'temperature_2m,weather_code',
    daily: 'temperature_2m_min,temperature_2m_max', timezone: 'auto', forecast_days: '1'
  });
  const result = await json(url);
  if (id !== requestId) return;
  const data = {place, now: result.current?.temperature_2m, code: result.current?.weather_code,
    min: result.daily?.temperature_2m_min?.[0], max: result.daily?.temperature_2m_max?.[0],
    date: /^\d{4}-\d{2}-\d{2}$/.test(result.daily?.time?.[0]) ? result.daily.time[0] : null};
  if (![data.now,data.code,data.min,data.max].every(Number.isFinite)) throw new Error('Missing forecast');
  reading = data;
  render();
  document.dispatchEvent(new Event('forecast-change'));
}
document.getElementById('form-container').addEventListener('submit',async event => {
  event.preventDefault();
  const id = start();
  const name = field.value.trim();
  if (!name) { display.textContent = 'Enter a city to search.'; return; }
  try {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    url.search = new URLSearchParams({name, count: '1', language: 'en'});
    const result = await json(url);
    if (id !== requestId) return;
    const match = result.results?.[0];
    if (!match) { display.textContent = 'City not found. Try another spelling.'; return; }
    await forecast(match.latitude,match.longitude,[match.name,match.admin1,match.country].filter(Boolean).join(', '),id);
  } catch {
    if (id === requestId) display.textContent = 'Weather unavailable. Try again.';
  }
});
document.getElementById('use-location').addEventListener('click',() => {
  const id = start();
  const denied = () => { if (id === requestId) display.textContent = 'Location unavailable. Search for a city instead.'; };
  if (!navigator.geolocation) { denied(); return; }
  navigator.geolocation.getCurrentPosition(async ({coords}) => {
    if (id !== requestId) return;
    try { await forecast(coords.latitude,coords.longitude,'Your location',id); }
    catch { if (id === requestId) display.textContent = 'Weather unavailable. Try again.'; }
  },denied,{timeout:5000});
});
celsiusButton.addEventListener('click',() => { fahrenheit = false; render(); });
fahrenheitButton.addEventListener('click',() => { fahrenheit = true; render(); });
