import{useEffect,useMemo,useRef}from'react';import{isVisibleToolHit}from'./tool-pointer';import{useFrame,useThree,type ThreeEvent}from'@react-three/fiber';import * as THREE from'three';import{BeadObject}from'./BeadObject';import{useVisitor}from'./VisitorState';import{useEditor}from'./Editor';import{validPlacement}from'./layout';import{guestMagnetPlacement}from'./magnet-placement';import{RACK_MAGNETS,TOOL_RACK_DOOR}from'./door-tools-data';import{MAGNET_SIZE,type ArtName}from'./magnet-data';import{useSceneRuntime,markSceneMotion}from'./scene-runtime';import{label,type LockerId}from'./data';
export function useMagnetDragStart(){
 const v=useVisitor(),{gl,invalidate}=useThree(),runtime=useSceneRuntime();
 return(e:ThreeEvent<PointerEvent>,art:ArtName,fromDoor:LockerId|null,x:number,y:number)=>{e.stopPropagation();if(e.button!==0||!runtime.warmupDone||runtime.doorsMoving||v.dragRef.current||!isVisibleToolHit(e))return;const root=runtime.doors.get(fromDoor??TOOL_RACK_DOOR)?.children[0];if(!root)return;const p=root.worldToLocal(e.point.clone());v.pendingDragRef.current={art,fromDoor,pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY,grabX:p.x-x,grabY:p.y-y};gl.domElement.setPointerCapture(e.pointerId);markSceneMotion(runtime);invalidate();};
}
export function MagnetDragLayer(){
 const v=useVisitor(),editor=useEditor(),runtime=useSceneRuntime(),{camera,gl,invalidate}=useThree(),preview=useRef<THREE.Group>(null);
 const latest=useRef(v);latest.current=v;const layout=useRef(editor.layout);layout.current=editor.layout;
 const scratch=useMemo(()=>({ray:new THREE.Raycaster(),plane:new THREE.Plane(),point:new THREE.Vector3(),normal:new THREE.Vector3(),origin:new THREE.Vector3(),q:new THREE.Quaternion(),pointer:new THREE.Vector2()}),[]);
 const findDrop=()=>{
  const drag=latest.current.dragRef.current;if(!drag)return null;const rect=gl.domElement.getBoundingClientRect();if(drag.clientX<rect.left||drag.clientX>rect.right||drag.clientY<rect.top||drag.clientY>rect.bottom)return null;
  const s=scratch;s.pointer.set((drag.clientX-rect.left)/rect.width*2-1,1-(drag.clientY-rect.top)/rect.height*2);s.ray.setFromCamera(s.pointer,camera);
  for(const[id,door]of runtime.doors){const root=door.children[0];if(!root)continue;root.updateWorldMatrix(true,false);s.origin.set(0,0,.014);root.localToWorld(s.origin);s.normal.set(0,0,1).transformDirection(root.matrixWorld);s.plane.setFromNormalAndCoplanarPoint(s.normal,s.origin);if(!s.ray.ray.intersectPlane(s.plane,s.point))continue;root.worldToLocal(s.point);if(s.point.x<0||s.point.x>1.56||Math.abs(s.point.y)>1.71)continue;
   const x=s.point.x-drag.grabX,y=s.point.y-drag.grabY,old=Object.values(latest.current.artRef.current.doors).flatMap(d=>d?.magnets??[]).find(m=>m.art===drag.art),rotation=old?.rotation??0,home=RACK_MAGNETS.find(m=>m.art===drag.art)!;
   const returning=id===TOOL_RACK_DOOR&&Math.hypot(x-home.x,y-home.y)<.16;
   const m={id:`magnet-${drag.art}`,art:drag.art,x,y,rotation,scale:1},all=[...layout.current.items,...(latest.current.artRef.current.doors[id]?.magnets??[]).map(p=>guestMagnetPlacement(p,id))];
   const valid=returning||!validPlacement(guestMagnetPlacement(m,id),all);return{id,root,x,y,rotation,valid,returning};
  }return null;
 };
 const finder=useRef(findDrop);finder.current=findDrop;
 useEffect(()=>{
  const canvas=gl.domElement;
  const move=(event:PointerEvent)=>{const a=latest.current,pending=a.pendingDragRef.current;if(pending&&pending.pointerId===event.pointerId){if(runtime.doorsMoving){a.pendingDragRef.current=null;return;}if(Math.hypot(event.clientX-pending.clientX,event.clientY-pending.clientY)<7)return;a.pendingDragRef.current=null;a.startDrag(pending);document.body.style.cursor='grabbing';}const drag=a.dragRef.current;if(drag&&event.pointerId===drag.pointerId){drag.clientX=event.clientX;drag.clientY=event.clientY;event.preventDefault();invalidate();}};
  const finish=(event:PointerEvent)=>{const a=latest.current,drag=a.dragRef.current;if(!drag){if(a.pendingDragRef.current?.pointerId===event.pointerId)a.pendingDragRef.current=null;return;}if(event.pointerId!==drag.pointerId)return;event.preventDefault();drag.clientX=event.clientX;drag.clientY=event.clientY;const drop=finder.current(),moved=Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>4;
   if(event.type==='pointerup'&&moved&&drop?.valid){a.moveMagnet(drag.art,drop.returning?null:drop.id,{x:Math.round(drop.x*1000)/1000,y:Math.round(drop.y*1000)/1000,rotation:drop.rotation});a.setMessage('');}
   else{if(drag.fromDoor)a.setSelection({door:drag.fromDoor,id:`magnet-${drag.art}`});a.setMessage(moved?label(a.lang,'这个位置放不下，已回到原位。','No room there. Returned to its previous position.'):'');}
   a.endDrag();document.body.style.cursor='auto';if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);markSceneMotion(runtime,true);invalidate();
  };
  const guard=(event:MouseEvent)=>{const a=latest.current;if(a.dragRef.current||performance.now()<a.suppressClickUntil.current){event.preventDefault();event.stopImmediatePropagation();}};
  const blur=()=>{if(latest.current.dragRef.current||latest.current.pendingDragRef.current){latest.current.endDrag();document.body.style.cursor='auto';invalidate();}};
  window.addEventListener('pointermove',move,{capture:true,passive:false});window.addEventListener('pointerup',finish,{capture:true,passive:false});window.addEventListener('pointercancel',finish,{capture:true,passive:false});window.addEventListener('blur',blur);canvas.addEventListener('click',guard,true);
  return()=>{window.removeEventListener('pointermove',move,true);window.removeEventListener('pointerup',finish,true);window.removeEventListener('pointercancel',finish,true);window.removeEventListener('blur',blur);canvas.removeEventListener('click',guard,true);};
 },[gl,invalidate,runtime]);
 useFrame(()=>{const g=preview.current,drag=v.dragRef.current;if(!g||!drag)return;const drop=findDrop(),s=scratch;if(drop){g.position.copy(drop.root.localToWorld(new THREE.Vector3(drop.x,drop.y,.027)));drop.root.getWorldQuaternion(g.quaternion);g.rotateZ(drop.rotation);}else{s.plane.set(new THREE.Vector3(0,0,1),-.11);if(s.ray.ray.intersectPlane(s.plane,s.point)){g.position.copy(s.point);g.quaternion.identity();}}g.visible=true;invalidate();});
 // If an owner rearranges a sticker over an old visitor position, the physical
 // magnet returns to its home instead of becoming invisible or being copied.
 useEffect(()=>{for(const[id,d]of Object.entries(v.art.doors)){if(!d)continue;for(const m of d.magnets){const all=[...editor.layout.items,...d.magnets.map(q=>guestMagnetPlacement(q,id as LockerId))];if(validPlacement(guestMagnetPlacement(m,id as LockerId),all))v.moveMagnet(m.art,null,undefined,false);}}},[editor.layout,v.art,v.moveMagnet]);
 return v.dragging?<group ref={preview} name="magnet-drag-preview" visible={false}><BeadObject art={v.dragging} size={MAGNET_SIZE} contact={false} name="dragged-magnet" raycast={()=>null}/></group>:null;
}
