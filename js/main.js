const nav = document.getElementById('lpNav');
const hamburger = document.getElementById('lpNavHamburger');
const mobileMenu = document.getElementById('lpMobileMenu');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => mobileMenu.classList.add('hidden'));
  });
}

const io = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = (i * 60) + 'ms';
      entry.target.classList.add('visible');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ── Pricing toggle ──────────────────────────────────────────────────────────

const PRICES = {
  pro: {
    ngn: { monthly: '9,900' },
    usd: { monthly: '9'     },
  },
};

let activeCurrency = 'ngn';

function updatePrices() {
  const sym = activeCurrency === 'ngn' ? '₦' : '$';
  document.querySelectorAll('.lp-price-sym').forEach(el => el.textContent = sym);
  const pEl = document.getElementById('pricePro');
  if (pEl) pEl.textContent = PRICES.pro[activeCurrency].monthly;
}

document.querySelectorAll('.lp-currency-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lp-currency-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCurrency = btn.dataset.currency;
    updatePrices();
  });
});

// ── Pain Carousel ────────────────────────────────────────────────────────────

const painTrack  = document.querySelector('.lp-pain-track');
const painDots   = document.querySelectorAll('.lp-pain-dot');
const painPrev   = document.getElementById('painPrev');
const painNext   = document.getElementById('painNext');
let   painIndex  = 0;
const painTotal  = painDots.length;

function goPain(i) {
  painIndex = (i + painTotal) % painTotal;
  painTrack.style.transform = `translateX(-${painIndex * 100}%)`;
  painDots.forEach((d, j) => d.classList.toggle('active', j === painIndex));
}

if (painPrev) painPrev.addEventListener('click', () => goPain(painIndex - 1));
if (painNext) painNext.addEventListener('click', () => goPain(painIndex + 1));
painDots.forEach((dot, i) => dot.addEventListener('click', () => goPain(i)));

// auto-advance pain carousel every 6s
let painAuto = setInterval(() => goPain(painIndex + 1), 6000);
if (painTrack) {
  painTrack.closest('.lp-pain-carousel')?.addEventListener('mouseenter', () => clearInterval(painAuto));
  painTrack.closest('.lp-pain-carousel')?.addEventListener('mouseleave', () => {
    painAuto = setInterval(() => goPain(painIndex + 1), 6000);
  });
}

// ── Feature Tabs ─────────────────────────────────────────────────────────────

document.querySelectorAll('.lp-feat-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.lp-feat-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.lp-feat-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.querySelector(`[data-panel="${tab.dataset.tab}"]`)?.classList.add('active');
  });
});

// ── Hero Slider ──────────────────────────────────────────────────────────────

const slides      = document.querySelectorAll('.hero-slide');
const dots        = document.querySelectorAll('.hero-dot');
const progressBar = document.getElementById('heroProgress');
const prevBtn     = document.getElementById('heroPrev');
const nextBtn     = document.getElementById('heroNext');

const SLIDE_DURATION = 10000;
let currentSlide = 0;
let autoTimer    = null;
let progTimer    = null;
let progStart    = null;
let progElapsed  = 0;

const SLIDE_IMAGES = [
  null,
  'images/hero-slide-2.webp',
  'images/hero-slide-3.webp',
  'images/hero-slide-4.webp',
  'images/hero-slide-5.webp',
];

function goToSlide(index) {
  slides[currentSlide].classList.remove('active');
  dots[currentSlide].classList.remove('active');
  currentSlide = (index + slides.length) % slides.length;
  slides[currentSlide].classList.add('active');
  dots[currentSlide].classList.add('active');
  const bg = slides[currentSlide].querySelector('.slide-bg');
  if (bg && SLIDE_IMAGES[currentSlide] && !bg.style.backgroundImage) {
    bg.style.backgroundImage = `url('${SLIDE_IMAGES[currentSlide]}')`;
  }
}

function startProgress(remaining) {
  if (progressBar) {
    const startWidth = ((SLIDE_DURATION - remaining) / SLIDE_DURATION) * 100;
    progressBar.style.transition = 'none';
    progressBar.style.width = startWidth + '%';
    requestAnimationFrame(() => {
      progressBar.style.transition = `width ${remaining}ms linear`;
      progressBar.style.width = '100%';
    });
  }
}

function resetProgress() {
  if (progressBar) {
    progressBar.style.transition = 'none';
    progressBar.style.width = '0%';
  }
}

function startAuto() {
  clearTimeout(autoTimer);
  resetProgress();
  progStart = Date.now();
  progElapsed = 0;
  startProgress(SLIDE_DURATION);
  autoTimer = setTimeout(() => {
    goToSlide(currentSlide + 1);
    startAuto();
  }, SLIDE_DURATION);
}

function pauseAuto() {
  clearTimeout(autoTimer);
  if (progStart !== null) {
    progElapsed = Date.now() - progStart;
  }
  if (progressBar) {
    const computed = getComputedStyle(progressBar).width;
    progressBar.style.transition = 'none';
    progressBar.style.width = computed;
  }
}

function resumeAuto() {
  const remaining = Math.max(0, SLIDE_DURATION - progElapsed);
  progStart = Date.now() - progElapsed;
  startProgress(remaining);
  autoTimer = setTimeout(() => {
    goToSlide(currentSlide + 1);
    startAuto();
  }, remaining);
}

if (slides.length) {
  goToSlide(0);
  startAuto();

  if (prevBtn) prevBtn.addEventListener('click', () => { goToSlide(currentSlide - 1); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { goToSlide(currentSlide + 1); startAuto(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goToSlide(i); startAuto(); });
  });

  const slider = document.querySelector('.lp-hero-slider');
  if (slider) {
    slider.addEventListener('mouseenter', pauseAuto);
    slider.addEventListener('mouseleave', resumeAuto);
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { goToSlide(currentSlide - 1); startAuto(); }
    if (e.key === 'ArrowRight') { goToSlide(currentSlide + 1); startAuto(); }
  });
}
