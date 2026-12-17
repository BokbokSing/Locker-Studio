import { useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { type ThreeEvent } from '@react-three/fiber';
import { markSceneMotion, useSceneRuntime } from './scene-runtime';
import { useEditor } from './Editor';
export function Placed({id,children}:{id:string;children:ReactNode}){
 const runtime=useSceneRuntime(),e=useEditor(),p=e.layout.items.find(p=>p.id===id);const group=useRef<THREE.Group>(null),drag=useRef<{plane:THREE.Plane;offset:THREE.Vector3}|null>(null);
 if(!p)return null;const flat=p.kind!=='object'||p.anchor==='inner:pixel',selected=e.enabled&&e.selected===id;
 const down=(event:ThreeEvent<PointerEvent>)=>{if(!e.enabled||!group.current?.parent)return;event.stopPropagation();e.setSelected(id);e.begin();const g=group.current,parent=g.parent!,normal=flat?new THREE.Vector3(0,0,1).transformDirection(parent.matrixWorld):p.anchor==='roof'?new THREE.Vector3(0,1,0):new THREE.Vector3(0,0,1);const origin=g.getWorldPosition(new THREE.Vector3()),plane=new THREE.Plane().setFromNormalAndCoplanarPoint(normal,origin),hit=new THREE.Vector3();event.ray.intersectPlane(plane,hit);drag.current={plane,offset:origin.sub(hit)};(event.target as unknown as HTMLElement).setPointerCapture?.(event.pointerId);};
 const move=(event:ThreeEvent<PointerEvent>)=>{if(!drag.current||!group.current?.parent)return;event.stopPropagation();const hit=new THREE.Vector3();if(!event.ray.intersectPlane(drag.current.plane,hit))return;hit.add(drag.current.offset);group.current.parent.worldToLocal(hit);markSceneMotion(runtime,true);e.update(id,{position:[hit.x,hit.y,hit.z]},true);};
 const up=(event:ThreeEvent<PointerEvent>)=>{if(!drag.current)return;event.stopPropagation();drag.current=null;e.finish();(event.target as unknown as HTMLElement).releasePointerCapture?.(event.pointerId);};
 const cancel=()=>{if(drag.current){drag.current=null;e.finish();}};
 return <group name={`placement:${id}`} ref={group} position={p.position} rotation={flat?[0,0,p.rotation]:[0,p.rotation,0]} scale={p.scale} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onLostPointerCapture={cancel} onClick={event=>{if(e.enabled)event.stopPropagation();}}>{children}{selected&&<mesh raycast={()=>null}><boxGeometry args={p.size.map(v=>v+.025) as [number,number,number]}/><meshBasicMaterial color="#328c83" wireframe depthTest={false}/></mesh>}</group>;
}
