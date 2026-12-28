(() => {
'use strict';
const host = document.getElementById('interactive-heart');
if (!host) return;
const canvas = document.getElementById('heart-interaction');
const toggle = document.getElementById('motion-toggle');
const status = document.getElementById('art-status');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let animation, paused = preference.matches;
const layout = () => new rive.Layout({fit: rive.Fit.Contain, alignment: rive.Alignment.Center});
function updateButton() {
  toggle.textContent = paused ? 'Resume motion' : 'Pause motion';
  toggle.setAttribute('aria-pressed', String(paused));
}
updateButton();
toggle.disabled = true;
toggle.addEventListener('click', () => {
  if (!animation) return;
  paused = !paused;
  if (paused) animation.pause(); else animation.play('Main');
  updateButton();
});
function fail() {
  host.dataset.animation = 'unavailable';
  status.textContent = 'Animation could not load.';
}
const loader = document.createElement('script');
loader.src = 'https://unpkg.com/@rive-app/canvas@2';
loader.onerror = fail;
loader.onload = async () => {
  try {
    const response = await fetch('assets/heart-native-transparent.riv.b64.txt?v=1');
    if (!response.ok) throw new Error('Rive asset unavailable');
    const encoded = (await response.text()).trim();
    const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
    animation = new rive.Rive({
      buffer: bytes.buffer,
      canvas,
      stateMachines: 'Main',
      autoplay: true,
      autoBind: true,
      automaticallyHandleEvents: false,
      layout: layout(),
      onLoad: () => {
        animation.resizeDrawingSurfaceToCanvas();
        host.classList.add('ready');
        host.dataset.animation = 'native-rive';
        toggle.disabled = false;
        if (paused) requestAnimationFrame(() => animation.pause());
        new ResizeObserver(() => animation.resizeDrawingSurfaceToCanvas()).observe(host);
      },
      onLoadError: fail
    });
  } catch (error) { fail(); }
};
document.head.append(loader);
window.addEventListener('pagehide', () => animation?.cleanup(), {once: true});
})();