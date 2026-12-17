import {useEffect,useMemo} from 'react';
import * as THREE from 'three';
import {SolidBox} from './SolidBox';
import {surface,Tube,Hanger} from './InternshipProps';

type Point=[number,number,number];
const smooth=(a:number,b:number,x:number)=>THREE.MathUtils.smoothstep(x,a,b);
function useFabric(){
 const map=useMemo(()=>{
  const size=64,data=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const thread=128+17*Math.sin(x*Math.PI/2)+12*Math.sin(y*Math.PI/2)+5*Math.sin((x+y)*Math.PI/2),i=(y*size+x)*4;
   data[i]=data[i+1]=data[i+2]=thread;data[i+3]=255;
  }
  const t=new THREE.DataTexture(data,size,size);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(12,18);t.needsUpdate=true;return t;
 },[]);
 useEffect(()=>()=>map.dispose(),[map]);return map;
}

// Both cloth panels share exactly the same sewn boundaries. Arm and neck
// openings remain open; the shoulder bridges form real, continuous straps.
const dressTop=(u:number,back=false)=>{
 const a=Math.abs(u*2-1),neck=a<.57?Math.sqrt(1-(a/.57)**2):0;
 return .410-(back?.038:.099)*neck-.019*Math.max(0,(a-.57)/.43);
};
function dressPoint(u:number,v:number,back=false):Point{
 const q=u*2-1,w=.145+.036*Math.sin(Math.PI*v)-.006*v,x=q*w;
 const y=THREE.MathUtils.lerp(.045,dressTop(u,back),v);
 const arm=.018*smooth(.19,.28,y)*q*q,round=.035*Math.sqrt(Math.max(0,1-q*q));
 const folds=.0016*Math.sin(q*15+y*8)*Math.sin(Math.PI*v)*Math.sin(Math.PI*u);
 return[x,y,(back?-1:1)*(round+arm+folds)];
}
function skirtPoint(u:number,v:number):Point{
 const a=u*Math.PI*2,fold=(.009*Math.sin(a*9+.35*v)+.004*Math.sin(a*5-1.5*v))*Math.pow(v,.85);
 const w=.145+.155*Math.pow(v,1.16),d=.035+.055*Math.pow(v,.95);
 return[(w+fold)*Math.cos(a)+.008*Math.sin(Math.PI*v)*v,.045-.60*v+.013*Math.sin(a*3+.4)*v*v+.004*Math.sin(a*7)*v,(d+fold*.8)*Math.sin(a)+.004*Math.sin(a*2)*Math.sin(Math.PI*v)];
}
function dressEdge(back:boolean,start=0,end=1){return Array.from({length:49},(_,i)=>dressPoint(start+(end-start)*i/48,1,back));}
export function InternshipDress(){
 const bump=useFabric(),parts=useMemo(()=>({
  front:surface((u,v)=>dressPoint(u,v),64,56),back:surface((u,v)=>dressPoint(u,v,true),64,56),skirt:surface(skirtPoint,128,48),
  shoulders:[-1,1].map(side=>surface((u,v)=>{
   const q=side*(.57+.43*u),front=dressPoint((q+1)/2,1),back=dressPoint((q+1)/2,1,true);
   return[front[0],THREE.MathUtils.lerp(front[1],back[1],v)+.003*Math.sin(Math.PI*v),THREE.MathUtils.lerp(front[2],back[2],v)];
  },24,12)),
  sides:[0,1].map(u=>surface((s,v)=>{
   const front=dressPoint(u,v*.47),back=dressPoint(u,v*.47,true);
   return[front[0],front[1],THREE.MathUtils.lerp(front[2],back[2],s)];
  },8,32))
 }),[]);
 useEffect(()=>()=>{parts.front.dispose();parts.back.dispose();parts.skirt.dispose();parts.shoulders.forEach(g=>g.dispose());parts.sides.forEach(g=>g.dispose());},[parts]);
 const geometries=[parts.front,parts.back,parts.skirt,...parts.shoulders,...parts.sides];
 return <group name="internship-dress" position={[-.37,.81,-.35]} rotation={[0,.08,-.018]}>
  <Hanger height={.64} width={.169}/>
  {geometries.map((g,i)=><mesh key={i} geometry={g} castShadow receiveShadow><meshPhysicalMaterial color={i===2?'#afc5b2':'#b8cbb9'} roughness={.92} sheen={.3} sheenRoughness={.88} sheenColor="#d8e5d3" bumpMap={bump} bumpScale={.00065} side={THREE.DoubleSide}/></mesh>)}
  {[false,true].map(back=><Tube key={String(back)} points={dressEdge(back)} radius={.0015} color="#94ad95"/>)}
  <Tube points={Array.from({length:97},(_,i)=>skirtPoint(i/96,.987))} closed radius={.0015} color="#9bb29d"/>
  <mesh position={[0,.046,0]} scale={[1,1,.25]} castShadow><cylinderGeometry args={[.148,.148,.015,64,1,true]}/><meshStandardMaterial color="#88816b" roughness={.9} side={THREE.DoubleSide}/></mesh>
  <SolidBox position={[.027,.046,.039]} args={[.025,.019,.005]} radius={.002}><meshStandardMaterial color="#b9a577" metalness={.55} roughness={.4}/></SolidBox>
 </group>;
}

