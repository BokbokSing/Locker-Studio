import {useLayoutEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import type {LockerId} from './data';
import {DOOR_OPEN_ANGLE} from './scene-layout';
import {markSceneMotion,useSceneRuntime} from './scene-runtime';
// One coordinator owns every hinge. A newly requested door waits until all
// other doors are closed; changing the request never leaves an old timer alive.
export function DoorMotion({selected,preview,shake,reducedMotion,onMovementChange}:{selected:LockerId|null;preview:boolean;shake:LockerId|null;reducedMotion:boolean;onMovementChange?:(moving:boolean)=>void}){
 const runtime=useSceneRuntime(),previous=useRef(false),tweens=useRef(new Map<string,{from:number;target:number;at:number;duration:number}>());
 const invalidate=useThree(s=>s.invalidate);
 useLayoutEffect(()=>{markSceneMotion(runtime,true);invalidate();},[selected,preview,shake,runtime,invalidate]);
 useFrame(({clock,invalidate},dt)=>{
  const now=performance.now();
  const desired=selected??(preview?'ai':null);
  const blocked=[...runtime.doors].some(([id,g])=>id!==desired&&id!==shake&&Math.abs(g.rotation.y)>.002);
  runtime.doorsMoving=false;
  for(const [id,g] of runtime.doors){
   let target=id===desired&&!blocked?(runtime.cabinets.ready.has(id)?(selected?DOOR_OPEN_ANGLE:.42):selected?.055:0):0;
   if(id===shake&&id!==selected){g.rotation.y=Math.sin(clock.elapsedTime*65)*.018;tweens.current.delete(id);runtime.doorsMoving=true;markSceneMotion(runtime,true);invalidate();continue;}
   if(Math.abs(g.rotation.y-target)>.0003){
    runtime.doorsMoving=true;markSceneMotion(runtime,true);invalidate();
    let tween=tweens.current.get(id);
    if(!tween||tween.target!==target){tween={from:g.rotation.y,target,at:now-Math.min(dt,.05)*1000,duration:reducedMotion?70:target===0?260:680};tweens.current.set(id,tween);}
    // Finite wall-clock duration: slow GPU frames must not stretch the hinge
    // animation into several seconds. Retarget from the current angle safely.
    const t=Math.min(1,(now-tween.at)/tween.duration),ease=1-(1-t)**3;
    g.rotation.y=tween.from+(target-tween.from)*ease;
    if(t===1)tweens.current.delete(id);
   }else{g.rotation.y=target;tweens.current.delete(id);}
  }
  if(previous.current!==runtime.doorsMoving){previous.current=runtime.doorsMoving;onMovementChange?.(runtime.doorsMoving);}
 });return null;
}
