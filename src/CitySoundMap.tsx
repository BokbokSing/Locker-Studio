import {useEffect,useLayoutEffect,useMemo,useRef,type RefObject} from 'react';
import {useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import * as THREE from 'three';
import{CityMapArtwork,CityMapBoard,MapWindowClip}from'./CityMapArtwork';
import{useMapPoint}from'./map-pointer';
import {CartoonInstrument} from './MusicInstruments';
import {SoundRibbons} from './SoundRibbons';
import {INSTRUMENTS,MAP_SIZE,instrumentDestination,snapToPath,type MapPoint,type InstrumentId} from './sound-map-data';
import type {SoundMapEngine} from './SoundMapEngine';

function InstrumentSpot({id,engine,interactive,onHover}:{id:InstrumentId;engine:SoundMapEngine;interactive:boolean;onHover?:(id:InstrumentId|null)=>void}){
 const smallTouch=useThree(s=>s.size.width<700)&&interactive;
 const i=INSTRUMENTS.find(i=>i.id===id)!,instrument=useRef<THREE.Group>(null),halo=useRef<THREE.Mesh>(null),mat=useRef<THREE.MeshBasicMaterial>(null);
 useFrame(()=>{const s=engine.state,g=s.gain[id],energy=s.energy[id];if(instrument.current){instrument.current.position.z=.145+energy*.006;instrument.current.rotation.z=(id==='flute'?.05:id==='accordion'?-.035:.025)+Math.sin(s.time*1.1)*g*.025;}if(mat.current)mat.current.opacity=.12+g*.40;if(halo.current)halo.current.scale.setScalar(1+energy*.08);});
 return <group name={`map-instrument:${id}`} position={[i.x,i.y,0]} userData={{instrument:id,destination:instrumentDestination(id)}}
  onClick={interactive?e=>{e.stopPropagation();if(e.delta<6)engine.visit(id);}:undefined}
  onPointerOver={interactive?e=>{e.stopPropagation();document.body.style.cursor='pointer';onHover?.(id);}:undefined}
  onPointerOut={interactive?()=>{document.body.style.cursor='auto';onHover?.(null);}:undefined}>
  <mesh ref={halo} position={[0,0,.060]}><ringGeometry args={[.132,.139,48]}/><meshBasicMaterial ref={mat} color={i.color} transparent opacity={.16} depthWrite={false}/></mesh>
  <group ref={instrument} position={[0,0,.145]}><CartoonInstrument id={id} pulse={()=>engine.state.energy[id]}/></group>
  <mesh position={[0,0,.16]}><planeGeometry args={smallTouch?[.58,.58]:[.31,.32]}/><meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false}/></mesh>
 </group>;
}
function Route({engine}:{engine:SoundMapEngine}){
 const line=useRef<THREE.Line>(null),target=useRef<THREE.Mesh>(null),geometry=useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(40*3),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('lineDistance',new THREE.BufferAttribute(new Float32Array(40),1).setUsage(THREE.DynamicDrawUsage));return g;},[]);
 const routeLine=useMemo(()=>new THREE.Line(geometry,new THREE.LineDashedMaterial({color:'#776b93',dashSize:.022,gapSize:.015,transparent:true,opacity:.76,depthWrite:false})),[geometry]);
 useEffect(()=>()=>{geometry.dispose();(routeLine.material as THREE.Material).dispose();},[geometry,routeLine]);
 useFrame(()=>{const s=engine.state;if(line.current)line.current.visible=s.route.length>0;
  const points=[s.position,...s.route].slice(0,40),pos=geometry.attributes.position,dist=geometry.attributes.lineDistance;let total=0;
  points.forEach((p,i)=>{if(i)total+=Math.hypot(p.x-points[i-1].x,p.y-points[i-1].y);pos.setXYZ(i,p.x,p.y,.073);dist.setX(i,total);});geometry.setDrawRange(0,points.length);pos.needsUpdate=true;dist.needsUpdate=true;
  if(target.current){target.current.visible=!!s.target&&!s.dragging;if(s.target)target.current.position.set(s.target.x,s.target.y,.074);}
 });
 return <group name="sound-map-navigation"><primitive ref={line} object={routeLine} frustumCulled={false}/><mesh ref={target}><ringGeometry args={[.028,.033,32]}/><meshBasicMaterial color="#8979a5" transparent opacity={.7} depthWrite={false}/></mesh></group>;
}
function Walker({engine,root,interactive,compact}:{engine:SoundMapEngine;root:RefObject<THREE.Group|null>;interactive:boolean;compact:boolean}){
 const ref=useRef<THREE.Group>(null),ghost=useRef<THREE.Mesh>(null),legs=useRef<THREE.Group>(null),mapPoint=useMapPoint(root),{gl,size}=useThree(),mobile=size.width<700,avatarScale=mobile&&!compact?1.5:1,captured=useRef<number|null>(null),height=useRef(.30);
 useLayoutEffect(()=>{ref.current?.traverse(o=>{if(!(o instanceof THREE.Mesh))return;o.renderOrder=10;const material=o.material as THREE.Material;material.transparent=true;material.depthTest=false;material.depthWrite=false;material.needsUpdate=true;});},[]);
 useEffect(()=>{
  if(!interactive)return;
  const move=(e:PointerEvent)=>{if(captured.current!==e.pointerId)return;const p=mapPoint(e.clientX,e.clientY);if(p)engine.dragTo(p);};
  const up=(e:PointerEvent)=>{if(captured.current!==e.pointerId)return;const p=mapPoint(e.clientX,e.clientY);if(p)engine.dragTo(p);engine.drop(!p||Math.abs(p.x)>(compact?.62:MAP_SIZE.width/2)||Math.abs(p.y)>(compact?1.01:MAP_SIZE.height/2));if(gl.domElement.hasPointerCapture(e.pointerId))gl.domElement.releasePointerCapture(e.pointerId);captured.current=null;document.body.style.cursor='grab';};
  const cancel=()=>{if(captured.current===null)return;engine.drop(true);captured.current=null;document.body.style.cursor='auto';};
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);window.addEventListener('blur',cancel);
  return()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',cancel);window.removeEventListener('blur',cancel);cancel();};
 },[interactive,engine,gl,mapPoint,compact]);
 useFrame((_,dt)=>{const s=engine.state,p=s.dragging?s.dragPosition:s.position,moving=s.route.length>0||!!(s.input.x||s.input.y);height.current=THREE.MathUtils.damp(height.current,s.dragging?.48:.30,12,Math.min(dt,.1));
  if(ref.current){ref.current.position.set(p.x,p.y,height.current+(moving?.002*Math.sin(s.time*13):0));ref.current.scale.setScalar(avatarScale*(s.dragging?1.10:1));ref.current.userData={position:{...s.position},dragging:s.dragging,heading:s.heading};}
  if(legs.current)legs.current.children.forEach((leg,i)=>{leg.rotation.z=moving?Math.sin(s.time*13+i*Math.PI)*.16:0;});
  if(ghost.current){ghost.current.visible=s.dragging;const drop=snapToPath(s.dragPosition);ghost.current.position.set(drop.x,drop.y,.075);}
 });
 const down=(e:ThreeEvent<PointerEvent>)=>{if(!interactive)return;e.stopPropagation();e.nativeEvent.stopImmediatePropagation();captured.current=e.pointerId;engine.beginDrag();gl.domElement.setPointerCapture(e.pointerId);document.body.style.cursor='grabbing';};
 return <>
 <mesh ref={ghost}><ringGeometry args={[.032,.041,40]}/><meshBasicMaterial color="#ed8878" transparent opacity={.7} depthWrite={false}/></mesh>
 <group ref={ref} name="sound-map-listener" onPointerDown={down} onClick={e=>e.stopPropagation()} onPointerOver={interactive?e=>{e.stopPropagation();document.body.style.cursor='grab';}:undefined} onPointerOut={()=>{if(!engine.state.dragging)document.body.style.cursor='auto';}}>
  <mesh position={[0,0,-.035]}><circleGeometry args={[.048,36]}/><meshBasicMaterial color="#fffaf1" transparent opacity={.95}/></mesh>
  <mesh position={[0,.035,.007]} castShadow><sphereGeometry args={[.024,20,16]}/><meshStandardMaterial color="#e96f64" roughness={.78}/></mesh>
  <mesh position={[0,.035,.027]}><circleGeometry args={[.015,24]}/><meshStandardMaterial color="#f8e9d3" roughness={.9}/></mesh>
  <mesh position={[0,-.004,0]} castShadow><capsuleGeometry args={[.017,.020,6,14]}/><meshStandardMaterial color="#df655d" roughness={.9}/></mesh>
  {[-1,1].map(side=><mesh key={side} position={[side*.021,-.001,.0]} rotation={[0,0,side*.25]}><capsuleGeometry args={[.006,.023,4,10]}/><meshStandardMaterial color="#e77669" roughness={.85}/></mesh>)}
  <group ref={legs}>{[-1,1].map(side=><mesh key={side} position={[side*.010,-.029,0]}><capsuleGeometry args={[.006,.016,4,10]}/><meshStandardMaterial color="#8c4b50" roughness={.9}/></mesh>)}</group>
  <mesh position={[0,.01,.06]}><planeGeometry args={mobile?(compact?[.18,.21]:[.60,.68]):[.12,.15]}/><meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false}/></mesh>
 </group></>;
}
export function CitySoundMap({engine,interactive=false,compact=false,animate=true,reduced=false,onOpen,onHover}:{engine:SoundMapEngine;interactive?:boolean;compact?:boolean;animate?:boolean;reduced?:boolean;onOpen?:()=>void;onHover?:(id:InstrumentId|null)=>void}){
 const root=useRef<THREE.Group>(null),{invalidate}=useThree(),point=useMapPoint(root);
 useEffect(()=>{if(!animate)return;let last=0;return engine.onFrame(()=>{const now=performance.now();if(now-last<(compact?65:31))return;last=now;invalidate();});},[engine,animate,interactive,compact,invalidate]);
 useEffect(()=>{invalidate();},[engine,interactive,invalidate]);
 const click=(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();if(e.delta>6||engine.state.dragging||engine.state.captureDragging)return;if(compact){onOpen?.();return;}const p=point(e.clientX,e.clientY);if(p&&Math.abs(p.x)<MAP_SIZE.width/2&&Math.abs(p.y)<MAP_SIZE.height/2)engine.navigate(p);};
 return <group ref={root} name={compact?'cabinet-sound-map':'held-sound-map'} userData={{engine,concept:'Harbin-inspired conceptual park map'}} onClick={click}>
  <CityMapBoard compact={compact}/><MapWindowClip root={root} compact={compact}><CityMapArtwork/>
  {INSTRUMENTS.map(i=><InstrumentSpot key={i.id} id={i.id} engine={engine} interactive={interactive&&!compact} onHover={onHover}/>)}
  <Route engine={engine}/><Walker engine={engine} root={root} interactive={interactive} compact={compact}/></MapWindowClip>
  <SoundRibbons engine={engine} root={root} compact={compact} interactive={interactive} reduced={reduced}/>

 </group>;
}
