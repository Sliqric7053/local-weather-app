const field = document.getElementById('city');
const display = document.getElementById('temp-data');
let requestId = 0;
let reading;
let fahrenheit = false;

function condition(code) {
  if (code === 0) return '☀️ Clear';
  if (code <= 3) return '☁️ Cloudy';
  if (code === 45 || code === 48) return '🌫️ Fog';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return '❄️ Snow';
  if (code >= 95) return '⛈️ Thunderstorm';
  return '🌧️ Rain';
}

function render() {
  if (!reading) return;
  const temp = value => Math.round(fahrenheit ? value * 9 / 5 + 32 : value) + (fahrenheit ? ' °F' : ' °C');
  const label = document.createElement('p');
  label.textContent = reading.place + ' · ' + condition(reading.code);
  const values = document.createElement('p');
  values.textContent = 'Current: ' + temp(reading.now) + ' · Low: ' + temp(reading.min) + ' · High: ' + temp(reading.max);
  display.replaceChildren(label, values);
}
function start() {
  reading = null;
  display.textContent = 'Loading weather…';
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
    min: result.daily?.temperature_2m_min?.[0], max: result.daily?.temperature_2m_max?.[0]};
  if (![data.now,data.code,data.min,data.max].every(Number.isFinite)) throw new Error('Missing forecast');
  reading = data;
  render();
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
document.getElementById('show-celcius').addEventListener('click',() => { fahrenheit = false; render(); });
document.getElementById('show-fahrenheit').addEventListener('click',() => { fahrenheit = true; render(); });
