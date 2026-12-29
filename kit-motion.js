(() => {
'use strict';
if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
document.documentElement.classList.add('js-move');
const seen = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), {threshold: 0.2});
document.querySelectorAll('.move').forEach(el => seen.observe(el));
const photos = [...document.querySelectorAll('.drift')];
const drift = () => photos.forEach(img => {
  const box = img.parentElement.getBoundingClientRect();
  const p = Math.max(-1, Math.min(1, (box.top + box.height/2 - innerHeight/2) / innerHeight));
  img.style.setProperty('--zoom', (1 + 0.06 * (1 - p)).toFixed(3));
});
addEventListener('scroll', () => requestAnimationFrame(drift), {passive: true});
drift();
})();
