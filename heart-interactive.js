(() => {
'use strict';
const host=document.getElementById('interactive-heart');if(!host)return;
const canvas=document.getElementById('heart-interaction'),ctx=canvas.getContext('2d'),W=1000,H=780;
const base=document.createElement('canvas');base.width=W;base.height=H;
const bx=base.getContext('2d',{willReadFrequently:true}),image=new Image();
const names=['Drummer','Guitarist','Keyboard player','Singer','Cellist'];
const anchors=[152,338,544,724,908],regions=[[40,222],[222,412],[412,600],[600,795],[795,975]];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let nativeReady=false,nativeLoaded=false,nativeCanvas=null,nativeRuntime=null,nativeLast=0;
const probe=document.createElement('canvas');probe.width=W;probe.height=H;const px=probe.getContext('2d',{willReadFrequently:true});
let loaded=false,paused=reduced,active=-1,previous=-1,clock=0,last=0,pointer={x:500,y:450,inside:false},target=2,guide=.5;
const levels=[0,0,0,0,0],bursts=[];
const status=document.getElementById('art-status'),toggle=document.getElementById('motion-toggle');
function setActive(i){if(active!==i){active=i;if(i>=0){status.textContent=names[i];}else status.textContent='';}target=i>=0?i:target;}
function position(e){let r=canvas.getBoundingClientRect();pointer={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H,inside:true};target=anchors.reduce((best,v,i)=>Math.abs(v-pointer.x)<Math.abs(anchors[best]-pointer.x)?i:best,0);guide=Math.max(0,Math.min(1,(pointer.y-110)/400));setActive(pointer.y<125?target:-1);}
host.addEventListener('pointermove',position);host.addEventListener('pointerleave',()=>{pointer.inside=false;setActive(-1)});
canvas.addEventListener('pointerdown',e=>{position(e);canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointerup',e=>{if(e.pointerType==='touch')setTimeout(()=>setActive(-1),1000)});
host.querySelectorAll('[data-musician]').forEach(b=>{let i=Number(b.dataset.musician);b.addEventListener('pointerenter',()=>setActive(i));b.addEventListener('pointermove',e=>{position(e);setActive(i)});b.addEventListener('pointerdown',e=>{position(e);setActive(i)});b.addEventListener('click',()=>setActive(i));b.addEventListener('focus',()=>setActive(i));b.addEventListener('blur',()=>setActive(-1));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setActive(i);}})});
function updateToggle(){host.classList.toggle('motion-paused',paused);if(nativeRuntime&&nativeLoaded){if(paused)nativeRuntime.pause();else nativeRuntime.play('Main');}toggle.textContent=paused?'Resume motion':'Pause motion';toggle.setAttribute('aria-pressed',String(paused));}
toggle.onclick=()=>{paused=!paused;updateToggle()};updateToggle();
document.getElementById('reset-flow').onclick=()=>{pointer.inside=false;target=2;guide=.5;bursts.length=0;setActive(-1)};
const ends=[[480,365],[507,354],[537,355],[585,397],[607,407]];
const mids=[[[190,260],[425,220]],[[365,250],[464,240]],[[585,230],[570,275]],[[835,245],[600,275]],[[1000,280],[730,330]]];
function point(i,t){let a=[anchors[i],112],b=mids[i][0],c=mids[i][1],d=ends[i],u=1-t;return [u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]];}
let pixels,originalTop=null,pumpFallback=null;
function snap(x,y){if(!pixels)return [x,y];let best=Infinity,out=[x,y];for(let dy=-18;dy<=18;dy+=2)for(let dx=-18;dx<=18;dx+=2){let xx=Math.round(x+dx),yy=Math.round(y+dy);if(xx<0||xx>=W||yy<118||yy>=430)continue;let p=(yy*W+xx)*4,l=pixels[p]+pixels[p+1]+pixels[p+2],score=dx*dx+dy*dy;if(l<610&&score<best){best=score;out=[xx,yy]}}return best===Infinity?null:out}
function prepare(source){bx.clearRect(0,0,W,H);bx.drawImage(source,0,0,W,H);let im=bx.getImageData(0,0,W,H),p=im.data;const sample=(x,y)=>{let i=(y*W+x)*4;return [p[i],p[i+1],p[i+2]]};let corners=[sample(3,3),sample(996,3),sample(3,776),sample(996,776)];
for(let y=0;y<H;y++)for(let x=0;x<W;x++){let i=(y*W+x)*4,u=x/(W-1),v=y/(H-1),out=[];for(let c=0;c<3;c++){let bg=(corners[0][c]*(1-u)+corners[1][c]*u)*(1-v)+(corners[2][c]*(1-u)+corners[3][c]*u)*v;out[c]=Math.min(255,p[i+c]/Math.max(bg,1)*255)}let l=.213*out[0]+.715*out[1]+.072*out[2],ink=Math.max(0,(248-l)/248);p[i]=255-235*ink;p[i+1]=255-210*ink;p[i+2]=255-175*ink;p[i+3]=255;}
bx.putImageData(im,0,0);if(source===nativeCanvas&&originalTop)bx.putImageData(originalTop,0,0);bx.fillStyle='#fff';bx.fillRect(0,690,W,90);
pixels=bx.getImageData(0,0,W,H).data;loaded=true;host.classList.add('ready');}
image.onload=()=>{prepare(image);originalTop=bx.getImageData(0,0,W,200);pumpFallback=document.createElement('canvas');pumpFallback.width=W;pumpFallback.height=H;pumpFallback.className='heart-pump';pumpFallback.setAttribute('aria-hidden','true');pumpFallback.getContext('2d').drawImage(base,0,0);host.prepend(pumpFallback);};
image.src='assets/heart-still.png';
function glyph(i,x,y,size,alpha){ctx.save();ctx.translate(x,y);ctx.strokeStyle='rgba(66,123,183,'+alpha+')';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=1.8;
if(i===0){ctx.beginPath();ctx.arc(0,0,size,0,Math.PI*2);ctx.stroke();}
if(i===1){ctx.beginPath();ctx.moveTo(-size,0);ctx.quadraticCurveTo(0,-size,size,0);ctx.stroke();ctx.beginPath();ctx.moveTo(-size,size*.55);ctx.quadraticCurveTo(0,-size*.45,size,size*.55);ctx.stroke();}
if(i===2){for(let k=0;k<3;k++){let h=size*(.5+.3*Math.sin(clock*4+k));ctx.fillRect((k-1)*size*.7,-h/2,2,h);}}
if(i===3){ctx.beginPath();ctx.arc(0,0,size,-.7,.7);ctx.stroke();ctx.beginPath();ctx.arc(0,0,size*1.5,-.7,.7);ctx.stroke();}
if(i===4){ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(0,size);ctx.stroke();ctx.beginPath();ctx.ellipse(-3,size,3,2,-.4,0,Math.PI*2);ctx.fill();}ctx.restore();}
function draw(ms){requestAnimationFrame(draw);let dt=Math.min(.045,(ms-last)/1000||0);last=ms;if(!paused)clock+=dt;if(!loaded)return;
if(nativeLoaded&&!paused&&ms-nativeLast>90){nativeLast=ms;try{px.clearRect(0,0,W,H);px.drawImage(nativeCanvas,0,0,W,H);let corner=px.getImageData(4,4,1,1).data,center=px.getImageData(500,500,1,1).data;if((corner[0]+corner[1]+corner[2]>500||corner[3]===0)&&center[3]>100&&center[0]+center[1]+center[2]<650){nativeReady=true;nativeCanvas.style.opacity='1';if(pumpFallback)pumpFallback.style.visibility='hidden';host.dataset.heartbeat='live';}}catch(e){host.dataset.heartbeat='fallback';}}
const ratio=Math.min(2,devicePixelRatio||1);const desiredW=Math.round(canvas.clientWidth*ratio),desiredH=Math.round(canvas.clientHeight*ratio);if(canvas.width!==desiredW||canvas.height!==desiredH){canvas.width=desiredW;canvas.height=desiredH;}ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.clearRect(0,0,W,H);ctx.drawImage(base,0,0);if(nativeReady||pumpFallback)ctx.clearRect(0,200,W,490);
ctx.fillStyle='#fff';ctx.fillRect(0,0,W,116);
regions.forEach(([a,b],i)=>{levels[i]+=(Number(active===i)-levels[i])*Math.min(1,dt*4);let n=levels[i],t=clock,f=[2.2,1.5,1.8,1.2,1.0][i],rot=paused?0:Math.sin(t*f+i)*[.008,.01,.006,.012,.008][i]*n;
ctx.save();ctx.translate(anchors[i],116);ctx.rotate(rot);let sy=paused?1:1+n*.004*Math.sin(t*f*2);ctx.scale(1,sy);ctx.drawImage(base,a,18,b-a,98,a-anchors[i],-98,b-a,98);ctx.restore();

});
if(pointer.inside){for(let i=0;i<5;i++){if(i!==target)continue;for(let j=0;j<3;j++){let t=(guide+(paused?0:clock*.08)+j/3)%1,xy=snap(...point(i,t));if(!xy)continue;ctx.beginPath();ctx.arc(xy[0],xy[1],2.2,0,Math.PI*2);ctx.fillStyle='rgba(68,135,202,'+(.25+.15*(1-j/3))+')';ctx.shadowColor='#8dc6f4';ctx.shadowBlur=2;ctx.fill();ctx.shadowBlur=0;}}}

}
requestAnimationFrame(draw);
// Use the original Rive export for its native heartbeat. Pointer events stay on the interaction layer.
if(!reduced){const loader=document.createElement('script');loader.src='https://unpkg.com/@rive-app/canvas@2';loader.onload=()=>{fetch('assets/heart.riv.b64.txt').then(r=>{if(!r.ok)throw Error('Rive unavailable');return r.text()}).then(text=>{const binary=atob(text.trim()),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));nativeCanvas=document.createElement('canvas');nativeCanvas.width=W;nativeCanvas.height=H;nativeCanvas.setAttribute('aria-hidden','true');nativeCanvas.id='heart-native';nativeCanvas.className='heart-pump';nativeCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;opacity:0;clip-path:inset(25.641% 0 11.538% 0);filter:url(#native-navy)';host.prepend(nativeCanvas);nativeRuntime=new rive.Rive({buffer:bytes.buffer,canvas:nativeCanvas,autoplay:true,autoBind:true,stateMachine:'Main',layout:new rive.Layout({fit:rive.Fit.Contain,alignment:rive.Alignment.Center}),onLoad:()=>{nativeRuntime.resizeDrawingSurfaceToCanvas(2);nativeLoaded=true;host.dataset.riveAnimations=JSON.stringify(nativeRuntime.animationNames);host.dataset.riveStates=JSON.stringify(nativeRuntime.stateMachineNames);window.addEventListener('resize',()=>nativeRuntime.resizeDrawingSurfaceToCanvas(2));}});}).catch(()=>{});};document.head.append(loader);}
})();