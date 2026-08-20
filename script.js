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

// ── 5. Compact header on scroll ─────────────────────────────────────
// Shrinks the sticky header (desktop/tablet only — see CSS) once the
// user scrolls past its original position, hiding the role list.
const siteHeader = document.querySelector('.site-header');

if (siteHeader) {
  const COMPACT_THRESHOLD = 10; // px scrolled before switching state
  let ticking = false;

  // Keep --header-offset (used for anchor scroll-margin) in sync with
  // the header's actual live height, since that height now changes.
  const syncHeaderOffset = () => {
    document.documentElement.style.setProperty(
      '--header-offset',
      `${siteHeader.offsetHeight}px`
    );
  };

  const updateHeaderState = () => {
    const isCompact = window.scrollY > COMPACT_THRESHOLD;
    siteHeader.classList.toggle('site-header--compact', isCompact);
    syncHeaderOffset();
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateHeaderState);
      ticking = true;
    }
  }, { passive: true });

  // Re-sync once the height transition finishes (offsetHeight read
  // mid-transition would otherwise report a stale in-between value).
  siteHeader.addEventListener('transitionend', e => {
    if (e.propertyName === 'height') syncHeaderOffset();
  });

  window.addEventListener('resize', syncHeaderOffset);

  updateHeaderState();
}

// ── 6. Filterable project tags in "My Work" ───────────────────────
// Builds a row of tag filter buttons from whatever tags exist on the
// project cards, then shows/hides cards on click. Multiple tags can
// be active at once (OR logic — a card shows if it matches any).
const filterBar   = document.getElementById('projects-filters');
const projectCards = document.querySelectorAll('.project-card');

if (filterBar && projectCards.length) {
  // Collect unique tags in the order they first appear on the page.
  const tags = [];
  projectCards.forEach(card => {
    card.querySelectorAll('.project-card__tags .tag').forEach(tagEl => {
      const label = tagEl.textContent.trim();
      if (label && !tags.includes(label)) tags.push(label);
    });
  });

  const activeTags = new Set();

  const applyFilter = () => {
    projectCards.forEach(card => {
      const cardTags = Array.from(
        card.querySelectorAll('.project-card__tags .tag')
      ).map(el => el.textContent.trim());
      const visible = activeTags.size === 0 ||
        cardTags.some(t => activeTags.has(t));
      card.classList.toggle('project-card--hidden', !visible);
    });
  };

  const allBtn = document.createElement('button');
  allBtn.type = 'button';
  allBtn.className = 'filter-btn';
  allBtn.textContent = 'All';
  allBtn.setAttribute('aria-pressed', 'true');
  filterBar.appendChild(allBtn);

  const tagButtons = [];

  allBtn.addEventListener('click', () => {
    activeTags.clear();
    allBtn.setAttribute('aria-pressed', 'true');
    tagButtons.forEach(btn => btn.setAttribute('aria-pressed', 'false'));
    applyFilter();
  });

  tags.forEach(label => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-btn';
    btn.textContent = label;
    btn.setAttribute('aria-pressed', 'false');
    filterBar.appendChild(btn);
    tagButtons.push(btn);

    btn.addEventListener('click', () => {
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      if (pressed) {
        activeTags.delete(label);
      } else {
        activeTags.add(label);
      }
      btn.setAttribute('aria-pressed', String(!pressed));
      allBtn.setAttribute('aria-pressed', String(activeTags.size === 0));
      applyFilter();
    });
  });
}