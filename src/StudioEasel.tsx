import{Suspense,useMemo}from'react';import * as THREE from'three';import{Html}from'@react-three/drei';import{useEasel}from'./EaselState';import{EaselArtwork}from'./EaselArtwork';import{SolidBox}from'./SolidBox';import{CAFE}from'./scene-layout';import type{Lang}from'./data';
function Timber({from,to,width=.085,depth=.11}:{from:[number,number,number];to:[number,number,number];width?:number;depth?:number}){
 const{position,rotation,length}=useMemo(()=>{const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),direction=b.clone().sub(a);return{position:a.add(b).multiplyScalar(.5),length:direction.length(),rotation:new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize())};},[from,to]);
 return <SolidBox position={position} quaternion={rotation} args={[width,length,depth]} radius={.008} castShadow receiveShadow><meshStandardMaterial color="#ad845e" roughness={.66}/></SolidBox>;
}
export function StudioEasel({lang,active,interactive,onFocus,reducedMotion}:{lang:Lang;active:boolean;interactive:boolean;onFocus:()=>void;reducedMotion:boolean}){
 const e=useEasel(),work=e.items[e.index];
 return <group name="studio-easel" position={CAFE.easel} rotation={[0,Math.PI*5/12,0]} onClick={interactive?event=>{event.stopPropagation();onFocus();}:undefined} onPointerOver={interactive?()=>{document.body.style.cursor='pointer';}:undefined} onPointerOut={()=>{document.body.style.cursor='auto';}}>
  <Timber from={[-.66,.015,.30]} to={[0,3.70,-.12]}/><Timber from={[.66,.015,.30]} to={[0,3.70,-.12]}/>
  <Timber from={[0,.015,-.90]} to={[0,3.45,-.10]} width={.10}/>
  <Timber from={[0,.45,.10]} to={[0,4.02,-.10]} width={.11}/>
  <Timber from={[-.47,1.10,.18]} to={[.47,1.10,.18]} width={.075}/>
  <Timber from={[0,1.05,.18]} to={[0,1.05,-.65]} width={.035} depth={.035}/>
  <SolidBox name="easel-tray" position={[0,1.78,.16]} args={[1.78,.10,.34]} radius={.014} castShadow><meshStandardMaterial color="#aa7c50" roughness={.63}/></SolidBox>
  <group position={[0,2.78,.04]} rotation={[-.08,0,0]}>
   <SolidBox name="easel-canvas" args={[1.65,1.90,.055]} radius={.009} castShadow receiveShadow><meshStandardMaterial color="#fafbf8" roughness={.96}/></SolidBox>
   <Suspense fallback={null}><EaselArtwork url={work.url} inspecting={active&&e.inspecting} reducedMotion={reducedMotion} onClick={()=>{if(!interactive)return;if(active)e.setInspecting(!e.inspecting);else onFocus();}}/></Suspense>
  </group>
  <SolidBox position={[0,3.81,.045]} args={[.32,.09,.19]} radius={.012} castShadow><meshStandardMaterial color="#a77b51" roughness={.67}/></SolidBox>
  <mesh position={[0,3.81,.15]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.027,.027,.055,12]}/><meshStandardMaterial color="#899297" metalness={.8} roughness={.30}/></mesh>
  {active&&!e.inspecting&&<>
   {[-1,1].map(direction=><Html key={direction} position={[direction*1.03,2.78,.14]} center><button className="easel-step" aria-label={lang==='zh'?(direction<0?'上一张画作':'下一张画作'):(direction<0?'Previous artwork':'Next artwork')} onPointerDown={event=>event.stopPropagation()} onClick={event=>{event.stopPropagation();e.step(direction);}}>{direction<0?'←':'→'}</button></Html>)}
   <Html position={[0,1.50,.20]} center><div className="easel-caption" role="status">{String(e.index+1).padStart(2,'0')} / {String(e.items.length).padStart(2,'0')} · {lang==='zh'?work.title:work.titleEn||work.title}</div></Html>
  </>}
 </group>;
}
