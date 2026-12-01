
(() => {
  const topButton = document.getElementById('footer-back-top');
  topButton?.addEventListener('click', event => {
    if (event.detail === 0) document.querySelector('#header .mark')?.focus({ preventScroll: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
  });
})();
