// Condensation on the juice glasses: random droplets drawn as a height field, saved as a normal map.
import sharp from 'sharp';
const n=512,h=new Float64Array(n*n);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(let i=0;i<620;i++){
 const r=1.2+rnd()**5*7.5,x=rnd()*n,y=rnd()*n*.8+n*.02;
 for(let py=Math.max(0,y-r*1.2|0);py<Math.min(n,y+r*1.2+1);py++)for(let px=Math.max(0,x-r|0);px<Math.min(n,x+r+1);px++){
  const dx=px+.5-x,dy=py+.5-y,e=Math.hypot(dx/(r*.82),dy/(r*1.12)),d=Math.min(1,Math.hypot(dx,dy)/r);
  const cover=Math.min(1,Math.max(0,(1-e)*r+.5));if(!cover)continue;
  const [c,a]=d<.7?[1-.255*(d/.7),1-.1*(d/.7)]:[.745*(1-(d-.7)/.3),.9*(1-(d-.7)/.3)];
  const k=py*n+px;h[k]=h[k]*(1-a*cover)+c*a*cover;
 }
}
const at=(x,y)=>h[((y+n)%n)*n+(x+n)%n],out=Buffer.alloc(n*n*3);
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const dx=(at(x-1,y)-at(x+1,y))*1.6,dy=(at(x,y+1)-at(x,y-1))*1.6,l=Math.hypot(dx,dy,1),k=(y*n+x)*3;
 out[k]=(dx/l*.5+.5)*255;out[k+1]=(dy/l*.5+.5)*255;out[k+2]=(1/l*.5+.5)*255;
}
const i=await sharp(out,{raw:{width:n,height:n,channels:3}}).webp({lossless:true,effort:6}).toFile('public/img/droplets.webp');
console.log('droplets',(i.size/1024|0)+'k');
