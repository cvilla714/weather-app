import { getWeather, getCity } from './forecast';

const cityForm = document.querySelector('form');
const card = document.querySelector('.card');
const details = document.querySelector('.details');
const time = document.querySelector('img.time');
const icon = document.querySelector('.icon img');
const unitToggle = document.querySelector('[data-unit-toggle]');
const metricRadio = document.getElementById('cel');
const imperialRadio = document.getElementById('fah');

const message = document.querySelector('.message');
let celsius = null;

function isMetric() {
  return metricRadio.checked;
}

function updateUnits() {
  const temp = document.querySelector('[data-celcius-temp]');
  const tempUnits = document.querySelector('[data-temp-unit]');
  if (celsius !== null) {
    temp.textContent = Math.round(isMetric() ? celsius : celsius * (9 / 5) + 32);
  }
  tempUnits.textContent = isMetric() ? 'C' : 'F';
}

const updateUI = (data) => {
  const { cityDetails, weatherDetails } = data;
  const timeZone = cityDetails.timezone;
  const theTime = weatherDetails.time.toLocaleTimeString('en-US', { timeZone, hour: 'numeric', minute: '2-digit' });
  const place = [cityDetails.name, cityDetails.country].filter(Boolean).join(', ');
  celsius = weatherDetails.celsius;
  details.innerHTML = `
      <h5 class="my-3">City Name: ${place}</h5>
      <h2 class="my-3 zone">Time Zone: ${timeZone}</h2>
      <div class="my-3 text-info">Forecast: ${weatherDetails.text}</div>
      <div class="my-3 text-info">Time : ${theTime}</div>
      <div class="my-4 info">
      <span data-celcius-temp></span>
          &deg;<span data-temp-unit></span>
      </div>
      `;
  updateUnits();

  icon.setAttribute('src', `img/icons/${weatherDetails.icon}.svg`);
  time.setAttribute('src', weatherDetails.isDayTime ? 'img/day.svg' : 'img/night.svg');
  card.classList.remove('d-none');
};

unitToggle.addEventListener('click', () => {
  const metricUnits = !isMetric();
  metricRadio.checked = metricUnits;
  imperialRadio.checked = !metricUnits;

  updateUnits();
});

metricRadio.addEventListener('change', () => {
  updateUnits();
});

imperialRadio.addEventListener('change', () => {
  updateUnits();
});

const updateCity = async (city) => {
  const cityDetails = await getCity(city);
  const weatherDetails = await getWeather(cityDetails);
  return {
    cityDetails,
    weatherDetails,
  };
};

const showCity = async (city) => {
  try {
    updateUI(await updateCity(city));
    message.textContent = '';
    localStorage.setItem('ultimaciudad', city);
  } catch (error) {
    card.classList.add('d-none');
    message.textContent = error.message;
  }
};

cityForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const city = cityForm.city.value.trim();
  cityForm.reset();
  if (city) showCity(city);
});

const lastCity = localStorage.getItem('ultimaciudad');
if (lastCity) showCity(lastCity);
