/**
 * Naix Studio Paint - Landing Page Scripts
 * Handles: mobile navigation, header scroll state, smooth in-page navigation, footer year.
 */
(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav-menu a[href^="#"]'));

  // ---------- Mobile nav ----------
  function openMenu() {
    if (!toggle || !menu) return;
    toggle.classList.add('active');
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Cerrar menú');
    document.body.classList.add('nav-open');
  }

  function closeMenu() {
    if (!toggle || !menu) return;
    toggle.classList.remove('active');
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú');
    document.body.classList.remove('nav-open');
  }

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.contains('open');
      if (isOpen) closeMenu();
      else openMenu();
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!menu.classList.contains('open')) return;
      const target = e.target;
      if (header && !header.contains(target)) {
        closeMenu();
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    // Reset on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 860) {
          closeMenu();
        }
      }, 100);
    });
  }

  // ---------- Smooth scroll with header offset ----------
  function getHeaderOffset() {
    return header ? header.offsetHeight + 16 : 80;
  }

  function smoothScrollTo(target) {
    const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: prefersReduced ? 'auto' : 'smooth'
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      closeMenu();
      smoothScrollTo(target);

      // Update hash without jumping
      history.pushState(null, '', href);
    });
  });

  // Also handle the brand link and scroll hint
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    if (navLinks.includes(link)) return;
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      smoothScrollTo(target);
      history.pushState(null, '', href);
    });
  });

  // ---------- Header scroll state ----------
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Footer year ----------
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ---------- Configurable links (from links.json) ----------
  async function applyConfiguredLinks() {
    const linkElements = Array.from(document.querySelectorAll('[data-link]'));
    if (linkElements.length === 0) return;

    try {
      const response = await fetch('links.json', { cache: 'no-store' });
      if (!response.ok) return;
      const links = await response.json();
      if (!links || typeof links !== 'object') return;

      linkElements.forEach((el) => {
        const key = el.getAttribute('data-link');
        const url = links[key];
        if (typeof url === 'string' && url.trim() !== '') {
          el.setAttribute('href', url.trim());
        }
      });
    } catch (_err) {
      // Fallback: keep the default href values defined in the HTML.
      // (Fetching local JSON may fail when opening the page as file://)
    }
  }

  applyConfiguredLinks();

  // ---------- Scroll reveal (subtle) ----------
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const revealTargets = document.querySelectorAll(
      '.feature-card, .oss-point, .workflow-step, .comparison-card, .workflow-card, .download-card'
    );

    revealTargets.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(14px)';
      el.style.transition = 'opacity 0.5s ease, transform 0.5s ease, box-shadow 220ms cubic-bezier(0.2, 0.8, 0.2, 1), border-color 220ms cubic-bezier(0.2, 0.8, 0.2, 1)';
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    revealTargets.forEach((el) => observer.observe(el));
  }
})();
