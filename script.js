const revealElements = document.querySelectorAll('.section-title, .home-reveal');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reducedMotion) {
  revealElements.forEach((element) => element.classList.add('is-visible'));
} else {
  const titleObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('is-visible', entry.isIntersecting);
    });
  }, { threshold: 0.2 });

  revealElements.forEach((element) => titleObserver.observe(element));
}

const railLinks = [...document.querySelectorAll('.rail-link')];
const railTargets = railLinks
  .map((link) => ({ link, target: document.querySelector(link.getAttribute('href')) }))
  .filter(({ target }) => target)
  .sort((a, b) => {
    const position = a.target.compareDocumentPosition(b.target);
    if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
    if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
    return 0;
  });

const updateActiveRailLink = () => {
  const marker = window.scrollY + window.innerHeight * 0.38;
  let activeLink = railTargets[0]?.link;

  railTargets.forEach(({ link, target }) => {
    if (target.getBoundingClientRect().top + window.scrollY <= marker) {
      activeLink = link;
    }
  });

  railLinks.forEach((link) => {
    const isActive = link === activeLink;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
};

let railUpdatePending = false;
window.addEventListener('scroll', () => {
  if (railUpdatePending) return;
  railUpdatePending = true;
  requestAnimationFrame(() => {
    updateActiveRailLink();
    railUpdatePending = false;
  });
}, { passive: true });
window.addEventListener('resize', updateActiveRailLink);
updateActiveRailLink();

const currentYear = document.querySelector('[data-current-year]');
if (currentYear) currentYear.textContent = new Date().getFullYear();
