// A finite, soft-edged aperture modulates incident light in world space.
// The panes stay still; only the separate foliage layers sway.
function canvas(size:number){const c=document.createElement('canvas');c.width=c.height=size;return c;}
function random(seed:number){let n=seed;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function foliage(size:number,seed:number,mirror=false){
 const c=canvas(size),x=c.getContext('2d',{willReadFrequently:true})!,r=random(seed);x.scale(size/1024,size/1024);if(mirror){x.translate(1024,1024);x.rotate(Math.PI);}
 x.filter=`blur(${10*size/1024}px)`;x.strokeStyle='rgba(0,0,0,.40)';x.lineCap='round';
 x.lineWidth=15;x.beginPath();x.moveTo(1120,-65);x.bezierCurveTo(930,90,870,305,715,448);x.stroke();
 const branches=[[1000,75,730,170],[940,170,1060,370],[865,300,600,370],[770,390,825,585]];
 for(const [a,b,c,d] of branches){x.lineWidth=6;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+c)/2+25,(b+d)/2-35,c,d);x.stroke();}
 const clusters=[[805,140],[1015,325],[655,350],[815,505]];
 for(const [cx,cy] of clusters)for(let i=0;i<15;i++){
  const a=r()*Math.PI*2,dist=Math.sqrt(r())*90,px=cx+Math.cos(a)*dist,py=cy+Math.sin(a)*dist;
  x.save();x.translate(px,py);x.rotate(r()*Math.PI);x.fillStyle=`rgba(0,0,0,${.20+r()*.24})`;x.beginPath();x.ellipse(0,0,13+r()*12,23+r()*17,0,0,Math.PI*2);x.fill();x.restore();
 }
 return c;
}
export function createWindowMask(size=1024){
 const aperture=canvas(size),a=aperture.getContext('2d',{willReadFrequently:true})!;a.fillStyle='black';a.fillRect(0,0,size,size);a.scale(size/1024,size/1024);
 a.filter=`blur(${24*size/1024}px)`;a.fillStyle='white';a.fillRect(155,100,714,824);
 a.filter=`blur(${13*size/1024}px)`;a.fillStyle='black';a.fillRect(499,100,26,824);a.fillRect(155,500,714,27);
 const crown=foliage(size,704),edge=foliage(size,193,true),output=canvas(size),x=output.getContext('2d',{willReadFrequently:true})!;
 const draw=(seconds:number)=>{
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='copy';x.drawImage(aperture,0,0);x.globalCompositeOperation='multiply';
  x.save();x.translate(size*.5,size*.08);x.rotate(Math.sin(seconds*.16)*.006);x.translate(-size*.5+Math.sin(seconds*.21)*size*.010,-size*.08+Math.sin(seconds*.13)*size*.004);x.drawImage(crown,0,0);x.restore();
  x.save();x.globalAlpha=.42;x.translate(Math.sin(seconds*.18+.7)*size*.008,Math.sin(seconds*.14)*size*.005);x.drawImage(edge,0,0);x.restore();
  x.globalCompositeOperation='source-over';x.globalAlpha=1;
 };
 draw(0);return {canvas:output,draw};
}
