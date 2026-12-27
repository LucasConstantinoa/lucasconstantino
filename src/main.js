import './styles/base.css';
import './styles/style.css';
import { createSculptureScene } from './scene/sculpture.js';
import { initTheatre } from './scene/theatre.js';

// Add the verified business number here, including country and area code.
const WHATSAPP_NUMBER = '5548998201160';

const root = document.documentElement;
const themeButton = document.querySelector('.theme');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const progressBar = document.querySelector('#scroll-progress');
const canvas = document.querySelector('#scene-canvas');
const dialog = document.querySelector('#contact-dialog');

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileQuery = window.matchMedia('(max-width: 700px)');

const initialTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
let currentTheme = initialTheme;
let sculptureScene = null;

function applyTheme(theme) {
  currentTheme = theme === 'dark' ? 'dark' : 'light';
  root.dataset.theme = currentTheme;
  if (themeMeta) {
    themeMeta.setAttribute('content', currentTheme === 'dark' ? '#191713' : '#f3f2ed');
  }
  if (sculptureScene) {
    sculptureScene.setTheme(currentTheme);
  }
}

applyTheme(initialTheme);

themeButton?.addEventListener('click', () => {
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
});

// WhatsApp CTA & fallback dialog
document.querySelectorAll('.contact-button').forEach((button) => {
  button.addEventListener('click', () => {
    if (/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
      const message = encodeURIComponent(
        'Olá, Lucas! Quero conversar sobre gestão de tráfego pago para o meu negócio.'
      );
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank', 'noopener,noreferrer');
    } else if (dialog) {
      dialog.showModal();
    }
  });
});

document.querySelectorAll('.close, .close-dialog').forEach((button) => {
  button.addEventListener('click', () => dialog?.close());
});

dialog?.addEventListener('click', (event) => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      dialog.close();
    }
  }
});

// Editorial scroll reveals via IntersectionObserver
const revealElements = document.querySelectorAll('.reveal');
if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
  revealElements.forEach((el) => el.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );
  revealElements.forEach((el) => observer.observe(el));
}

function getScrollProgress() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return Math.max(0, Math.min(1, window.scrollY / maxScroll));
}

function canUseWebGL() {
  try {
    const probe = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (probe.getContext('webgl2') || probe.getContext('webgl')));
  } catch {
    return false;
  }
}

async function bootScene() {
  if (!canvas || !canUseWebGL()) return;

  try {
    sculptureScene = createSculptureScene(canvas, currentTheme);
  } catch (err) {
    console.warn('WebGL indisponível; mantendo layout editorial.', err);
    return;
  }

  const domRefs = {
    lineOne: document.querySelector('.line-one'),
    lineTwo: document.querySelector('.line-two'),
    lineThree: document.querySelector('.line-three'),
    lineFour: document.querySelector('.line-four'),
    heroArrow: document.querySelector('.hero-arrow'),
    tickerTrack: document.querySelector('.ticker-track'),
    methodMark: document.querySelector('.method-mark'),
  };

  const theatre = await initTheatre(sculptureScene.rigs, domRefs, {
    isMobile: mobileQuery.matches,
    reducedMotion: reducedMotionQuery.matches,
  });

  if (theatre.isStudioActive) {
    const badge = document.createElement('span');
    badge.className = 'studio-badge';
    badge.textContent = 'Theatre.js Studio';
    document.body.appendChild(badge);
  }

  canvas.classList.add('is-ready');

  let targetScroll = getScrollProgress();
  let smoothScroll = targetScroll;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let introProgress = reducedMotionQuery.matches ? 1 : 0;
  let rafId = 0;
  let isTabVisible = !document.hidden;
  const startTime = performance.now();

  function updateProgressBar(progress) {
    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }
  }

  function renderFrame(now) {
    const elapsedSec = (now - startTime) * 0.001;

    if (!reducedMotionQuery.matches) {
      // Smooth intro envelope (~1.1s)
      introProgress = Math.min(1, introProgress + 0.022);
      theatre.setIntroProgress(introProgress);

      // Damped scroll scrub into Theatre.js sequence
      targetScroll = getScrollProgress();
      smoothScroll += (targetScroll - smoothScroll) * 0.085;
      theatre.setScrollProgress(smoothScroll);
      updateProgressBar(smoothScroll);

      // Smooth pointer parallax
      smoothPointerX += (targetPointerX - smoothPointerX) * 0.065;
      smoothPointerY += (targetPointerY - smoothPointerY) * 0.065;
      theatre.setPointer(smoothPointerX, smoothPointerY);
    } else {
      const p = getScrollProgress();
      updateProgressBar(p);
      theatre.setScrollProgress(0);
      theatre.setIntroProgress(1);
    }

    theatre.applyRigTransforms(elapsedSec);
    sculptureScene.render();

    if (!reducedMotionQuery.matches && isTabVisible) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function onScroll() {
    targetScroll = getScrollProgress();
    if (reducedMotionQuery.matches) {
      updateProgressBar(targetScroll);
    }
  }

  function onPointerMove(event) {
    if (mobileQuery.matches || reducedMotionQuery.matches) return;
    targetPointerX = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    targetPointerY = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
  }

  function onResize() {
    sculptureScene.resize(window.innerWidth, window.innerHeight);
    theatre.setMobile(mobileQuery.matches);
    if (reducedMotionQuery.matches) {
      theatre.applyRigTransforms(0);
      sculptureScene.render();
    }
  }

  function onVisibilityChange() {
    isTabVisible = !document.hidden;
    if (isTabVisible && !reducedMotionQuery.matches) {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(renderFrame);
    } else {
      cancelAnimationFrame(rafId);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  // Initial draw
  renderFrame(startTime);
}

bootScene();
