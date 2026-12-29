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
// Vessel centre lines traced on the 1000x780 artboard. Used to find the vessel under the pointer
// and to light the blood flow there. The Rive artwork itself is not redrawn.
const lines = [
 [[140,85],[152,115],[163,150],[180,188],[200,208],[230,220],[270,224],[320,220],[370,215],[410,218],[450,232]],
 [[318,88],[338,115],[362,155],[378,186],[392,192],[430,194],[460,200],[490,218],[510,238]],
 [[512,75],[540,100],[560,135],[568,170],[567,195],[558,218],[540,238]],
 [[708,88],[722,118],[735,150],[732,175],[718,198],[690,228],[660,258],[640,285],[636,310],[630,340]],
 [[875,75],[900,103],[918,135],[924,165],[910,195],[880,222],[840,252],[800,285],[755,312],[720,327],[680,332],[640,335],[620,345]]
].map(p => p.slice(0,-1).flatMap((a,i) => Array.from({length:14}, (_,n) => [0,1].map(k => a[k]+(p[i+1][k]-a[k])*n/14))));
const flow = document.createElement('canvas');
flow.width = 1000; flow.height = 780; flow.className = 'flow-layer'; flow.setAttribute('aria-hidden','true');
host.append(flow);
const ink = flow.getContext('2d');
let selectedBranch = -1, fade;
function clearFlow() { ink.clearRect(0,0,1000,780); }
function drawFlow(branch, at) {
  clearFlow();
  const p = lines[branch], rgb = branch < 3 ? '190,8,38' : '16,52,128', span = 34;
  ink.lineCap = 'butt';
  for (let i = Math.max(0, at-span); i < Math.min(p.length-1, at+span); i++) {
    const k = 1 - Math.abs(i-at)/span;
    ink.strokeStyle = 'rgba('+rgb+','+(0.8*k).toFixed(3)+')';
    ink.lineWidth = 3 + 6*k;
    ink.beginPath(); ink.moveTo(...p[i]); ink.lineTo(...p[i+1]); ink.stroke();
  }
  clearTimeout(fade); fade = setTimeout(clearFlow, 700);
}
function playInstrument(index, quiet) {
  if (paused || !animation?.viewModelInstance) return;
  const trigger = animation.viewModelInstance.trigger('play_' + instruments[index]);
  if (trigger) {
    trigger.trigger();
    host.dataset.flow = instruments[index];
    if (!quiet) popNotes(index);
  }
}
function popNotes(index) {
  const [x, y] = lines[index][0];
  ['\u266A','\u266B','\u266A'].forEach((glyph, i) => {
    const note = document.createElement('span');
    note.className = 'note-pop'; note.textContent = glyph; note.setAttribute('aria-hidden','true');
    note.style.left = (x/10 + (i-1)*3.5) + '%';
    note.style.top = Math.max(0, y/7.8 - 6) + '%';
    note.style.color = index < 3 ? '#8f0a26' : '#142f66';
    note.style.setProperty('--dx', (i-1)*14 + 'px');
    note.style.animationDelay = i*0.12 + 's';
    note.style.opacity = 0;
    host.append(note);
    setTimeout(() => note.remove(), 1500);
  });
}
function follow(event) {
  if (paused) return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * 1000 / rect.width;
  const y = (event.clientY - rect.top) * 780 / rect.height;
  let nearest = -1, at = 0, distance = 34 * 34;
  lines.forEach((points, index) => points.forEach(([px, py], i) => {
    const d = (x-px)*(x-px) + (y-py)*(y-py);
    if (d < distance) { nearest = index; at = i; distance = d; }
  }));
  if (nearest >= 0) drawFlow(nearest, at);
  if (nearest !== selectedBranch) {
    selectedBranch = nearest;
    if (nearest >= 0) playInstrument(nearest);
  }
}
host.addEventListener('pointermove', follow);
host.addEventListener('pointerdown', follow);
host.addEventListener('pointerleave', () => { selectedBranch = -1; delete host.dataset.flow; clearFlow(); });
canvas.tabIndex = 0;
canvas.addEventListener('keydown', event => {
  const index = Number(event.key) - 1;
  if (index >= 0 && index < instruments.length) {
    event.preventDefault();
    playInstrument(index);
  }
});

// Press kit only: the players take turns on their own, with the flow running down each vessel.
if (document.body.classList.contains('kit')) {
  let turn = 0;
  setInterval(() => {
    const box = host.getBoundingClientRect();
    if (paused || preference.matches || document.hidden || host.dataset.flow || host.matches(':hover') || box.bottom < 0 || box.top > innerHeight || !animation?.viewModelInstance) return;
    const index = turn++ % instruments.length, start = performance.now();
    playInstrument(index, true);
    delete host.dataset.flow;
    const travel = now => {
      if (paused || selectedBranch >= 0) return;
      const t = Math.min(1, (now - start) / 1300);
      drawFlow(index, Math.round(t * (lines[index].length - 1)));
      if (t < 1) requestAnimationFrame(travel);
    };
    requestAnimationFrame(travel);
  }, 1700);
}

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