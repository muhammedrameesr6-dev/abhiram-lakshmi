(function () {
  const TARGET_DATE = new Date('2027-01-20T16:00:00+05:30').getTime();
  const TARGET_VOLUME = 0.65;
  const FADE_STEP = 0.05;
  const FADE_INTERVAL_MS = 80;

  const cover = document.getElementById('invitationCover');
  const openBtn = document.getElementById('btnOpenInvitation');
  const audio = document.getElementById('bgAudio');

  let fadeTimer = null;
  let audioStarted = false;

  // =========================================================
  // Continuous Autoplay Audio (neelashalabam.mp3)
  // =========================================================
  function clearFade() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function ensurePlaying() {
    if (!audio || (audioStarted && !audio.paused)) return;
    clearFade();
    audio.loop = true;
    audio.volume = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          audioStarted = true;
          let vol = 0;
          fadeTimer = setInterval(() => {
            vol = Math.min(TARGET_VOLUME, vol + FADE_STEP);
            audio.volume = vol;
            if (vol >= TARGET_VOLUME) clearFade();
          }, FADE_INTERVAL_MS);
        })
        .catch(() => {
          audioStarted = false;
        });
    }
  }

  // Unlock autoplay on first interaction if browser blocks unmuted load autoplay
  ['click', 'touchstart', 'pointerdown'].forEach((evt) => {
    document.addEventListener(
      evt,
      () => {
        if (!audioStarted || (audio && audio.paused)) {
          ensurePlaying();
        }
      },
      { passive: true }
    );
  });

  // Attempt autoplay immediately on load
  ensurePlaying();

  // =========================================================
  // Hero & Scroll Reveal Animations
  // =========================================================
  function revealHero() {
    const heroItems = document.querySelectorAll('[data-hero-reveal]');
    if (window.gsap) {
      window.gsap.to(heroItems, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power2.out',
        stagger: 0.15,
      });
    } else {
      heroItems.forEach((el, idx) => {
        setTimeout(() => el.classList.add('is-visible'), idx * 140);
      });
    }
  }

  function initScrollReveals() {
    const singleReveals = document.querySelectorAll('[data-reveal]');
    const staggerGroups = document.querySelectorAll('[data-reveal-stagger]');

    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);

      singleReveals.forEach((el) => {
        window.gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        });
      });

      staggerGroups.forEach((group) => {
        window.gsap.to(group.children, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power2.out',
          stagger: 0.2,
          scrollTrigger: {
            trigger: group,
            start: 'top 85%',
            once: true,
          },
        });
      });
      return;
    }

    // Fallback when GSAP is unavailable
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            if (entry.target.hasAttribute('data-reveal-stagger')) {
              Array.from(entry.target.children).forEach((child, idx) => {
                setTimeout(() => child.classList.add('is-visible'), idx * 160);
              });
            } else {
              entry.target.classList.add('is-visible');
            }
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.15 }
      );

      singleReveals.forEach((el) => observer.observe(el));
      staggerGroups.forEach((el) => observer.observe(el));
    } else {
      singleReveals.forEach((el) => el.classList.add('is-visible'));
      staggerGroups.forEach((group) => {
        Array.from(group.children).forEach((c) => c.classList.add('is-visible'));
      });
    }
  }

  // =========================================================
  // Invitation Cover Overlay
  // =========================================================
  if (openBtn && cover) {
    openBtn.addEventListener('click', () => {
      cover.classList.add('is-hidden');
      document.body.classList.remove('locked');
      ensurePlaying();

      setTimeout(() => {
        if (cover.parentNode) {
          cover.parentNode.removeChild(cover);
        }
        revealHero();
      }, 800);
    });
  } else {
    document.body.classList.remove('locked');
    revealHero();
  }

  // =========================================================
  // Countdown Timer
  // =========================================================
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');

  function pad(num) {
    return String(num).padStart(2, '0');
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, TARGET_DATE - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    if (daysEl) daysEl.textContent = pad(days);
    if (hoursEl) hoursEl.textContent = pad(hours);
    if (minsEl) minsEl.textContent = pad(mins);
    if (secsEl) secsEl.textContent = pad(secs);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
  initScrollReveals();
})();
