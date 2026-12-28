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

const instruments = ['drummer', 'guitarist', 'violinist', 'horn', 'cellist'];
// Hit testing only: all drawing and instrument motion remain inside Rive.
const branches = [
  [[132,84],[165,248],[230,215],[459,249]],
  [[312,84],[380,243],[375,165],[486,242]],
  [[498,84],[590,155],[580,202],[540,240]],
  [[685,84],[810,220],[637,195],[626,330]],
  [[871,84],[1020,275],[800,290],[626,345]]
].map(points => Array.from({length: 61}, (_, n) => {
  const t = n / 60, u = 1 - t;
  return [0,1].map(axis => u*u*u*points[0][axis] +
    3*u*u*t*points[1][axis] + 3*u*t*t*points[2][axis] + t*t*t*points[3][axis]);
}));
let selectedBranch = -1;
function playInstrument(index) {
  if (paused || !animation?.viewModelInstance) return;
  const trigger = animation.viewModelInstance.trigger('play_' + instruments[index]);
  if (trigger) {
    trigger.trigger();
    host.dataset.flow = instruments[index];
  }
}
host.addEventListener('pointermove', event => {
  if (paused) return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * 1000 / rect.width;
  const y = (event.clientY - rect.top) * 780 / rect.height;
  // Native listeners handle hovering directly over the drawings.
  if (y < 135 || y > 350) { selectedBranch = -1; return; }
  let nearest = -1, distance = 24 * 24;
  branches.forEach((points, index) => points.forEach(([px, py]) => {
    const d = (x-px)*(x-px) + (y-py)*(y-py);
    if (d < distance) { nearest = index; distance = d; }
  }));
  if (nearest !== selectedBranch) {
    selectedBranch = nearest;
    if (nearest >= 0) playInstrument(nearest);
  }
});
host.addEventListener('pointerleave', () => { selectedBranch = -1; delete host.dataset.flow; });
canvas.tabIndex = 0;
canvas.addEventListener('keydown', event => {
  const index = Number(event.key) - 1;
  if (index >= 0 && index < instruments.length) {
    event.preventDefault();
    playInstrument(index);
  }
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

})();