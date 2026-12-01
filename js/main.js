const nav = document.getElementById('lpNav');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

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

// Pricing billing-period selector. Display only: swaps the figures shown, saves nothing.
const termButtons = document.querySelectorAll('.lp-term-btn');
const termCopy = {
  1:  { period: 'per month',       badge: '' },
  6:  { period: 'every 6 months',  badge: 'save 10%' },
  12: { period: 'every 12 months', badge: 'save 20%' }
};

function setTerm(term) {
  termButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.term === term)));
  document.querySelectorAll('[data-plan-price]').forEach(card => {
    const copy = termCopy[term];
    card.querySelector('[data-amount]').textContent = card.getAttribute('data-price-' + term);
    card.querySelector('[data-period]').textContent = copy.period;
    const badge = card.querySelector('[data-badge]');
    badge.textContent = copy.badge;
    badge.hidden = !copy.badge;
    const eff = card.querySelector('[data-effective]');
    const monthly = card.getAttribute('data-monthly-' + term);
    eff.textContent = monthly ? monthly + ' per month' : '';
    eff.hidden = !monthly;
  });
}

termButtons.forEach(b => b.addEventListener('click', () => setTerm(b.dataset.term)));
