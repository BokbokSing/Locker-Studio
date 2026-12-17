import{useEditor}from'./Editor';
import{useGardenCare}from'./GardenCare';
import{useEasel}from'./EaselState';
import{useVisitor}from'./VisitorState';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { lockers, type LockerId } from './data';
import { cameraPose, SCENE_FOV, SHELL, VIEW_ZOOM, sceneViewPose, type SceneView } from './scene-layout';
import { markSceneMotion, useSceneRuntime } from './scene-runtime';
type Props={mobileMode?:boolean;onInspectMap:()=>void;onBack:()=>void;decorateDoor:LockerId|null;selected:LockerId|null;onFocusLocker:(id:LockerId)=>void;mobileColumn:number;reducedMotion:boolean;pan:number;resetView:number;onZoomChange:(zoomed:boolean)=>void;view:SceneView;onViewChange:(view:SceneView)=>void;inspectionLocked:boolean};
export function CameraRig({mobileMode=false,onInspectMap,onBack,decorateDoor,selected,onFocusLocker,mobileColumn,reducedMotion,pan,resetView,onZoomChange,view,onViewChange,inspectionLocked}:Props){
 const {camera:sceneCamera,scene,size,gl,invalidate}=useThree(),camera=sceneCamera as THREE.PerspectiveCamera,runtime=useSceneRuntime(),visitor=useVisitor(),garden=useGardenCare(),easel=useEasel(),editor=useEditor();
 const poster=editor.layout.items.find(p=>p.id==='intro-poster');
 const pose=useMemo(()=>{const subject=selected||decorateDoor,index=subject?lockers.findIndex(l=>l.id===subject):null;const p=view==='wall'||view==='tools'&&(mobileMode||size.width<700)?cameraPose(index,size.width/size.height,mobileMode||size.width<700,mobileColumn,pan):sceneViewPose(view,size.width/size.height);if(mobileMode&&subject){const d=Math.max(5.9,3.75/(size.width/size.height))/(2*Math.tan(SCENE_FOV*Math.PI/360));p.target[0]+=.48;p.position=[p.target[0],p.target[1]+.055,d];}
 if(view==='about'&&poster){const fov=SCENE_FOV,d=Math.max((poster.size[1]+.15)*poster.scale*1.13,(poster.size[0]+.15)*poster.scale*1.15/(size.width/size.height))/(2*Math.tan(fov*Math.PI/360));p.target=[poster.position[0],poster.position[1],poster.position[2]+.07];p.position=[p.target[0],p.target[1],p.target[2]+d];}if(decorateDoor&&!mobileMode&&size.width>=700){p.target[0]-=.65;p.position[0]-=.65;}return {target:new THREE.Vector3(...p.target),position:new THREE.Vector3(...p.position),fov:view==='photos'?50:view==='window'?50:view==='cafe'?34:view==='easel'?32:SCENE_FOV};},[selected,decorateDoor,size.width,size.height,mobileColumn,pan,view,poster,mobileMode]);
 const look=useRef(pose.target.clone()),zoom=useRef<number>(1),offset=useRef(new THREE.Vector3()),zoomed=useRef(false),returnScroll=useRef(0),approach=useRef({key:'',sum:0,time:0});
 const touchOrbit=useRef({yaw:0,pitch:0});
 const previous=useRef({view,selected}),aboutOrigin=useRef<{view:SceneView;selected:LockerId|null;zoom:number;offset:THREE.Vector3}|null>(null);
 const scratch=useMemo(()=>({position:new THREE.Vector3(),target:new THREE.Vector3(),before:new THREE.Vector3(),after:new THREE.Vector3(),pointer:new THREE.Vector2(),ray:new THREE.Raycaster(),plane:new THREE.Plane(new THREE.Vector3(0,0,1),-SHELL.frontZ),projection:new THREE.PerspectiveCamera(SCENE_FOV,1,.1,80)}),[]);
 useEffect(()=>{const browse=(direction:number)=>{if(visitor.dragRef.current)return;offset.current.x=THREE.MathUtils.clamp(offset.current.x+direction*SHELL.columnStep,Math.min(-4.8,pose.position.x)-pose.position.x,Math.max(4.8,pose.position.x)-pose.position.x);markSceneMotion(runtime);invalidate();};visitor.browseRef.current=browse;return()=>{if(visitor.browseRef.current===browse)visitor.browseRef.current=null;};},[visitor.browseRef,visitor.dragRef,pose,runtime,invalidate]);
 useEffect(()=>{const prior=previous.current;
  if(view==='about'&&prior.view!=='about')aboutOrigin.current={...prior,zoom:zoom.current,offset:offset.current.clone()};
  const origin=aboutOrigin.current,restore=prior.view==='about'&&origin?.view===view&&origin.selected===selected;
  touchOrbit.current={yaw:0,pitch:0};zoom.current=restore?origin.zoom:1;returnScroll.current=0;offset.current.copy(restore?origin.offset:new THREE.Vector3());zoomed.current=Math.abs(zoom.current-1)>.01;onZoomChange(zoomed.current);previous.current={view,selected};markSceneMotion(runtime);invalidate();
 },[pose,resetView,onZoomChange,runtime,invalidate,view,selected]);
 useEffect(()=>{
  const wheel=(event:WheelEvent)=>{
   event.preventDefault();if(!runtime.warmupDone||visitor.dragRef.current||event.buttons!==0||garden.mode!=='idle'||easel.inspecting)return;
   const pixels=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?size.height:1);
   const minimum=view==='about'?1:selected?.62:view==='window'?.72:view==='photos'?.82:view==='easel'?.82:['cafe','table','tools','artwall','publications'].includes(view)?.78:VIEW_ZOOM.min;
   if(!inspectionLocked&&pixels>0&&zoom.current<=minimum+.001){
    returnScroll.current+=Math.min(pixels,120);
    if(returnScroll.current>180){returnScroll.current=0;if(view==='about'){onBack();return;}onViewChange(selected?'collection':view==='publications'?'artwall':view==='roof'?'collection':view==='collection'?'wall':view==='wall'?'cafe':view==='cafe'?'photos':view==='photos'?'cafe':'cafe');}return;
   }
   if(pixels<0&&!inspectionLocked){
    returnScroll.current=0;
    // Raycast the actual visible surface, so the pointer and wheel describe one action.
    const rect=gl.domElement.getBoundingClientRect(),s=scratch;
    s.pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);s.ray.setFromCamera(s.pointer,camera);
    const hit=s.ray.intersectObjects(scene.children,true).find(h=>{const m=h.object as THREE.Mesh;if(m.isMesh){const materials=Array.isArray(m.material)?m.material:[m.material];if(!materials.some(v=>v.visible&&v.colorWrite))return false;}let n:THREE.Object3D|null=h.object;while(n){if(!n.visible)return false;n=n.parent;}return true;});
    let key='',cabinet:LockerId|null=null;
    if(hit){let n:THREE.Object3D|null=hit.object;const names:string[]=[];while(n){names.push(n.name);n=n.parent;}
     const named=(text:string)=>names.some(name=>name.includes(text));
     const nearPoster=poster&&Math.abs(hit.point.z-poster.position[2])<.15&&Math.abs(hit.point.x-poster.position[0])<(poster.size[0]*poster.scale/2+.20)&&Math.abs(hit.point.y-poster.position[1])<(poster.size[1]*poster.scale/2+.20);
     if(selected==='future1'&&named('cabinet-sound-map'))key='soundmap';
     else if(named('about-poster')||named('placement:intro-poster')||nearPoster)key='about';
     else if(!selected&&(view==='wall'||view==='collection')){
      const door=names.find(name=>name.startsWith('locker:'));
      if(door)cabinet=door.slice(7) as LockerId;
      else if(hit.point.x>-6.1&&hit.point.y>3.35)key='roof';
      else if(hit.point.x<-6.1)key=named('rear-wall')||named('personal-drawings')||(named('about')||named('intro-poster'))?'artwall':'cafe';
     }else if(!selected&&['cafe','artwall','photos','window'].includes(view)){
      if(named('studio-publications'))key='publications';
      else if(named('studio-easel'))key='easel';
      else if(named('photography'))key='photos';
      else if(named('corridor-window'))key='window';
      else if(named('cafe-table'))key='table';
      else if(named('personal-drawings')||named('rear-wall')&&hit.point.y>-.35||(named('about')||named('intro-poster')))key='artwall';
     }
    }
    const destination=cabinet?`cabinet:${cabinet}`:key;
    if(destination&&key!==view){const now=performance.now(),a=approach.current;if(a.key!==destination||now-a.time>1000){a.key=destination;a.sum=0;}a.time=now;a.sum+=Math.min(-pixels,100);if(a.sum>=150){a.sum=0;if(cabinet)onFocusLocker(cabinet);else if(key==='soundmap')onInspectMap();else onViewChange(key as SceneView);}return;}
    approach.current.sum=0;
   }else approach.current.sum=0;
   const next=THREE.MathUtils.clamp(zoom.current*Math.exp(-THREE.MathUtils.clamp(pixels,-300,300)*.0016),minimum,view==='roof'?2.4:view==='window'||view==='photos'?2.7:view==='table'?2:VIEW_ZOOM.max);
   if(Math.abs(next-zoom.current)<.00001)return;
   const rect=gl.domElement.getBoundingClientRect(),s=scratch;
   s.pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);
   s.projection.fov=pose.fov;s.projection.aspect=size.width/size.height;s.projection.position.copy(pose.position).add(offset.current);s.target.copy(pose.target).add(offset.current);s.projection.lookAt(s.target);s.projection.updateMatrixWorld();
   s.plane.set(view==='roof'?new THREE.Vector3(0,1,0):(view==='window'||view==='photos')?new THREE.Vector3(1,0,0):new THREE.Vector3(0,0,1),view==='roof'?-3.45:(view==='window'||view==='photos')?17.8:-SHELL.frontZ);
   s.projection.zoom=zoom.current;s.projection.updateProjectionMatrix();s.ray.setFromCamera(s.pointer,s.projection);const before=s.ray.ray.intersectPlane(s.plane,s.before);
   s.projection.zoom=next;s.projection.updateProjectionMatrix();s.ray.setFromCamera(s.pointer,s.projection);const after=s.ray.ray.intersectPlane(s.plane,s.after);
   if((view==='wall'||view==='tools'||view==='window'||view==='photos'||view==='roof')&&next>1&&before&&after)offset.current.add(s.before.sub(s.after));
   else if(view!=='wall'||next<=1)offset.current.set(0,0,0);
   const windowOffset=offset.current.clone();
   const halfHeight=pose.position.z*Math.tan(SCENE_FOV*Math.PI/360),limitY=Math.max(0,halfHeight*(1-1/next)),limitX=limitY*size.width/size.height;
   offset.current.x=THREE.MathUtils.clamp(offset.current.x,-limitX,limitX);offset.current.y=THREE.MathUtils.clamp(offset.current.y,-limitY,limitY);offset.current.z=0;if(view==='roof'){if(next<=1)offset.current.set(0,0,0);else offset.current.set(THREE.MathUtils.clamp(windowOffset.x,-3.3,3.3),0,THREE.MathUtils.clamp(windowOffset.z,-.7,.7));}if(view==='window'||view==='photos'){if(next<=1)offset.current.set(0,0,0);else offset.current.set(0,THREE.MathUtils.clamp(windowOffset.y,-3,3),THREE.MathUtils.clamp(windowOffset.z,-3.0,3.0));}zoom.current=next;
   const changed=Math.abs(next-1)>.01;if(changed!==zoomed.current){zoomed.current=changed;onZoomChange(changed);}
   markSceneMotion(runtime);invalidate();
  };
  gl.domElement.addEventListener('wheel',wheel,{passive:false});return()=>gl.domElement.removeEventListener('wheel',wheel);
 },[pose,size.width,size.height,gl,runtime,invalidate,onZoomChange,scratch,view,onViewChange,inspectionLocked,selected,onFocusLocker,scene,camera,garden.mode,easel.inspecting,onBack,poster,onInspectMap]);
 useEffect(()=>{
  if(!mobileMode||inspectionLocked||garden.mode!=='idle'||easel.inspecting)return;
  const canvas=gl.domElement,points=new Map<number,{x:number;y:number}>();
  let suppressUntil=0,moved=false,multi=false,previousDistance=0,lastX=0,lastY=0,startX=0,startY=0;
  const down=(e:PointerEvent)=>{if(e.pointerType!=='touch'||!runtime.warmupDone)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);if(points.size===1){moved=false;multi=false;startX=lastX=e.clientX;startY=lastY=e.clientY;}else{multi=true;const a=[...points.values()];previousDistance=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);}};
  const move=(e:PointerEvent)=>{if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(points.size>1){const a=[...points.values()],distance=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(previousDistance>0){zoom.current=THREE.MathUtils.clamp(zoom.current*distance/previousDistance,.8,2.4);onZoomChange(Math.abs(zoom.current-1)>.01);}previousDistance=distance;moved=true;}
   else if(!multi){if(Math.hypot(e.clientX-startX,e.clientY-startY)>8)moved=true;if(moved){touchOrbit.current.yaw=THREE.MathUtils.clamp(touchOrbit.current.yaw-(e.clientX-lastX)/size.width*.45,-.22,.22);touchOrbit.current.pitch=THREE.MathUtils.clamp(touchOrbit.current.pitch+(e.clientY-lastY)/size.height*.22,-.10,.10);}lastX=e.clientX;lastY=e.clientY;}
   if(moved){e.preventDefault();markSceneMotion(runtime);invalidate();}
  };
  const up=(e:PointerEvent)=>{if(!points.has(e.pointerId))return;points.delete(e.pointerId);if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(moved||multi){suppressUntil=performance.now()+400;e.preventDefault();e.stopImmediatePropagation();}if(!points.size){previousDistance=0;}};
  const cancel=()=>{points.clear();previousDistance=0;};
  const click=(e:MouseEvent)=>{if(performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();}};
  canvas.addEventListener('click',click,true);canvas.addEventListener('pointerdown',down,true);canvas.addEventListener('pointermove',move,{capture:true,passive:false});canvas.addEventListener('pointerup',up,true);canvas.addEventListener('pointercancel',up,true);window.addEventListener('blur',cancel);
  return()=>{canvas.removeEventListener('click',click,true);canvas.removeEventListener('pointerdown',down,true);canvas.removeEventListener('pointermove',move,true);canvas.removeEventListener('pointerup',up,true);canvas.removeEventListener('pointercancel',up,true);window.removeEventListener('blur',cancel);cancel();};
 },[mobileMode,inspectionLocked,garden.mode,easel.inspecting,gl,size.width,size.height,runtime,invalidate,onZoomChange]);
 useFrame((_,dt)=>{
  const drag=visitor.dragRef.current;
  if(drag){const rect=gl.domElement.getBoundingClientRect(),band=Math.min(72,rect.width*.13),x=drag.clientX-rect.left,direction=x<band?-1:x>rect.width-band?1:0;
   if(!direction||x<0||x>rect.width){drag.edgeSince=0;drag.edgeDirection=0;}else if(drag.edgeDirection!==direction){drag.edgeDirection=direction;drag.edgeSince=performance.now();}
   else if(performance.now()-drag.edgeSince>360){const width=2*camera.position.distanceTo(look.current)*Math.tan(camera.fov*Math.PI/360)*camera.aspect/camera.zoom,edgeDistance=direction<0?x:rect.width-x,strength=THREE.MathUtils.clamp(1-edgeDistance/band,.15,1);const previous=offset.current.x;offset.current.x=THREE.MathUtils.clamp(previous+direction*width*.22*strength*Math.min(dt,.06),Math.min(-4.8,pose.position.x)-pose.position.x,Math.max(4.8,pose.position.x)-pose.position.x);const dx=offset.current.x-previous;camera.position.x+=dx;look.current.x+=dx;}
   invalidate();
  }
  const s=scratch;s.position.copy(pose.position).add(offset.current);s.target.copy(pose.target).add(offset.current);
  if(mobileMode){s.position.sub(s.target).applyAxisAngle(new THREE.Vector3(0,1,0),touchOrbit.current.yaw);const right=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),s.position).normalize();s.position.applyAxisAngle(right,touchOrbit.current.pitch).add(s.target);}
  const distance=camera.position.distanceTo(s.position)+look.current.distanceTo(s.target)+Math.abs(camera.zoom-zoom.current)+Math.abs(camera.fov-pose.fov)*.02;
  if(distance>.0004){markSceneMotion(runtime);invalidate();const alpha=1-Math.exp(-(reducedMotion?40:7)*Math.max(0,dt));camera.position.lerp(s.position,alpha);look.current.lerp(s.target,alpha);camera.zoom=THREE.MathUtils.lerp(camera.zoom,zoom.current,alpha);camera.fov=THREE.MathUtils.lerp(camera.fov,pose.fov,alpha);}else{camera.position.copy(s.position);look.current.copy(s.target);camera.zoom=zoom.current;camera.fov=pose.fov;}
  camera.lookAt(look.current);camera.updateProjectionMatrix();
 });return null;
}
