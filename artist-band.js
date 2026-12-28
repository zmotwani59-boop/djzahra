(() => {
const source=document.getElementById('rive-canvas'),slot=document.getElementById('rive-slot'),hero=document.getElementById('heart');
const compact=!!document.querySelector('.shared-band');
const W=1000,H=780,hc=hero.getContext('2d',{willReadFrequently:true});let last=0;const G=new Uint8Array(256);for(let q=0;q<256;q++)G[q]=Math.round(255*Math.pow(q/255,1.35));const cl=v=>v<0?0:v>255?255:v|0;const tc=document.createElement('canvas');tc.width=W;tc.height=H;const tx=tc.getContext('2d',{willReadFrequently:true});
function draw(t){requestAnimationFrame(draw);if(t-last<40||!slot.classList.contains('rive-live')||!source.width)return;last=t;
hc.drawImage(source,0,0,W,H);const im=hc.getImageData(0,0,W,H),p=im.data;
let n=0,m=0;for(let y=480;y<=680;y+=20)for(let x=440;x<=560;x+=20){const i=(y*W+x)*4;m++;if(p[i+3]>200&&p[i]+p[i+1]+p[i+2]<660)n++;}if(n<m*.6){hc.clearRect(0,0,W,H);return;}let light=0;for(let y=0;y<40;y+=10)for(let x=0;x<W;x+=50){const i=(y*W+x)*4;if(p[i]+p[i+1]+p[i+2]>480||p[i+3]===0)light++;}
if(light<35){hc.clearRect(0,0,W,H);return;}
const at=(x,y)=>{const i=(y*W+x)*4,a=p[i+3]/255;return [0,1,2].map(c=>p[i+c]*a+255*(1-a));};
const tl=at(4,4),tr=at(W-5,4),bl=at(4,H-5),br=at(W-5,H-5);
for(let y=0;y<H;y++){const v=y/(H-1);for(let x=0;x<W;x++){const u=x/(W-1),i=(y*W+x)*4,a=p[i+3]/255;
for(let c=0;c<3;c++){const bg=(tl[c]*(1-u)+tr[c]*u)*(1-v)+(bl[c]*(1-u)+br[c]*u)*v;let k=(p[i+c]*a+255*(1-a))/bg;
p[i+c]=k>=(y<200?.905:.922)?255:k>.87?255*(.87+(k-.87)*(.13/.052)):255*k;}p[i+3]=255;const r=p[i],g=p[i+1],b=p[i+2];if(r+g+b<765){const L=.213*r+.715*g+.072*b;p[i]=G[cl(L+(r-L)*1.35)];p[i+1]=G[cl(L+(g-L)*1.35)];p[i+2]=G[cl(L+(b-L)*1.35)];}}}
for(let i=0;i<p.length;i+=4){const l=.213*p[i]+.715*p[i+1]+.072*p[i+2];if(l<249){const a=1-l/255;p[i]=255-235*a;p[i+1]=255-212*a;p[i+2]=255-176*a;}}hc.putImageData(im,0,0);
const lines=[[152,170,164,160,156,154,148],[338,367,358,352,346,341,330],[544,566,561,558,552,546,538],[724,734,735,732,729,724,718],[908,924,922,919,914,910,900]],ys=[116,165,150,140,130,120,105];
const boxes=[[100,160],[272,353],[466,534],[650,720],[822,916]];
const k=innerWidth<800?1.42:1.25,once=0;if(!tx)return;tx.clearRect(0,0,W,H);tx.drawImage(hero,0,0);
const CUT=116,cols=[[40,222,152],[222,412,338],[412,600,544],[600,795,724],[795,975,908]];
const ink=(x,y)=>{const d=tx.getImageData(Math.round(x)-7,y,15,1).data;let m=766,c=[198,90,110];for(let q=0;q<d.length;q+=4){const t=d[q]+d[q+1]+d[q+2];if(t<m){m=t;c=[d[q],d[q+1],d[q+2]];}}return `rgb(${c})`;};
hc.fillStyle='#fff';hc.fillRect(0,0,W,CUT);hc.globalCompositeOperation='multiply';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
cols.forEach(([a,b,v],i)=>{
 const time=t/1000,phase=time*[3.8,1.8,2.7,1.35,1.1][i]+i;
 const amp=reduced?0:[.065,.045,.035,.075,.045][i]*(compact?.4:1);
 let angle=Math.sin(phase)*amp;
 if(i===0)angle+=Math.sin(phase*2)*amp*.35;
 const lift=reduced?0:(i===2?Math.sin(phase)*2:0);
 hc.save();hc.translate(v,CUT);hc.rotate(angle);hc.translate(0,lift);
 hc.drawImage(tc,a,28,b-a,CUT-28,(a-v)*k,-(CUT-28)*k,(b-a)*k,(CUT-28)*k);
 hc.restore();
});
hc.globalCompositeOperation='source-over';
const R=[[96,180],[268,372],[460,578],[640,744],[816,938]];
for(let n=0;n<5;n++){const l=lines[n],v=cols[n][2],pts=[[v,CUT],[l[5],121],[l[4],130],[l[3],140],[l[2],150],[(l[2]+l[1])/2,158]];
const g=hc.createLinearGradient(0,CUT,0,158);g.addColorStop(0,ink(v,113));g.addColorStop(1,ink(pts[5][0],158));
hc.fillStyle='#fff';hc.fillRect(R[n][0],CUT,R[n][1]-R[n][0],41);
hc.beginPath();hc.moveTo(v,CUT-1);for(let q=1;q<5;q++)hc.quadraticCurveTo(pts[q][0],pts[q][1],(pts[q][0]+pts[q+1][0])/2,(pts[q][1]+pts[q+1][1])/2);hc.lineTo(pts[5][0],158);
hc.strokeStyle=g;hc.lineWidth=4.6;hc.lineCap='butt';hc.stroke();}
if(compact)hc.clearRect(0,CUT,W,H-CUT);
document.body.classList.add('drawn');}
requestAnimationFrame(draw);})();