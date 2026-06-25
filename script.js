/* ═══════════════════════════════════════════════════════════
   CÚSPIDES — Landing Page Scripts
   Vanilla JS, no frameworks.
   All scroll listeners throttled with requestAnimationFrame.
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ───────── Utility: rAF-throttled scroll handler ───────── */
  let ticking = false;

  function onScroll(callback) {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        callback();
        ticking = false;
      });
    }
  }

  /* ───────── Detect mobile / reduced-motion ───────── */
  const isMobile = () => window.innerWidth <= 768;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ═══════════════════════════════════════════════════════════
     1. HERO — Parallax
     ═══════════════════════════════════════════════════════════ */
  const parallaxBack = document.querySelector('.parallax-back');
  const parallaxFront = document.querySelector('.parallax-front');

  function updateParallax() {
    if (isMobile() || prefersReducedMotion) return;

    const scrollY = window.scrollY;
    const heroHeight = document.querySelector('.hero').offsetHeight;

    // Only apply while hero is in view
    if (scrollY > heroHeight) return;

    // Background moves slower (less translateY)
    const backOffset = scrollY * 0.15;
    // Foreground moves slightly (nearly fixed)
    const frontOffset = scrollY * 0.05;

    if (parallaxBack) {
      parallaxBack.style.transform = `translateY(-${backOffset}px)`;
    }
    if (parallaxFront) {
      parallaxFront.style.transform = `translateY(-${frontOffset}px)`;
    }
  }

  /* ═══════════════════════════════════════════════════════════
     2. NOSOTROS — Word-by-word color reveal
     ═══════════════════════════════════════════════════════════ */
  const nosotrosWrapper = document.querySelector('.nosotros-pin-wrapper');
  const nosotrosWords = document.querySelectorAll('.nosotros-text .word');

  function updateNosotros() {
    if (!nosotrosWrapper || nosotrosWords.length === 0) return;

    const rect = nosotrosWrapper.getBoundingClientRect();
    const wrapperHeight = nosotrosWrapper.offsetHeight;
    const viewportHeight = window.innerHeight;

    // Calculate progress: 0 when section enters, 1 when it's about to leave
    // The sticky element occupies 100vh, but the wrapper is 250vh
    // Progress runs from when the wrapper top hits the viewport top
    // to when the wrapper bottom reaches the viewport bottom
    const scrollableDistance = wrapperHeight - viewportHeight;
    const scrolled = -rect.top; // How far we've scrolled into the wrapper
    const progress = Math.max(0, Math.min(1, scrolled / scrollableDistance));

    // Reveal words progressively
    const totalWords = nosotrosWords.length;
    nosotrosWords.forEach((word, index) => {
      const wordThreshold = index / totalWords;
      if (progress > wordThreshold) {
        word.classList.add('revealed');
      } else {
        word.classList.remove('revealed');
      }
    });
  }

  /* ═══════════════════════════════════════════════════════════
     3. PREPARACIÓN — Scroll-jacking horizontal cards
     ═══════════════════════════════════════════════════════════ */
  const prepWrapper = document.querySelector('.preparacion-pin-wrapper');
  const prepSticky = document.querySelector('.preparacion-sticky');
  const cardsTrack = document.querySelector('.cards-track');
  const cardsViewport = document.querySelector('.cards-viewport');

  function setupPreparacion() {
    if (!prepWrapper || !cardsTrack || !cardsViewport || isMobile()) {
      // On mobile, allow native horizontal scroll
      if (prepWrapper) prepWrapper.style.height = 'auto';
      return;
    }

    const cards = cardsTrack.querySelectorAll('.card');
    if (cards.length === 0) return;

    // Measure card dimensions
    const cardWidth = cards[0].offsetWidth;
    const trackGap = parseFloat(getComputedStyle(cardsTrack).gap) || 60;
    const viewportWidth = cardsViewport.offsetWidth;

    // Total distance the track needs to travel:
    // From card 1 at left edge to card 5 centered in viewport
    const totalTrackWidth = (cardWidth + trackGap) * cards.length - trackGap;
    // We want the last card centered: its center should be at viewportWidth/2
    // Last card left edge when centered: viewportWidth/2 - cardWidth/2
    // Distance to translate: totalTrackWidth - viewportWidth/2 - cardWidth/2
    // But starting from 0, we need: totalTrackWidth - (viewportWidth/2 + cardWidth/2)
    const maxTranslate = totalTrackWidth - viewportWidth / 2 - cardWidth / 2;

    // Set wrapper height: viewport + scrollable distance for the animation
    // More height = more scroll required for full animation
    const scrollDistance = Math.max(maxTranslate, 0);
    const wrapperHeight = window.innerHeight + scrollDistance;
    prepWrapper.style.height = wrapperHeight + 'px';

    return { maxTranslate, scrollDistance };
  }

  let prepConfig = null;

  function updatePreparacion() {
    if (!prepWrapper || !cardsTrack || isMobile() || !prepConfig) return;

    const rect = prepWrapper.getBoundingClientRect();
    const scrolled = -rect.top;
    const progress = Math.max(0, Math.min(1, scrolled / prepConfig.scrollDistance));

    const translateX = progress * prepConfig.maxTranslate;
    cardsTrack.style.transform = `translateX(-${translateX}px)`;
  }

  /* ═══════════════════════════════════════════════════════════
     EVENT LISTENERS
     ═══════════════════════════════════════════════════════════ */

  // Scroll handler — single listener, calls all updates
  window.addEventListener('scroll', () => {
    onScroll(() => {
      updateParallax();
      updateNosotros();
      updatePreparacion();
    });
  }, { passive: true });

  // Initialize on load
  window.addEventListener('DOMContentLoaded', () => {
    prepConfig = setupPreparacion();
    // Run once to set initial states
    updateParallax();
    updateNosotros();
    updatePreparacion();
  });

  // Recalculate on resize (debounced)
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      prepConfig = setupPreparacion();
      updatePreparacion();
    }, 200);
  });

})();
