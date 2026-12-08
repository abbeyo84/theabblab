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