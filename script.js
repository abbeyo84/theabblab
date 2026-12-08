/**
 * The Abb Lab — Terminal Theme (Matrix Green + Share Tech Mono)
 * Navigation, scroll reveals, matrix rain, effects toggles
 */

(function () {
  'use strict';

  const header = document.getElementById('header');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav__link');
  const reveals = document.querySelectorAll('.reveal');
  const yearEl = document.getElementById('year');
  const rainCanvas = document.getElementById('rain');
  const scanlines = document.getElementById('scanlines');

  // Matrix rain state
  let rainOn = true;
  let rainCols = [];
  const RAIN_CHARS = '01<>/\\|#$%&@ABBEYOLAB';

  function init() {
    setYear();
    initHeader();
    initMobileNav();
    initSmoothScroll();
    initScrollReveal();
    initActiveNav();
    initHeroReveal();
    initMatrixRain();
    initScanlines();
  }

  function setYear() {
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  function initHeader() {
    if (!header) return;
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initMobileNav() {
    if (!navToggle || !navMenu) return;

    const toggleMenu = () => {
      const isOpen = navToggle.classList.toggle('is-open');
      navMenu.classList.toggle('is-open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    navToggle.addEventListener('click', toggleMenu);

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (navMenu.classList.contains('is-open')) toggleMenu();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) toggleMenu();
    });
  }

  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        scrollToElement(target);
      });
    });
  }

  function scrollToElement(el) {
    const headerOffset = 56; // var(--header-height)
    const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top, behavior: 'smooth' });
  }

  function initScrollReveal() {
    if (!reveals.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      reveals.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    reveals.forEach((el) => {
      if (!el.closest('.hero__content')) observer.observe(el);
    });
  }

  function initHeroReveal() {
    const heroReveals = document.querySelectorAll('.hero__content .reveal');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      heroReveals.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    requestAnimationFrame(() => {
      setTimeout(() => heroReveals.forEach((el) => el.classList.add('is-visible')), 100);
    });
  }

  function initActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;

    const onScroll = () => {
      const scrollPos = window.scrollY + 120;
      let current = '';

      sections.forEach((section) => {
        if (section.offsetTop <= scrollPos) current = section.id;
      });

      navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        link.classList.toggle('is-active', href === `#${current}`);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Matrix rain animation
  function initMatrixRain() {
    if (!rainCanvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      rainCanvas.style.display = 'none';
      return;
    }

    const ctx = rainCanvas.getContext('2d');

    function sizeRain() {
      rainCanvas.width = window.innerWidth;
      rainCanvas.height = window.innerHeight;
      const n = Math.floor(rainCanvas.width / 18);
      rainCols = [];
      for (let i = 0; i < n; i++) rainCols.push(Math.random() * -60);
    }

    sizeRain();
    window.addEventListener('resize', sizeRain);

    function drawRain(t) {
      if (!rainOn) return;
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, 0, rainCanvas.width, rainCanvas.height);
      ctx.font = '15px monospace';
      // Get current neon color from CSS variable
      const rootStyle = getComputedStyle(document.documentElement);
      ctx.fillStyle = rootStyle.getPropertyValue('--neon').trim() || '#00ff66';
      for (let i = 0; i < rainCols.length; i++) {
        const ch = RAIN_CHARS[Math.floor(Math.random() * RAIN_CHARS.length)];
        ctx.fillText(ch, i * 18, rainCols[i] * 18);
        if (rainCols[i] * 18 > rainCanvas.height && Math.random() > 0.976) rainCols[i] = 0;
        rainCols[i]++;
      }
    }

    setInterval(drawRain, 66);
  }

  function initScanlines() {
    // Scanlines are pure CSS, no JS needed
    // Could add a toggle later if desired
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
/**
 * Homepage weather panel feeder (appended fix).
 * Fetches current + hourly conditions for LaSalle, ON and fills the
 * embedded panel (wxTemp, wxCond, wxMeta, wxWind, wxHumidity,
 * wxPressure, wxSun, wxHours). Fully guarded: if the panel is not on
 * the page, or the request fails, it does nothing visible.
 * No source attribution is shown anywhere on the page.
 */
(function () {
  'use strict';

  var panel = document.getElementById('weatherPanel');
  var elTemp = document.getElementById('wxTemp');
  if (!panel || !elTemp) return;

  var elCond = document.getElementById('wxCond');
  var elMeta = document.getElementById('wxMeta');
  var elWind = document.getElementById('wxWind');
  var elHumidity = document.getElementById('wxHumidity');
  var elPressure = document.getElementById('wxPressure');
  var elSun = document.getElementById('wxSun');
  var elHours = document.getElementById('wxHours');

  var API_URL = 'https://api.open-meteo.com/v1/forecast'
    + '?latitude=42.25&longitude=-83.083'
    + '&current=temperature_2m,relative_humidity_2m,weather_code,surface_pressure_msl,wind_speed_10m,wind_direction_10m'
    + '&hourly=temperature_2m,weather_code'
    + '&daily=sunrise,sunset'
    + '&timezone=America%2FToronto&forecast_days=2';

  var WX_TEXT = {
    0: 'CLEAR SKY', 1: 'MAINLY CLEAR', 2: 'PARTLY CLOUDY', 3: 'OVERCAST',
    45: 'FOG', 48: 'FOG',
    51: 'LIGHT DRIZZLE', 53: 'DRIZZLE', 55: 'DRIZZLE',
    56: 'FREEZING DRIZZLE', 57: 'FREEZING DRIZZLE',
    61: 'LIGHT RAIN', 63: 'RAIN', 65: 'HEAVY RAIN',
    66: 'FREEZING RAIN', 67: 'FREEZING RAIN',
    71: 'LIGHT SNOW', 73: 'SNOW', 75: 'HEAVY SNOW', 77: 'SNOW GRAINS',
    80: 'LIGHT SHOWERS', 81: 'SHOWERS', 82: 'HEAVY SHOWERS',
    85: 'SNOW SHOWERS', 86: 'SNOW SHOWERS',
    95: 'THUNDERSTORM', 96: 'THUNDERSTORM + HAIL', 99: 'THUNDERSTORM + HAIL'
  };

  function compass(deg) {
    var dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
  }

  function hhmm(iso) {
    // "2026-12-08T07:42" -> "07:42"
    return iso ? iso.slice(11, 16) : '—';
  }

  function setText(el, text) {
    if (el) el.textContent = text;
  }

  function loadWeather() {
    fetch(API_URL)
      .then(function (res) {
        if (!res.ok) throw new Error('weather request failed: ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || !data.current) return;
        var cur = data.current;

        setText(elTemp, Math.round(cur.temperature_2m) + '°C');
        setText(elCond, WX_TEXT[cur.weather_code] || '—');
        setText(elMeta, 'LASALLE, ON · UPDATED ' + hhmm(cur.time));
        setText(elWind, Math.round(cur.wind_speed_10m) + ' KM/H ' + compass(cur.wind_direction_10m));
        setText(elHumidity, Math.round(cur.relative_humidity_2m) + '%');
        setText(elPressure, Math.round(cur.surface_pressure_msl) + ' HPA');

        if (data.daily && data.daily.sunrise && data.daily.sunset) {
          setText(elSun, '↑ ' + hhmm(data.daily.sunrise[0]) + ' · ↓ ' + hhmm(data.daily.sunset[0]));
        }

        if (elHours && data.hourly && data.hourly.time) {
          var start = data.hourly.time.indexOf(cur.time.slice(0, 13) + ':00');
          if (start < 0) start = 0;
          var chips = [];
          for (var i = start; i < Math.min(start + 8, data.hourly.time.length); i++) {
            chips.push(hhmm(data.hourly.time[i]) + ' ' + Math.round(data.hourly.temperature_2m[i]) + '°');
          }
          elHours.textContent = chips.join('   ');
        }
      })
      .catch(function () {
        setText(elCond, 'OFFLINE');
      });
  }

  function start() {
    loadWeather();
    setInterval(loadWeather, 15 * 60 * 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();