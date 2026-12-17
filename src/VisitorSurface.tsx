import{paintCrayon}from'./crayon-ink';
import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import{BeadObject}from'./BeadObject';import{useMagnetDragStart}from'./MagnetDrag';
import {type ThreeEvent} from '@react-three/fiber';
import * as THREE from 'three';
import {useVisitor,type CrayonStroke,type GuestMagnet} from './VisitorState';
import {useEditor} from './Editor';
import {validPlacement} from './layout';
import {SHELL} from './scene-layout';
import {useSceneRuntime,markSceneMotion} from './scene-runtime';
import {type LockerId} from './data';
export{guestMagnetPlacement}from'./magnet-placement';
function PixelMagnet({magnet,doorId}:{magnet:GuestMagnet;doorId:LockerId}){
 const guest=useVisitor(),start=useMagnetDragStart();if(guest.dragging===magnet.art)return null;
 return <BeadObject art={magnet.art} name={`guest-magnet:${magnet.id}`} position={[magnet.x,magnet.y,.014]} rotation={[0,0,magnet.rotation]} onPointerDown={event=>{if(guest.activeRef.current&&guest.tool==='erase'){event.stopPropagation();guest.moveMagnet(magnet.art,null);return;}start(event,magnet.art,doorId,magnet.x,magnet.y);}} onClick={event=>{if(guest.activeRef.current||guest.dragRef.current||performance.now()<guest.suppressClickUntil.current)event.stopPropagation();}} onPointerOver={event=>{event.stopPropagation();document.body.style.cursor='grab';}} onPointerOut={()=>{if(!guest.dragRef.current)document.body.style.cursor='auto';}}/>;
}
const EMPTY_DOOR_ART={strokes:[] as CrayonStroke[],magnets:[] as GuestMagnet[]};
export function VisitorSurface({doorId}:{doorId:LockerId}){
 const guest=useVisitor(),editor=useEditor(),runtime=useSceneRuntime(),ref=useRef<THREE.Mesh>(null),drawing=useRef<string|null>(null),last=useRef<{x:number;y:number}|null>(null);
 const art=guest.art.doors[doorId]??EMPTY_DOOR_ART;
 const ink=useMemo(()=>{const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1120;const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;const layer=document.createElement('canvas');layer.width=512;layer.height=1120;return {canvas,texture,layer};},[]);
 useEffect(()=>()=>ink.texture.dispose(),[ink]);
 useLayoutEffect(()=>{paintCrayon(ink.canvas,art.strokes,ink.layer);ink.texture.needsUpdate=true;},[art.strokes,ink]);
 const validPoint=(p:{x:number;y:number})=>!validPlacement({id:'guest-ink',name:'crayon',kind:'image',anchor:`door:${doorId}`,position:[p.x,p.y,.02],rotation:0,scale:1,size:[guest.width,guest.width,.005]},editor.layout.items);
 const point=(e:ThreeEvent<PointerEvent>)=>{if(!ref.current?.parent)return null;const parent=ref.current.parent,origin=parent.localToWorld(new THREE.Vector3(0,0,.014)),normal=new THREE.Vector3(0,0,1).transformDirection(parent.matrixWorld),p=new THREE.Vector3();if(!e.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(normal,origin),p))return null;parent.worldToLocal(p);return {x:Math.round(p.x*1000)/1000,y:Math.round(p.y*1000)/1000};};
 const append=(p:{x:number;y:number}|null)=>{const id=drawing.current;if(!id)return;if(!p&&!last.current)return;if(p&&last.current&&Math.hypot(p.x-last.current.x,p.y-last.current.y)<.008)return;last.current=p;guest.update(doorId,d=>({...d,strokes:d.strokes.map(s=>s.id===id?{...s,points:s.points.length<580?[...s.points,p]:s.points}:s)}),false);};
 const down=(e:ThreeEvent<PointerEvent>)=>{
  if(!guest.activeRef.current)return;e.stopPropagation();if(runtime.doorsMoving||guest.dragRef.current)return;guest.setDoor(doorId);guest.setPhase('using');guest.setSelection(null);if(!guest.held&&guest.tool!=='erase')return;const p=point(e);if(!p)return;

  if(guest.tool==='erase'){guest.update(doorId,d=>({...d,strokes:d.strokes.filter(s=>!s.points.some(q=>q&&Math.hypot(q.x-p.x,q.y-p.y)<.12))}));return;}
  if(guest.tool!=='crayon'||!validPoint(p))return;
  guest.begin();const stroke:CrayonStroke={id:crypto.randomUUID(),color:guest.color,width:guest.width,points:[p]};drawing.current=stroke.id;last.current=p;guest.update(doorId,d=>({...d,strokes:[...d.strokes.slice(-39),stroke]}),false);(e.target as unknown as HTMLElement).setPointerCapture?.(e.pointerId);
 };
 useEffect(()=>{if(!guest.held||!guest.active){drawing.current=null;last.current=null;guest.finish();}},[guest.held,guest.active,guest.finish]);
 const move=(e:ThreeEvent<PointerEvent>)=>{if(!drawing.current)return;e.stopPropagation();const p=point(e),from=last.current;if(!p){append(null);return;}const steps=from?Math.min(280,Math.max(1,Math.ceil(Math.hypot(p.x-from.x,p.y-from.y)/.012))):1;for(let i=1;i<=steps;i++){const q=from?{x:from.x+(p.x-from.x)*i/steps,y:from.y+(p.y-from.y)*i/steps}:p;append(validPoint(q)?q:null);}};
 const up=(e:ThreeEvent<PointerEvent>)=>{if(!drawing.current)return;e.stopPropagation();drawing.current=null;last.current=null;guest.finish();(e.target as unknown as HTMLElement).releasePointerCapture?.(e.pointerId);};
 if(editor.enabled)return null;
 return <>
  <mesh ref={ref} position={[SHELL.width/2,0,.014]} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{drawing.current=null;guest.finish();}} onLostPointerCapture={()=>{drawing.current=null;guest.finish();}} onClick={e=>{if(guest.activeRef.current)e.stopPropagation();}} name={`guest-ink:${doorId}`}>
   <planeGeometry args={[SHELL.width,SHELL.height]}/><meshStandardMaterial map={ink.texture} transparent alphaTest={.01} roughness={1} metalness={0} depthWrite={false}/>
  </mesh>
  {art.magnets.map(m=><PixelMagnet key={m.id} magnet={m} doorId={doorId}/>)}
 </>;
}

// Warm the instanced, coloured bead material before the first guest places one.
export function MagnetWarmup(){const ref=useRef<THREE.InstancedMesh>(null);useLayoutEffect(()=>{ref.current?.setColorAt(0,new THREE.Color('white'));},[]);return <group visible={false}><instancedMesh ref={ref} args={[undefined,undefined,1]} castShadow receiveShadow><boxGeometry args={[.01,.01,.03]}/><meshPhysicalMaterial color="white" roughness={.55} metalness={.02} clearcoat={.15}/></instancedMesh></group>;}
