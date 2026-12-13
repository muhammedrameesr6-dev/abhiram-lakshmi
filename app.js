(function () {
  const TARGET_DATE = new Date('2027-01-20T16:00:00+05:30').getTime();
  const YT_VIDEO_ID = 'Uo4mt9pQIFM';
  const TARGET_VOLUME = 70;
  const FADE_INTERVAL_MS = 80;

  const cover = document.getElementById('invitationCover');
  const openBtn = document.getElementById('btnOpenInvitation');
  const fallbackAudio = document.getElementById('bgAudio');

  let fadeTimer = null;
  let ytPlayer = null;
  let ytReady = false;
  let useFallback = false;
  let pendingPlay = true;
  let audioStarted = false;

  // =========================================================
  // Continuous Autoplay Audio (YouTube primary, MP3 fallback)
  // =========================================================
  function clearFade() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function startFallback() {
    if (!fallbackAudio) return;
    useFallback = true;
    clearFade();
    fallbackAudio.loop = true;
    fallbackAudio.volume = 0;
    const playPromise = fallbackAudio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          audioStarted = true;
          let vol = 0;
          fadeTimer = setInterval(() => {
            vol = Math.min(0.65, vol + 0.05);
            fallbackAudio.volume = vol;
            if (vol >= 0.65) clearFade();
          }, FADE_INTERVAL_MS);
        })
        .catch(() => {
          audioStarted = false;
        });
    }
  }

  function ensurePlaying() {
    if (useFallback) {
      if (fallbackAudio && fallbackAudio.paused) {
        startFallback();
      }
      return;
    }

    if (!ytPlayer || !ytReady) {
      pendingPlay = true;
      setTimeout(() => {
        if (!audioStarted && !ytReady) {
          pendingPlay = false;
          startFallback();
        }
      }, 2500);
      return;
    }

    pendingPlay = false;
    try {
      ytPlayer.unMute();
      ytPlayer.setVolume(TARGET_VOLUME);
      ytPlayer.playVideo();

      // If YouTube doesn't start playing shortly (embed/autoplay blocked), fall back to local MP3
      setTimeout(() => {
        if (useFallback) return;
        try {
          const state = ytPlayer.getPlayerState();
          if (
            state !== window.YT.PlayerState.PLAYING &&
            state !== window.YT.PlayerState.BUFFERING
          ) {
            startFallback();
          }
        } catch (e) {
          startFallback();
        }
      }, 1800);
    } catch (e) {
      startFallback();
    }
  }

  function initYouTubePlayer() {
    if (!window.YT || !window.YT.Player || ytPlayer) return;
    ytPlayer = new window.YT.Player('ytPlayer', {
      height: '113',
      width: '200',
      videoId: YT_VIDEO_ID,
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        loop: 1,
        modestbranding: 1,
        playsinline: 1,
        playlist: YT_VIDEO_ID,
        origin: window.location.origin,
        rel: 0,
      },
      events: {
        onReady: () => {
          ytReady = true;
          if (pendingPlay) {
            ensurePlaying();
          }
        },
        onStateChange: (event) => {
          if (!window.YT || !window.YT.PlayerState || useFallback) return;
          if (event.data === window.YT.PlayerState.PLAYING) {
            audioStarted = true;
          } else if (event.data === window.YT.PlayerState.ENDED) {
            try {
              ytPlayer.playVideo();
            } catch (e) {}
          }
        },
        onError: () => {
          // Embedding blocked (e.g. error 101/150) — fall back to local MP3
          startFallback();
        },
      },
    });
  }

  window.onYouTubeIframeAPIReady = initYouTubePlayer;
  if (window.YT && window.YT.Player) {
    initYouTubePlayer();
  }

  // Unlock continuous autoplay on first user interaction if browser blocks unmuted load autoplay
  ['click', 'touchstart', 'pointerdown'].forEach((evt) => {
    document.addEventListener(
      evt,
      () => {
        if (!audioStarted) {
          ensurePlaying();
        }
      },
      { passive: true }
    );
  });

  // Attempt autoplay on initial load as well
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
