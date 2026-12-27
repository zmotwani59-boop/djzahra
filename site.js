(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const s=[...document.querySelectorAll('.photo')];let q=0;
function f(){q=0;for(const e of s){const r=e.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const k=Math.max(-1,Math.min(1,r.top/innerHeight));const i=e.querySelector('img'),h=e.querySelector('h1,h2');
i.style.transform=`translateY(${k*-4}%) scale(${1+Math.abs(k)*.09})`;if(h)h.style.transform=`translateX(${Math.max(0,k)*60}px)`;}}
addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(f)},{passive:true});f();})();