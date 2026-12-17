import * as THREE from 'three';
import {useMemo} from 'react';
import {useTexture} from '@react-three/drei';
import bakedAssets from './steel-assets.json';

type PaintedSteel={map:THREE.Texture;orm:THREE.Texture;bump:THREE.Texture};
const baked=bakedAssets as Record<string,string[]>;
// Fetch during module loading; each pair matches the hook's exact cache key.
for(const urls of Object.values(baked))useTexture.preload(urls);
export function usePaintedSteel(color:string,seed:number,wear=.20):PaintedSteel{
 const urls=baked[color+':'+seed+':'+wear];
 const textures=useTexture(urls??[]) as THREE.Texture[];
 return useMemo(()=>{
  if(!urls)return paintedSteel(color,seed,wear);
  const [map,orm]=textures;map.colorSpace=THREE.SRGBColorSpace;orm.colorSpace=THREE.NoColorSpace;map.anisotropy=orm.anisotropy=4;
  return {map,orm,bump:getMicroBump()};
 },[urls,textures[0],textures[1],color,seed,wear]);
}
const cache=new Map<string,PaintedSteel>();
function hash(x:number,y:number,seed:number){let h=Math.imul(x+seed*97,374761393)^Math.imul(y+seed*17,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;}
function noise(x:number,y:number,seed:number){const ix=Math.floor(x),iy=Math.floor(y);let u=x-ix,v=y-iy;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hash(ix,iy,seed),b=hash(ix+1,iy,seed),c=hash(ix,iy+1,seed),d=hash(ix+1,iy+1,seed);return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;}
function texture(canvas:HTMLCanvasElement,srgb=false){const t=new THREE.CanvasTexture(canvas);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
let microBump:THREE.CanvasTexture|undefined;
function getMicroBump(){
 if(microBump)return microBump;
 const c=document.createElement('canvas');c.width=128;c.height=128;const ctx=c.getContext('2d')!,image=ctx.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4,v=118+hash(x,y,78)*25;image.data[i]=image.data[i+1]=image.data[i+2]=v;image.data[i+3]=255;}
 ctx.putImageData(image,0,0);microBump=texture(c);microBump.wrapS=microBump.wrapT=THREE.RepeatWrapping;microBump.repeat.set(7,15);return microBump;
}
export function paintedSteel(color:string,seed:number,wear=.20):PaintedSteel {
 const key=color+':'+seed+':'+wear;if(cache.has(key))return cache.get(key)!;
 const width=512,height=1024,c=document.createElement('canvas'),orm=document.createElement('canvas');c.width=orm.width=width;c.height=orm.height=height;
 const ctx=c.getContext('2d')!,octx=orm.getContext('2d')!,image=ctx.createImageData(width,height),packed=octx.createImageData(width,height);
 const hex=color.replace('#','');const rgb=[parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4,6),16)];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=(y*width+x)*4,broad=noise(x/120,y/170,seed),mid=noise(x/19,y/24,seed+7),grain=hash(x,y,seed+47);
  const variation=.99+(broad-.5)*.028+(mid-.5)*.009+(grain-.5)*.009;
  let red=rgb[0]*variation,green=rgb[1]*variation,blue=rgb[2]*variation,rough=113+(broad-.5)*30+(mid-.5)*12,metal=0;
  const side=Math.min(x,width-1-x),bottom=height-1-y,top=y;
  const edgeWidth=(.4+noise(x/11,y/15,seed+32)*3.5)*wear*2;
  const bottomWidth=(1.3+noise(x/18,0,seed+11)*12+Math.exp(-side/24)*6)*wear*2;
  const wearDetail=noise(x/3.2,y/3.2,seed+8);
  const worn=(side<edgeWidth&&wearDetail>.48&&noise(x/32,y/65,seed+54)>.46)||(bottom<bottomWidth&&noise(x/3,y/3,seed+29)>.43&&noise(x/15,0,seed+67)>.36)||(top<1.8*wear&&wearDetail>.64&&noise(x/25,0,seed+72)>.58);
  if(worn){const oxide=hash(Math.floor(x/3),Math.floor(y/3),seed+4);const undercoat=oxide>.90,fresh=oxide>.74&&oxide<.82;const tone=undercoat?[163,161,150]:oxide<.025?[133,112,91]:[126,125,117];red=tone[0]+grain*8;green=tone[1]+grain*8;blue=tone[2]+grain*7;rough=undercoat?207:fresh?164:194+grain*23;metal=fresh?230:0;}
  image.data[i]=red;image.data[i+1]=green;image.data[i+2]=blue;image.data[i+3]=255;
  packed.data[i]=255;packed.data[i+1]=rough;packed.data[i+2]=metal;packed.data[i+3]=255;
 }
 ctx.putImageData(image,0,0);octx.putImageData(packed,0,0);
 // Sparse, grouped scuffs. Paint stays mostly intact; wear is concentrated at edges.
 for(let g=0;g<Math.ceil(wear*16);g++){
  const cx=hash(g,1,seed+101)*width,cy=hash(g,2,seed+102)*height;
  const count=2+Math.floor(hash(g,3,seed)*4);
  for(let j=0;j<count;j++){
   const x=cx+hash(g,j,seed+14)*16,y=cy+hash(j,g,seed+18)*22,dx=(hash(g,j,seed+16)-.5)*34,dy=(hash(j,g,seed+23)-.5)*28;
   ctx.strokeStyle=j%3?'rgba(64,56,48,.19)':'rgba(231,225,209,.39)';ctx.lineWidth=.5+hash(g,j,seed+10)*.8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke();
   octx.strokeStyle='rgb(255,184,0)';octx.lineWidth=1.1;octx.beginPath();octx.moveTo(x,y);octx.lineTo(x+dx,y+dy);octx.stroke();
  }
 }
 // ORM blue: intact paint/primer/oxide = 0; only exposed fresh steel is metallic.
 const result={map:texture(c,true),orm:texture(orm),bump:getMicroBump()};cache.set(key,result);return result;
}
export function makeDoorPanel(width:number,height:number,thickness:number) {
 const shape=new THREE.Shape(),r=.012,w=width/2,h=height/2;
 shape.moveTo(-w+r,-h);shape.lineTo(w-r,-h);shape.quadraticCurveTo(w,-h,w,-h+r);shape.lineTo(w,h-r);shape.quadraticCurveTo(w,h,w-r,h);shape.lineTo(-w+r,h);shape.quadraticCurveTo(-w,h,-w,h-r);shape.lineTo(-w,-h+r);shape.quadraticCurveTo(-w,-h,-w+r,-h);
 for(const y of [.70,.56,.42]){const hole=new THREE.Path(),hw=.468,hh=.021;hole.moveTo(-hw,y-hh);hole.lineTo(-hw,y+hh);hole.lineTo(hw,y+hh);hole.lineTo(hw,y-hh);hole.closePath();shape.holes.push(hole);}
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:thickness,steps:1,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2,curveSegments:5});geometry.translate(0,0,-thickness/2);
 const positions=geometry.getAttribute('position'),uv=geometry.getAttribute('uv');
 for(let i=0;i<uv.count;i++)uv.setXY(i,(positions.getX(i)+w)/width,(positions.getY(i)+h)/height);
 // The return edge is only a few millimetres wide. Sampling an entire face's
 // weathering down that edge produces coloured stripes, rather than sheet metal.
 for(const group of geometry.groups)if(group.materialIndex===1){
  for(let i=group.start;i<group.start+group.count;i++)uv.setXY(i,.5,.5);
 }
 uv.needsUpdate=true;geometry.computeVertexNormals();return geometry;
}
