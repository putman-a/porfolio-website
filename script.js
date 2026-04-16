'use strict';

// ── 1. Smooth scroll for all in-page anchor links ─────────────────
// Overrides default jump-scroll and accounts for sticky header offset.
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.pushState(null, '', targetId);
  });
});

// ── 2. Mobile menu toggle ─────────────────────────────────────────
// Adds/removes .nav-links--open and keeps aria-expanded in sync.
const navToggle = document.querySelector('.nav-toggle');
const navLinks  = document.querySelector('.nav-links');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('nav-links--open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close menu when any nav link is activated (after scroll begins)
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('nav-links--open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close menu when clicking outside of it
  document.addEventListener('click', e => {
    if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
      navLinks.classList.remove('nav-links--open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

// ── 3. Expandable bio toggle ──────────────────────────────────────
const bioToggle = document.querySelector('.bio-toggle');
if (bioToggle) {
  bioToggle.addEventListener('click', function () {
    const more = document.getElementById('bio-more');
    const expanded = this.getAttribute('aria-expanded') === 'true';
    more.classList.toggle('bio-expandable--hidden', expanded);
    this.setAttribute('aria-expanded', String(!expanded));
    this.textContent = expanded ? 'Read more ↓' : 'Read less ↑';
  });
}

// ── 4. Active nav link highlighting on scroll ─────────────────────
// Uses IntersectionObserver to apply .nav-btn--active as sections
// enter the viewport. Falls back gracefully if API is unavailable.
const sections = document.querySelectorAll('section[id]');
const navBtns  = document.querySelectorAll('.nav-btn[href^="#"]');

if ('IntersectionObserver' in window && sections.length && navBtns.length) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navBtns.forEach(btn => btn.classList.remove('nav-btn--active'));
        const active = document.querySelector(
          `.nav-btn[href="#${entry.target.id}"]`
        );
        if (active) active.classList.add('nav-btn--active');
      }
    });
  }, {
    // Fire when ≥35% of the section is visible
    threshold: 0.35,
  });

  sections.forEach(sec => observer.observe(sec));
}
