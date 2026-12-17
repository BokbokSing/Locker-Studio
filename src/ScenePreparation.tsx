import {CABINET_ORDER,cabinetChanged} from './CabinetPreparation';
import type {LockerId} from './data';
import {useEffect,useRef} from 'react';
import {useThree} from '@react-three/fiber';
import {useProgress} from '@react-three/drei';
import * as THREE from 'three';
import {useSceneRuntime} from './scene-runtime';
import {reportLoading} from './loading';

// Observe downloads even while the Canvas tree is suspended. Queue changes
// outside loader renders to avoid updating React during another component's render.
export function SceneLoadingMonitor(){
 useEffect(()=>{
  let alive=true;
  const notify=()=>{const {loaded,total}=useProgress.getState();queueMicrotask(()=>{if(alive)reportLoading('assets',{loaded,total});});};
  const unsubscribe=useProgress.subscribe(notify);notify();return()=>{alive=false;unsubscribe();};
 },[]);return null;
}
const pause=(ms=0)=>new Promise<void>(resolve=>setTimeout(resolve,ms));
function backgroundObject(object:THREE.Object3D){
 // Hidden cabinet contents are prepared after the first room frame.
 let node:THREE.Object3D|null=object;
 while(node){if(node.userData.deferredWarmup||!node.visible)return true;node=node.parent;}return false;
}
function texturesOf(objects:THREE.Mesh[]){
 const textures=new Set<THREE.Texture>();
 for(const object of objects){const materials=Array.isArray(object.material)?object.material:[object.material];for(const material of materials)for(const value of Object.values(material))if(value instanceof THREE.Texture)textures.add(value);}
 return [...textures];
}
function backgroundPriority(object:THREE.Object3D){
 for(let node:THREE.Object3D|null=object;node;node=node.parent)if(node.userData.backgroundWarmup)return true;
 return false;
}
export function ScenePreparation({onReady,onCabinetPreparing}:{onReady:()=>void;onCabinetPreparing?:(state:{id:LockerId;error?:string}|null)=>void}){
 const {gl,scene,camera,invalidate}=useThree(),runtime=useSceneRuntime(),done=useRef(false);
 useEffect(()=>{
  let cancelled=false,backgroundTimer:number|undefined,backgroundBusy=false;
  const uploaded=new Set<THREE.Texture>(),compiled=new Set<string>();
  const meshes=()=>{const result:THREE.Mesh[]=[];scene.traverse(o=>{if(o instanceof THREE.Mesh)result.push(o);});return result;};
  const internshipReady=()=>['dress','jersey','shoes','phone','computer','card-4','card-5'].every(name=>scene.getObjectByName(`internship-ready:${name}`));
  const upload=async(objects:THREE.Mesh[],background=false)=>{let started=performance.now();for(const texture of texturesOf(objects)){if(cancelled||(background&&(document.hidden||runtime.doorsMoving||performance.now()<runtime.motionUntil)))return false;if(!uploaded.has(texture)){gl.initTexture(texture);uploaded.add(texture);}if(performance.now()-started>5){await pause();started=performance.now();}}return true;};
  const compile=async(objects:THREE.Mesh[],limit:number,waitForReady=true)=>{
   if(cancelled||objects.length===0)return;
   const group=new THREE.Group();for(const object of objects)group.add(object.clone(false));
   // Use the real lights, fog and environment without reparenting or hiding
   // anything in the room. Match DaylightFinish's linear HDR material variant.
   // The built-in async poll assumes each live material keeps its current
   // program. A picked-up tool or replaced artwork may dispose it meanwhile.
   // Poll the actual compiled programs with a disposal/cancellation guard.
   const target=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType}),previous=gl.getRenderTarget();
   let materials:Set<THREE.Material>;try{gl.setRenderTarget(target);materials=gl.compile(group,camera,scene);gl.getContext().flush();}finally{gl.setRenderTarget(previous);}
   try{if(waitForReady){const start=performance.now();while(!cancelled&&materials.size&&performance.now()-start<limit){for(const material of materials){const properties=gl.properties.get(material) as {currentProgram?:{isReady?:()=>boolean}},program=properties.currentProgram;if(!program||!program.isReady||program.isReady())materials.delete(material);}if(materials.size)await pause(10);}}}finally{target.dispose();}
   for(const object of objects)compiled.add(object.uuid);
  };
  let reported='',waitingFor:LockerId|null=null,waitingSince=0;
  const reportCabinet=()=>{const state=runtime.cabinets,id=state.requested,issue=id?state.failed.get(id):undefined,key=id&&!state.ready.has(id)?id+':'+(issue??'loading'):'';if(key===reported)return;reported=key;onCabinetPreparing?.(key&&id?{id,error:issue}:null);};
  const belongs=(object:THREE.Object3D,id:LockerId)=>{for(let o:THREE.Object3D|null=object;o;o=o.parent)if(o.userData.cabinetBundleId===id)return true;return false;};
  const committed=(id:LockerId)=>{
   const roots:THREE.Object3D[]=[];scene.traverse(o=>{if(o.userData.cabinetBundleId===id)roots.push(o);});
   if(!roots.length||roots.some(o=>!o.children.length))return false;
   if(id==='apps')return internshipReady();
   if(id==='ai')return !!scene.getObjectByName('paperverse-award-frame')&&!!scene.getObjectByName('paperverse-polaroid:0')&&['fox','hamster','corgi'].every(id=>!!scene.getObjectByName('paperverse-model:'+id)?.children.length);
   if(id==='future1')return !!scene.getObjectByName('soul-symphony-curated-interior')&&!!scene.getObjectByName('ar-inner-art-collage');
   return true;
  };
  const required=(object:THREE.Object3D,id:LockerId)=>{for(let o:THREE.Object3D|null=object;o;o=o.parent){if(o.userData.cabinetBundleId===id)return true;if(!o.visible)return false;}return false;};
  const warmCabinet=async(id:LockerId)=>{
   const target=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType}),previous=gl.getRenderTarget(),auto=gl.shadowMap.autoUpdate,needs=gl.shadowMap.needsUpdate,context=gl.getContext() as WebGL2RenderingContext;
   const warmScene=new THREE.Scene();warmScene.environment=scene.environment;warmScene.environmentIntensity=scene.environmentIntensity;warmScene.environmentRotation.copy(scene.environmentRotation);warmScene.fog=scene.fog;
   const shadows:THREE.LightShadow[]=[];
   scene.updateMatrixWorld(true);
   scene.traverse(o=>{if(o instanceof THREE.Light){const light=o.clone();o.matrixWorld.decompose(light.position,light.quaternion,light.scale);const source=o as THREE.DirectionalLight|THREE.SpotLight|THREE.PointLight,shadowLight=light as typeof source;if(source.shadow){shadowLight.shadow=source.shadow.clone();shadowLight.shadow.map=null;shadowLight.shadow.mapSize.set(16,16);shadows.push(shadowLight.shadow);}if('target'in source)(shadowLight as THREE.DirectionalLight).target=source.target;warmScene.add(light);}});
   for(const object of meshes().filter(o=>belongs(o,id)&&required(o,id))){const clone=object.clone(false);clone.matrix.copy(object.matrixWorld);clone.matrixAutoUpdate=false;clone.frustumCulled=false;warmScene.add(clone);}
   let fence:WebGLSync|null=null;performance.mark('locker:cabinet-gpu-start:'+id);
   try{gl.shadowMap.autoUpdate=true;gl.shadowMap.needsUpdate=true;gl.setRenderTarget(target);gl.render(warmScene,camera);fence=context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE,0);context.flush();}
   finally{gl.setRenderTarget(previous);gl.shadowMap.autoUpdate=auto;gl.shadowMap.needsUpdate=needs;target.dispose();shadows.forEach(s=>{s.map?.dispose();s.mapPass?.dispose();});}
   if(fence){const started=performance.now();try{while(!cancelled&&context.clientWaitSync(fence,0,0)===context.TIMEOUT_EXPIRED){if(context.isContextLost())throw Error('Graphics context lost');if(performance.now()-started>45000)throw Error('Cabinet graphics preparation timed out');await pause(30);}}finally{context.deleteSync(fence);}}
   if(cancelled)return;runtime.cabinets.ready.add(id);if(id==='apps')scene.userData.internshipPrepared=true;performance.mark('locker:cabinet-ready:'+id);cabinetChanged(runtime);runtime.shadowDirty=true;invalidate();reportCabinet();
  };
  const scheduleBackground=()=>{if(cancelled||!done.current||backgroundBusy)return;window.clearTimeout(backgroundTimer);backgroundTimer=window.setTimeout(background,runtime.cabinets.requested?30:80);};
  const background=async()=>{
   if(cancelled||backgroundBusy)return;reportCabinet();
   const state=runtime.cabinets;
   if(document.hidden||!state.allowed||runtime.doorsMoving||performance.now()<runtime.motionUntil){waitingFor=null;scheduleBackground();return;}
   const requested=state.requested&&!state.ready.has(state.requested)&&!state.failed.has(state.requested)?state.requested:null;
   const intent=state.intent&&CABINET_ORDER.includes(state.intent)&&!state.ready.has(state.intent)&&!state.failed.has(state.intent)?state.intent:null;
   const id=requested??intent??CABINET_ORDER.find(id=>!state.ready.has(id)&&!state.failed.has(id));
   if(id!==waitingFor){waitingFor=id??null;waitingSince=performance.now();}
   if(id&&performance.now()-waitingSince>45000){state.failed.set(id,'Cabinet preparation timed out');cabinetChanged(runtime);reportCabinet();scheduleBackground();return;}
   if(id&&!state.mounted.has(id)){state.mounted.add(id);performance.mark('locker:cabinet-mounted:'+id);cabinetChanged(runtime);invalidate();scheduleBackground();return;}
   if(id&&!committed(id)){scheduleBackground();return;}
   if(id&&!performance.getEntriesByName('locker:cabinet-assets-ready:'+id).length)performance.mark('locker:cabinet-assets-ready:'+id);
   const pending=meshes().filter(o=>!compiled.has(o.uuid)&&(!id||belongs(o,id)&&required(o,id))),batch=pending.slice(0,requested?180:72);
   if(!batch.length&&!id)return;
   backgroundBusy=true;try{if(batch.length){if(await upload(batch,true))await compile(batch,2500,false);}else if(id)await warmCabinet(id);}catch(error){if(id){state.failed.set(id,error instanceof Error?error.message:'Cabinet preparation failed');cabinetChanged(runtime);reportCabinet();}console.warn('A cabinet could not be prepared.',error);}finally{backgroundBusy=false;}
   scheduleBackground();
  };
  const prepare=async()=>{
   try{
    reportLoading('lighting');performance.mark('locker:warmup:start');
    // Only visible room and exterior display assets belong to the first frame.
    const assetsStarted=performance.now();
    while(!cancelled&&useProgress.getState().active){if(performance.now()-assetsStarted>60000)throw Error('Room display assets could not finish loading');await pause(25);}
    if(cancelled)return;
    const primary=meshes().filter(o=>!backgroundObject(o));
    await pause();await upload(primary);if(cancelled)return;
    await compile(primary,3000);if(cancelled)return;
    // Only reveal after the GPU has completed a real composed room frame.
    const started=performance.now();runtime.renderAllowed=true;invalidate();
    while(!cancelled&&runtime.presentedFrames===0&&performance.now()-started<30000){invalidate();await pause(40);}
    if(cancelled)return;
    if(runtime.presentedFrames===0||gl.getContext().isContextLost())throw Error('No completed room frame');
    done.current=true;runtime.warmupDone=true;runtime.shadowDirty=true;invalidate();
    performance.mark('locker:scene-ready');reportLoading('ready');onReady();scheduleBackground();
   }catch(error){if(!cancelled){console.warn('The first room frame could not be prepared.',error);reportLoading('error');}}
  };
  const unsubscribe=useProgress.subscribe(()=>{if(!useProgress.getState().active)scheduleBackground();});
  const timer=window.setTimeout(prepare,40);
  return()=>{cancelled=true;window.clearTimeout(timer);window.clearTimeout(backgroundTimer);unsubscribe();};
 },[gl,scene,camera,runtime,invalidate,onReady,onCabinetPreparing]);
 return null;
}