const jerseyWidth=(y:number)=>.185+.006*(1-smooth(-.36,-.10,y))-.006*Math.exp(-(((y+.065)/.15)**2));
const jerseyTop=(u:number,back=false)=>{
 const x=(u*2-1)*.185,a=Math.abs(x),neck=a<.080?Math.sqrt(1-(a/.080)**2):0;
 return .319-(back?.018:.073)*neck-.029*Math.max(0,(a-.080)/.105);
};
function jerseyDepth(q:number,y:number){
 const arm=y>.11?.048*Math.sqrt(Math.max(0,1-((y-.20)/.09)**2)):.021*(1-smooth(.04,.11,y));
 return arm*Math.pow(Math.abs(q),4)+.038*Math.pow(Math.max(0,1-q*q),.7);
}
function jerseyPoint(u:number,v:number,back=false):Point{
 const q=u*2-1,top=jerseyTop(u,back),y=THREE.MathUtils.lerp(-.36,top,v)+.005*Math.sin(q*8+.3)*Math.sin(Math.PI*u)*(1-v)**3;
 const x=q*jerseyWidth(y),underarm=Math.exp(-(((y-.10)/.10)**2))*Math.pow(Math.abs(q),3);
 const wrinkle=(.003*Math.sin(q*15+y*15)+.006*underarm*Math.sin(q*19-y*24))*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
 return[x,y,(back?-1:1)*(jerseyDepth(q,y)+wrinkle)];
}
function sleevePoint(side:number,u:number,v:number):Point{
 const a=u*Math.PI*2,rootY=.20+.09*Math.sin(a),fold=1+.035*Math.sin(a*5+v*1.8)*v;
 return[side*(jerseyWidth(rootY)+.150*v),.20-.103*v+(.09-.025*v)*Math.sin(a)*fold,(.048-.006*v)*Math.cos(a)*fold];
}
function neckPoint(u:number):Point{
 const a=u*Math.PI*2,q=.080/.185*Math.cos(a),back=Math.sin(a)<0,p=jerseyPoint((q+1)/2,1,back);
 return p;
}
export function InternshipJersey(){
 const bump=useFabric(),parts=useMemo(()=>{
  const stripes=document.createElement('canvas');stripes.width=512;stripes.height=1024;const c=stripes.getContext('2d')!;
  c.fillStyle='#f2eee5';c.fillRect(0,0,512,1024);c.fillStyle='#55527e';[.25,.5,.75].forEach(u=>c.fillRect((u-.038)*512,0,.076*512,1024));
  const map=new THREE.CanvasTexture(stripes);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const pointAt=(x:number,y:number)=>{const u=(x/jerseyWidth(y)+1)/2,v=(y+.36)/(jerseyTop(u)+.36);return new THREE.Vector3(...jerseyPoint(u,v));};
  const badgePoint=pointAt(.112,.146),dx=pointAt(.113,.146).sub(badgePoint),dy=pointAt(.112,.147).sub(badgePoint),normal=new THREE.Vector3().crossVectors(dx,dy).normalize();
  badgePoint.addScaledVector(normal,.0015);const badgeRotation=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),normal);
  return{map,badgePoint,badgeRotation,front:surface((u,v)=>jerseyPoint(u,v),96,72),back:surface((u,v)=>jerseyPoint(u,v,true),96,72),
   sleeves:[-1,1].map(side=>surface((u,v)=>sleevePoint(side,u,v),64,24)),
   sides:[0,1].map(u=>surface((s,v)=>{
    // Side seam ends at the exact bottom of the elliptical sleeve opening.
    const y=THREE.MathUtils.lerp(-.36,.11,v),depth=jerseyDepth(u*2-1,y);
    return[(u*2-1)*jerseyWidth(y),y,THREE.MathUtils.lerp(depth,-depth,s)];
   },12,48)),
   shoulders:[-1,1].map(side=>surface((u,v)=>{
    const q=side*(.080/.185+(1-.080/.185)*u),p=jerseyPoint((q+1)/2,1),b=jerseyPoint((q+1)/2,1,true);
    return[p[0],THREE.MathUtils.lerp(p[1],b[1],v),THREE.MathUtils.lerp(p[2],b[2],v)];
   },24,16)),
   collar:surface((u,v)=>{const p=neckPoint(u);return[p[0]*(1+.14*v),p[1]-.014*v,p[2]*(1+.12*v)+.001];},96,8),
   cuffs:[-1,1].map(side=>surface((u,v)=>{const p=sleevePoint(side,u,.958+v*.042);p[2]+=.0009*Math.cos(u*Math.PI*2);return p;},64,6))};
 },[]);
 useEffect(()=>()=>{parts.map.dispose();parts.front.dispose();parts.back.dispose();[...parts.sleeves,...parts.sides,...parts.shoulders,parts.collar,...parts.cuffs].forEach(g=>g.dispose());},[parts]);
 return <group name="internship-jersey" position={[.37,.91,-.35]} rotation={[0,-.10,-.022]}>
  <Hanger height={.54} width={.206}/>
  {[parts.front,parts.back].map((g,i)=><mesh key={i} geometry={g} castShadow receiveShadow><meshPhysicalMaterial map={parts.map} roughness={.92} sheen={.23} sheenRoughness={.9} bumpMap={bump} bumpScale={.00055} side={THREE.DoubleSide}/></mesh>)}
  {[...parts.sleeves,...parts.sides,...parts.shoulders].map((g,i)=><mesh key={i} geometry={g} castShadow receiveShadow><meshPhysicalMaterial color="#f2eee5" roughness={.92} sheen={.23} sheenRoughness={.9} bumpMap={bump} bumpScale={.00055} side={THREE.DoubleSide}/></mesh>)}
  {[parts.collar,...parts.cuffs].map((g,i)=><mesh key={i} geometry={g} castShadow><meshStandardMaterial color="#55527e" roughness={.93} bumpMap={bump} bumpScale={.0006} side={THREE.DoubleSide}/></mesh>)}
  <Tube points={Array.from({length:65},(_,i)=>jerseyPoint(i/64,.012))} radius={.0014} color="#c2bfb4"/>
  <mesh position={parts.badgePoint} quaternion={parts.badgeRotation}><circleGeometry args={[.021,32]}/><meshStandardMaterial color="#c39e4d" roughness={.85}/></mesh>
 </group>;
}
