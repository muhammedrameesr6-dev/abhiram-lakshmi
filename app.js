(function () {
  const TARGET_DATE = new Date('2027-01-20T16:00:00+05:30').getTime();
  const YT_VIDEO_ID = 'Uo4mt9pQIFM';
  const TARGET_VOLUME = 70;
  const FADE_STEP = 5;
  const FADE_INTERVAL_MS = 80;

  const cover = document.getElementById('invitationCover');
  const openBtn = document.getElementById('btnOpenInvitation');
  const audioToggle = document.getElementById('audioToggle');
  const audioIcon = audioToggle ? audioToggle.querySelector('i') : null;

  let fadeTimer = null;
  let isPlaying = false;
  let ytPlayer = null;
  let ytReady = false;
  let pendingPlay = false;

  // =========================================================
  // YouTube IFrame Player & Fade Controls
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
    if (!ytPlayer || !ytReady) {
      pendingPlay = true;
      return;
    }
    pendingPlay = false;
    clearFade();
    try {
      ytPlayer.unMute();
      ytPlayer.setVolume(0);
      ytPlayer.playVideo();
      let vol = 0;
      fadeTimer = setInterval(() => {
        vol = Math.min(TARGET_VOLUME, vol + FADE_STEP);
        try {
          ytPlayer.setVolume(vol);
        } catch (e) {
          clearFade();
        }
        if (vol >= TARGET_VOLUME) {
          clearFade();
        }
      }, FADE_INTERVAL_MS);
    } catch (e) {
      updateAudioUI(false);
    }
  }

  function fadeOutAudio() {
    pendingPlay = false;
    if (!ytPlayer || !ytReady) {
      updateAudioUI(false);
      return;
    }
    clearFade();
    let vol = TARGET_VOLUME;
    try {
      vol = typeof ytPlayer.getVolume === 'function' ? ytPlayer.getVolume() : TARGET_VOLUME;
    } catch (e) {
      vol = TARGET_VOLUME;
    }
    fadeTimer = setInterval(() => {
      vol = Math.max(0, vol - FADE_STEP);
      try {
        ytPlayer.setVolume(vol);
      } catch (e) {
        clearFade();
        return;
      }
      if (vol <= 0) {
        try {
          ytPlayer.pauseVideo();
        } catch (e) {}
        updateAudioUI(false);
        clearFade();
      }
    }, FADE_INTERVAL_MS);
  }

  function initYouTubePlayer() {
    if (!window.YT || !window.YT.Player || ytPlayer) return;
    ytPlayer = new window.YT.Player('ytPlayer', {
      height: '1',
      width: '1',
      videoId: YT_VIDEO_ID,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        loop: 1,
        modestbranding: 1,
        playsinline: 1,
        playlist: YT_VIDEO_ID,
        rel: 0,
      },
      events: {
        onReady: () => {
          ytReady = true;
          if (pendingPlay) {
            fadeInAudio();
          }
        },
        onStateChange: (event) => {
          if (!window.YT || !window.YT.PlayerState) return;
          if (event.data === window.YT.PlayerState.PLAYING) {
            updateAudioUI(true);
          } else if (
            event.data === window.YT.PlayerState.PAUSED ||
            event.data === window.YT.PlayerState.ENDED
          ) {
            updateAudioUI(false);
          }
        },
      },
    });
  }

  window.onYouTubeIframeAPIReady = initYouTubePlayer;
  if (window.YT && window.YT.Player) {
    initYouTubePlayer();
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
