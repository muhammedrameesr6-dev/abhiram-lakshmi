(function () {
  const TARGET_DATE = new Date('2027-01-20T16:00:00+05:30').getTime();
  const TARGET_VOLUME = 0.6;
  const FADE_STEP = 0.05;
  const FADE_INTERVAL_MS = 80;

  const cover = document.getElementById('invitationCover');
  const openBtn = document.getElementById('btnOpenInvitation');
  const audio = document.getElementById('bgAudio');
  const audioToggle = document.getElementById('audioToggle');
  const audioIcon = audioToggle ? audioToggle.querySelector('i') : null;

  let fadeTimer = null;
  let isPlaying = false;

  // =========================================================
  // Audio Fade Controls
  // =========================================================
  function clearFade() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function updateAudioUI(playing) {
    isPlaying = playing;
    if (!audioToggle || !audioIcon) return;

    audioToggle.classList.toggle('playing', playing);
    audioIcon.classList.toggle('fa-pause', playing);
    audioIcon.classList.toggle('fa-music', !playing);
  }

  function fadeInAudio() {
    if (!audio) return;
    clearFade();
    audio.volume = 0;
    const playPromise = audio.play();

    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          updateAudioUI(true);
          fadeTimer = setInterval(() => {
            if (audio.volume + FADE_STEP >= TARGET_VOLUME) {
              audio.volume = TARGET_VOLUME;
              clearFade();
            } else {
              audio.volume = Math.min(TARGET_VOLUME, audio.volume + FADE_STEP);
            }
          }, FADE_INTERVAL_MS);
        })
        .catch(() => {
          updateAudioUI(false);
        });
    }
  }

  function fadeOutAudio() {
    if (!audio) return;
    clearFade();
    fadeTimer = setInterval(() => {
      if (audio.volume - FADE_STEP <= 0) {
        audio.volume = 0;
        audio.pause();
        updateAudioUI(false);
        clearFade();
      } else {
        audio.volume = Math.max(0, audio.volume - FADE_STEP);
      }
    }, FADE_INTERVAL_MS);
  }

  if (audioToggle) {
    audioToggle.addEventListener('click', () => {
      if (isPlaying) {
        fadeOutAudio();
      } else {
        fadeInAudio();
      }
    });
  }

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
      fadeInAudio();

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
