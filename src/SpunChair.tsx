import{STUDIO_MATERIALS as MAT}from'./studio-lighting';
import { useContext, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {ContactPatch} from './ContactPatch';
import { markSceneMotion, SceneRuntimeContext } from './scene-runtime';

// Original procedural reconstruction from Magis's public dimension drawing.
// The lower rolling flange is wider than the upper seating lip. Units: metres.
export const SPUN_SIZE={diameter:.91,uprightHeight:.65,restingHeight:.78} as const;
export const SPUN_REST_TILT=26*Math.PI/180;
const outline:[number,number][]=[
 [0,0],[.051,0],[.067,.014],[.100,.058],[.156,.109],
 [.234,.151],[.324,.184],[.415,.207],[.449,.218],[.455,.226],
 [.449,.237],[.420,.248],[.345,.271],[.277,.299],[.233,.330],
 [.210,.360],[.202,.392],[.207,.422],[.226,.460],[.257,.505],
 [.302,.555],[.348,.604],[.379,.635],[.387,.646],[.383,.650],
 [.375,.649],[.363,.636],[.328,.596],[.284,.545],[.244,.492],
 [.210,.446],[.176,.408],[.137,.382],[.093,.365],[.045,.358],
 [.008,.358],[0,.358],
];
const curve=new THREE.SplineCurve(outline.map(([r,y])=>new THREE.Vector2(r,y)));
const profile=curve.getPoints(190).map(point=>new THREE.Vector2(Math.max(0,point.x),point.y));
// Normalise slight spline overshoot to the published upright envelope.
const radius=Math.max(...profile.map(p=>p.x)),low=Math.min(...profile.map(p=>p.y)),high=Math.max(...profile.map(p=>p.y));
for(const p of profile){p.x*=SPUN_SIZE.diameter/(2*radius);p.y=(p.y-low)*SPUN_SIZE.uprightHeight/(high-low);}
const chairGeometry=new THREE.LatheGeometry(profile,80);
chairGeometry.computeVertexNormals();chairGeometry.computeBoundingBox();chairGeometry.computeBoundingSphere();
export function spunSweptRadius(tilt=SPUN_REST_TILT,rock=.075){
 let radius=0;
 for(let i=0;i<=24;i++){const angle=tilt-rock+2*rock*i/24;for(const point of profile)radius=Math.max(radius,point.x*Math.abs(Math.cos(angle))+point.y*Math.abs(Math.sin(angle)));}
 return radius;
}
function supportHeight(tilt:number){
 const sine=Math.abs(Math.sin(tilt)),cosine=Math.cos(tilt);let min=Infinity;
 for(const point of profile)min=Math.min(min,point.y*cosine-point.x*sine);
 return -min+.0005;
}
function contactX(tilt:number){
 let point=profile[0],minimum=Infinity;
 for(const p of profile){const h=p.y*Math.cos(tilt)-p.x*Math.sin(tilt);if(h<minimum){minimum=h;point=p;}}
 return -point.x*Math.cos(tilt)-point.y*Math.sin(tilt);
}
export type SpunChairProps={
 position?:[number,number,number];
 scale?:number;
 color?:THREE.ColorRepresentation;
 yaw?:number;
 tilt?:number;
 reducedMotion?:boolean;
 interactive?:boolean;
 name?:string;
 onSpin?:()=>void;
 onApproach?:()=>void;
};
export function SpunChair({position=[0,0,0],scale=1,color='#6d3d59',yaw=0,tilt=SPUN_REST_TILT,reducedMotion=false,interactive=true,name='Spun chair',onSpin,onApproach}:SpunChairProps){
 const runtime=useContext(SceneRuntimeContext),{invalidate}=useThree();
 const contact=useRef<THREE.Group>(null);
 const motion=useRef<THREE.Group>(null),lean=useRef<THREE.Group>(null),lift=useRef<THREE.Group>(null);
 const animation=useRef({active:false,started:0,startYaw:0,direction:1});
 const spin=(event:ThreeEvent<MouseEvent>)=>{
  if(!interactive)return;event.stopPropagation();if(onApproach){onApproach();return;}
  const a=animation.current;a.active=true;a.started=performance.now();a.startYaw=motion.current?.rotation.y??0;a.direction*=-1;
  if(runtime)markSceneMotion(runtime,true,true);invalidate();onSpin?.();
 };
 useFrame(()=>{
  const a=animation.current;if(!a.active||!motion.current||!lean.current||!lift.current)return;
  const duration=reducedMotion?.62:3.9;const t=Math.min(1,(performance.now()-a.started)/(duration*1000)),fade=Math.pow(1-t,1.5);
  const progress=1-Math.pow(1-t,3);
  motion.current.rotation.y=a.startYaw+(reducedMotion?0:a.direction*Math.PI*2*progress);
  const rocking=tilt+Math.sin(t*Math.PI*(reducedMotion?2:6))*(reducedMotion?.026:.075)*fade;
  lean.current.rotation.z=rocking;lift.current.position.y=supportHeight(rocking);if(contact.current)contact.current.position.x=contactX(rocking);
  if(runtime)markSceneMotion(runtime,true,true);invalidate();
  if(t===1){a.active=false;motion.current.rotation.y=THREE.MathUtils.euclideanModulo(motion.current.rotation.y,Math.PI*2);lean.current.rotation.z=tilt;lift.current.position.y=supportHeight(tilt);if(contact.current)contact.current.position.x=contactX(tilt);}
 });
 return <group position={position} scale={scale} rotation={[0,yaw,0]} name={name} userData={{spunChair:true,units:'metres'}}>
  <group ref={motion} name={`${name}:motion`}>
   <group ref={contact} position={[contactX(tilt),.0002,0]}><ContactPatch size={[.11,.18]}/></group>
   <group ref={lift} position={[0,supportHeight(tilt),0]}>
    <group ref={lean} rotation={[0,0,tilt]}>
     <mesh geometry={chairGeometry} castShadow receiveShadow dispose={null} onClick={spin} onPointerOver={interactive?event=>{event.stopPropagation();document.body.style.cursor='grab';}:undefined} onPointerOut={interactive?()=>{document.body.style.cursor='auto';}:undefined}>
      <meshPhysicalMaterial name="Moulded coloured polymer" color={color} metalness={0} roughness={MAT.chairRoughness} clearcoat={MAT.chairClearcoat} clearcoatRoughness={MAT.chairCoatRoughness} ior={1.47}  envMapIntensity={1.0}/>
     </mesh>
    </group>
   </group>
  </group>
 </group>;
}
