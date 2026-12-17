import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { markSceneMotion, useSceneRuntime } from './scene-runtime';

/** Reused from the user's Paperverse xiaobai-renderer.js, not a sprite billboard.
 * Same six rigid faces, hinge hierarchy, 0.032 paper thickness and original poses.
 * Original source: paperverse-agent-main.zip/agent/frontend/scripts/mascot/.
 * 72 surface triangles + 72 edge segments; no texture fetch or additional light.
 */
type Pose = { topX:number; bottomX:number; backX:number; leftY:number; rightY:number;
 stageX:number; stageY:number; stageZ:number; rotationX:number; rotationY:number; rotationZ:number; scale:number };
const POSES:Record<string,Pose[]> = {"sway":[{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":22,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":-3,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":38,"rightY":-8,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":-5,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":16,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":-2,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":-24,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":3,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":8,"rightY":-38,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":5,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":-14,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":2,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1}],"wave":[{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":24,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":-1,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":58,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":-2,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":28,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":-1,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":66,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":-2,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":34,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":-1,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":12,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1}],"nod":[{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":10,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":27,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":2,"rotationY":0,"rotationZ":0,"scale":1},{"topX":11,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":29,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":2,"rotationY":0,"rotationZ":0,"scale":1},{"topX":12,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":4,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1}],"cheer":[{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":24,"rightY":-24,"stageX":0,"stageY":0.52,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":48,"rightY":-48,"stageX":0,"stageY":0.56,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":68,"rightY":-68,"stageX":0,"stageY":0.62,"stageZ":0,"rotationX":-2,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":74,"rightY":-74,"stageX":0,"stageY":0.66,"stageZ":0,"rotationX":-3,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":52,"rightY":-52,"stageX":0,"stageY":0.58,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":20,"rightY":-20,"stageX":0,"stageY":0.52,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1}],"bow":[{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":10,"rightY":-10,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":5,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":24,"rightY":-24,"stageX":0,"stageY":0.44,"stageZ":0,"rotationX":14,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":38,"rightY":-38,"stageX":0,"stageY":0.32,"stageZ":0,"rotationX":25,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":42,"rightY":-42,"stageX":0,"stageY":0.28,"stageZ":0,"rotationX":30,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":30,"rightY":-30,"stageX":0,"stageY":0.38,"stageZ":0,"rotationX":18,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":12,"rightY":-12,"stageX":0,"stageY":0.47,"stageZ":0,"rotationX":7,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1}],"fold":[{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":-28,"rightY":28,"stageX":0,"stageY":0.43,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1.06},{"topX":-8,"bottomX":18,"backX":8,"leftY":-62,"rightY":62,"stageX":0,"stageY":0.26,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1.18},{"topX":-24,"bottomX":52,"backX":34,"leftY":-88,"rightY":88,"stageX":0,"stageY":-0.04,"stageZ":0,"rotationX":3,"rotationY":-4,"rotationZ":0,"scale":1.34},{"topX":-48,"bottomX":82,"backX":72,"leftY":-90,"rightY":90,"stageX":0,"stageY":-0.42,"stageZ":0,"rotationX":7,"rotationY":-10,"rotationZ":0,"scale":1.54},{"topX":-74,"bottomX":90,"backX":90,"leftY":-90,"rightY":90,"stageX":0,"stageY":-0.78,"stageZ":0,"rotationX":10,"rotationY":-15,"rotationZ":0,"scale":1.74},{"topX":-87,"bottomX":90,"backX":90,"leftY":-90,"rightY":90,"stageX":0,"stageY":-1,"stageZ":0,"rotationX":12,"rotationY":-18,"rotationZ":0,"scale":1.88},{"topX":-90,"bottomX":90,"backX":90,"leftY":-90,"rightY":90,"stageX":0,"stageY":-1.05,"stageZ":0,"rotationX":12,"rotationY":-18,"rotationZ":0,"scale":1.9}],"curious":[{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":5,"bottomX":0,"backX":0,"leftY":14,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":-2,"rotationZ":-2,"scale":1},{"topX":10,"bottomX":0,"backX":0,"leftY":30,"rightY":-6,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":-5,"rotationZ":-4,"scale":1},{"topX":14,"bottomX":0,"backX":0,"leftY":40,"rightY":-8,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":-7,"rotationZ":-5,"scale":1},{"topX":9,"bottomX":0,"backX":0,"leftY":22,"rightY":-8,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":-2,"rotationZ":-2,"scale":1},{"topX":7,"bottomX":0,"backX":0,"leftY":10,"rightY":-18,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":3,"rotationZ":2,"scale":1},{"topX":3,"bottomX":0,"backX":0,"leftY":5,"rightY":-8,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":1,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1}],"flutter":[{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":42,"rightY":-8,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":-1,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":8,"rightY":-42,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":1,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":50,"rightY":-10,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":-1.5,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":10,"rightY":-50,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":1.5,"scale":1},{"topX":5,"bottomX":0,"backX":0,"leftY":38,"rightY":-38,"stageX":0,"stageY":0.54,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":2,"bottomX":0,"backX":0,"leftY":14,"rightY":-14,"stageX":0,"stageY":0.51,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1}],"stretch":[{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":6,"bottomX":0,"backX":0,"leftY":20,"rightY":-20,"stageX":0,"stageY":0.48,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":10,"bottomX":0,"backX":0,"leftY":38,"rightY":-38,"stageX":0,"stageY":0.45,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":-10,"bottomX":0,"backX":0,"leftY":14,"rightY":-14,"stageX":0,"stageY":0.58,"stageZ":0,"rotationX":-3,"rotationY":0,"rotationZ":0,"scale":1},{"topX":-14,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.64,"stageZ":0,"rotationX":-4,"rotationY":0,"rotationZ":0,"scale":1.02},{"topX":-6,"bottomX":0,"backX":0,"leftY":8,"rightY":-8,"stageX":0,"stageY":0.58,"stageZ":0,"rotationX":-2,"rotationY":0,"rotationZ":0,"scale":1},{"topX":-2,"bottomX":0,"backX":0,"leftY":3,"rightY":-3,"stageX":0,"stageY":0.53,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1},{"topX":0,"bottomX":0,"backX":0,"leftY":0,"rightY":0,"stageX":0,"stageY":0.5,"stageZ":0,"rotationX":0,"rotationY":0,"rotationZ":0,"scale":1}]};
const DURATIONS:Record<string,number[]> = {"sway":[180,160,160,180,160,160,220,320],"wave":[150,150,150,150,150,150,220,360],"nod":[150,150,150,150,150,150,220,360],"cheer":[150,150,150,150,150,150,220,360],"bow":[160,160,160,180,180,180,220,380],"fold":[160,160,180,180,200,220,260,420],"curious":[150,160,180,210,180,160,200,360],"flutter":[110,110,110,110,110,110,170,320],"stretch":[170,180,200,220,220,180,220,380]};
const POSE_KEYS = Object.keys(POSES.sway[0]) as (keyof Pose)[];
const DEG = Math.PI / 180;
const UNIT_SCALE = .1375; // Original net spans four units: 0.55 room units tall.
function buildRig() {
 const paper = new THREE.MeshStandardMaterial({ color:'#f1f2f0', metalness:0, roughness:.94 });
 const edge = new THREE.LineBasicMaterial({ color:'#b8bfbb', transparent:true, opacity:.28, depthWrite:false });
 const geometry = new THREE.BoxGeometry(.985,.985,.032);geometry.computeBoundingBox();
 const surfaces:THREE.Mesh[]=[];
 const edges = new THREE.EdgesGeometry(geometry,20);
 const panel = (name:string,x:number,y:number) => {
  const group = new THREE.Group(); group.name=name;group.position.set(x,y,0);
  const surface = new THREE.Mesh(geometry,paper);surface.name=`${name}-surface`;surface.castShadow=true;surface.receiveShadow=true;surfaces.push(surface);
  const line = new THREE.LineSegments(edges,edge);line.name=`${name}-edges`;line.renderOrder=2;line.raycast=()=>{};
  group.add(surface,line);return group;
 };
 const stage = new THREE.Group();stage.name='Xiaobai';
 const rig = new THREE.Group();rig.name='cube-net-rig';stage.add(rig);
 rig.add(panel('front-face',0,0));
 const top=new THREE.Group();top.name='top-hinge';top.position.y=.5;top.add(panel('top-face',0,.5));rig.add(top);
 const bottom=new THREE.Group();bottom.name='bottom-hinge';bottom.position.y=-.5;bottom.add(panel('bottom-face',0,-.5));rig.add(bottom);
 const back=new THREE.Group();back.name='back-hinge';back.position.y=-1;back.add(panel('back-face',0,-.5));bottom.add(back);
 const left=new THREE.Group();left.name='left-hinge';left.position.x=-.5;left.add(panel('left-face',-.5,0));rig.add(left);
 const right=new THREE.Group();right.name='right-hinge';right.position.x=.5;right.add(panel('right-face',.5,0));rig.add(right);
 stage.userData={asset:'Original Paperverse paper model Xiaobai',topology:'six rigid square faces',source:'paperverse-agent-main.zip',faceThickness:.032,triangles:72};
 return {stage,top,bottom,back,left,right,geometry,edges,paper,edge,surfaces,bounds:new THREE.Box3(),scratchBox:new THREE.Box3(),matrix:new THREE.Matrix4(),inverse:new THREE.Matrix4()};
}
const COPY={
 zh:{hello:'你好，我是纸模小白。点点我，或者选一个话题吧。',project:'Paperverse 把图片和文字想法，连接到模型预览、展开图与纸模制作。',skills:'我会挥手、点头，也能沿折线收成一个小纸盒。',fold:'六个纸面，沿折线收起来。',unfold:'展开啦！每个纸面都还连在一起。',projectButton:'Paperverse 是什么？',skillsButton:'你会做什么？',foldButton:'折起来',unfoldButton:'展开',close:'收起对话',label:'与纸模小白互动'},
 en:{hello:'Hi, I’m Xiaobai. Tap me, or choose a topic.',project:'Paperverse connects image and text ideas with model previews, printable nets, and papercraft making.',skills:'I can wave, nod, and fold along my hinges into a little paper box.',fold:'Six paper faces, folding along their hinges.',unfold:'Unfolded! Every face stays connected.',projectButton:'What is Paperverse?',skillsButton:'What can you do?',foldButton:'Fold',unfoldButton:'Unfold',close:'Close conversation',label:'Interact with Xiaobai'}
};
export function PaperversePet({active,lang,onInspect,animate=true}:{active:boolean;lang:'zh'|'en';onInspect?:()=>void;animate?:boolean}) {
 const rig=useMemo(buildRig,[]),{invalidate}=useThree(),runtime=useSceneRuntime();
 const anchor=useRef<THREE.Group>(null);
 const [bubble,setBubble]=useState<keyof Pick<typeof COPY.zh,'hello'|'project'|'skills'|'fold'|'unfold'>|null>(null);
 const [folded,setFolded]=useState(false);
 const foldedRef=useRef(false),motion=useRef<{id:string;start:number;reverse?:boolean}|null>(null),counter=useRef(0);
 const scratch=useRef<Pose>({...POSES.sway[0]}),nextTick=useRef(0),visible=useRef(!document.hidden);
 const say=COPY[lang];
 const begin=(id:string,copy:NonNullable<typeof bubble>,reverse=false)=>{
  if(!active)return;
  motion.current=animate?{id,start:performance.now(),reverse}:null;setBubble(copy);nextTick.current=0;invalidate();onInspect?.();
 };
 useEffect(()=>{
  if(!active){motion.current=null;setBubble(null);return;}
  // Idle at 6 fps; short original gesture clips at up to 30 fps. No permanent RAF.
  let timer:number;
  const tick=()=>{
   if(visible.current){const now=performance.now();if(now>=nextTick.current&&(motion.current||!foldedRef.current)){nextTick.current=now+(motion.current?1000/30:1000/6);invalidate();}}
   timer=window.setTimeout(tick,motion.current?33:80);
  };
  const visibility=()=>{visible.current=!document.hidden;if(visible.current){nextTick.current=0;invalidate();}};
  document.addEventListener('visibilitychange',visibility);
  if(!animate){motion.current=null;invalidate();return()=>document.removeEventListener('visibilitychange',visibility);}
  tick();
  return()=>{window.clearTimeout(timer);document.removeEventListener('visibilitychange',visibility);};
 },[active,animate,invalidate]);
 useEffect(()=>()=>{rig.geometry.dispose();rig.edges.dispose();rig.paper.dispose();rig.edge.dispose();},[rig]);
 useFrame(()=>{
  if(!active||!visible.current)return;
  const p=scratch.current,now=performance.now(),clip=motion.current;
  let a:Pose,b:Pose,t=0,key='idle';
  if(clip){
   key=clip.id;const frames=POSES[clip.id],durations=DURATIONS[clip.id],elapsed=now-clip.start;
   const total=durations.reduce((sum,v)=>sum+v,0);
   if(elapsed>=total){motion.current=null;key=foldedRef.current?'folded':'idle';a=b=foldedRef.current?POSES.fold[7]:POSES.sway[0];}
   else{let remaining=elapsed,index=0;while(index<durations.length-1&&remaining>durations[index])remaining-=durations[index++];t=THREE.MathUtils.smoothstep(remaining/durations[index],0,1);const i=clip.reverse?7-index:index,j=clip.reverse?Math.max(0,i-1):Math.min(7,i+1);a=frames[i];b=frames[j];}
  }else if(foldedRef.current){a=b=POSES.fold[7];key='folded';}
  else if(!animate){a=b=POSES.sway[0];}
  else {const phase=(now/620)%8,i=Math.floor(phase);a=POSES.sway[i];b=POSES.sway[(i+1)%8];t=phase-i;}
  let changed=false;for(const field of POSE_KEYS){const value=THREE.MathUtils.lerp(a[field],b[field],t);changed ||= Math.abs(p[field]-value)>.00001;p[field]=value;}
  rig.top.rotation.x=p.topX*DEG;rig.bottom.rotation.x=p.bottomX*DEG;rig.back.rotation.x=p.backX*DEG;rig.left.rotation.y=p.leftY*DEG;rig.right.rotation.y=p.rightY*DEG;
  rig.stage.position.set(p.stageX,p.stageY,p.stageZ);rig.stage.rotation.set(p.rotationX*DEG,p.rotationY*DEG,p.rotationZ*DEG);rig.stage.scale.setScalar(p.scale);
  // The original sprite poses dip below their baseline while folding. Clamp the
  // real mesh to its shelf in pet-local space, retaining the original hinge poses.
  if(anchor.current){
   anchor.current.updateWorldMatrix(true,true);rig.inverse.copy(anchor.current.matrixWorld).invert();rig.bounds.makeEmpty();
   for(const surface of rig.surfaces){rig.matrix.multiplyMatrices(rig.inverse,surface.matrixWorld);rig.scratchBox.copy(rig.geometry.boundingBox!).applyMatrix4(rig.matrix);rig.bounds.union(rig.scratchBox);}
   if(rig.bounds.min.y<.001)rig.stage.position.y+=(.001-rig.bounds.min.y)/UNIT_SCALE;
  }
  rig.stage.userData.motion=key;rig.stage.userData.folded=foldedRef.current;
  if(changed&&active&&visible.current)markSceneMotion(runtime,true);
 });
 // Establish an unfolded pose before the first frame, including when inactive.
 useMemo(()=>{rig.stage.position.y=.5;},[rig]);
 const interact=(event:ThreeEvent<MouseEvent>)=>{
  event.stopPropagation();if(!active)return;
  if(foldedRef.current){foldedRef.current=false;setFolded(false);begin('fold','unfold',true);return;}
  const reaction=['wave','curious','flutter'][counter.current++%3];begin(reaction,'hello');
 };
 const toggle=()=>{const next=!foldedRef.current;foldedRef.current=next;setFolded(next);begin('fold',next?'fold':'unfold',!next);};
 const buttonStyle={font:'inherit',border:'1px solid #c8d5cd',borderRadius:14,padding:'5px 9px',background:'#f4f8f4',color:'#29443c',cursor:'pointer'};
 return <group ref={anchor} name="paperverse-xiaobai" userData={{interactive:active,source:'original six-face paper rig',surfaceTriangles:72}}>
  <group position={[0,.275,0]} scale={UNIT_SCALE} onClick={interact} onPointerOver={active?e=>{e.stopPropagation();document.body.style.cursor='pointer';}:undefined} onPointerOut={()=>{document.body.style.cursor='auto';}}>
   <primitive object={rig.stage}/>
  </group>
  {active&&bubble&&<Html name="xiaobai-conversation" position={[0,.64,.03]} center style={{pointerEvents:'none',width:230}}>
   <div role="group" aria-label={say.label} style={{pointerEvents:'auto',background:'#fffef8',border:'1px solid #d8dfd8',borderRadius:14,padding:'11px 12px',boxShadow:'0 5px 18px #14281c22',font:'12px/1.6 system-ui',color:'#253c33'}} onPointerDown={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}>
    <div style={{display:'flex',alignItems:'start',gap:8}}><p aria-live="polite" style={{margin:'0 0 9px',flex:1}}>{say[bubble]}</p><button type="button" onClick={()=>setBubble(null)} aria-label={say.close} style={{border:0,background:'none',color:'#43564c',cursor:'pointer',fontSize:17,lineHeight:1}}>×</button></div>
    <div style={{display:'flex',gap:5,flexWrap:'wrap'}}>
     <button type="button" style={buttonStyle} onClick={()=>{if(foldedRef.current){foldedRef.current=false;setFolded(false);begin('fold','project',true);}else begin('nod','project');}}>{say.projectButton}</button>
     <button type="button" style={buttonStyle} onClick={()=>{if(foldedRef.current){foldedRef.current=false;setFolded(false);begin('fold','skills',true);}else begin('cheer','skills');}}>{say.skillsButton}</button>
     <button type="button" style={buttonStyle} onClick={toggle}>{folded?say.unfoldButton:say.foldButton}</button>
    </div>
   </div>
  </Html>}
 </group>;
}
