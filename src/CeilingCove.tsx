import{useEffect,useRef}from'react';import{useFrame,useThree}from'@react-three/fiber';import * as THREE from'three';import{CAFE,ROOM_CEILING,SHELL}from'./scene-layout';import{SolidBox}from'./SolidBox';import{STUDIO_LIGHTING as LIGHT,STUDIO_MATERIALS as MAT}from'./studio-lighting';import{markSceneMotion,useSceneRuntime}from'./scene-runtime';
// Real shallow cornice masks the LED line from eye level. Area lights wash the
// adjacent ceiling; no painted gradient, bloom, or shadowed moving-object bake.
export function CeilingCove({on}:{on:boolean}){
 const root=useRef<THREE.Group>(null),runtime=useSceneRuntime(),{invalidate}=useThree(),left=CAFE.windowX+.12,right=26,rear=SHELL.backZ-.12,y=ROOM_CEILING-.28;
 useEffect(()=>{markSceneMotion(runtime);invalidate();},[on,runtime,invalidate]);
 useFrame((_,dt)=>{let moving=false;root.current?.traverse(o=>{if(o instanceof THREE.RectAreaLight){const to=on?LIGHT.coveIntensity:0;if(Math.abs(o.intensity-to)>.002){o.intensity=THREE.MathUtils.damp(o.intensity,to,10,Math.min(dt,.1));moving=true;}else o.intensity=to;}});if(moving){markSceneMotion(runtime);invalidate();}});
 return <group ref={root} name="ceiling-cove">
 <SolidBox name="rear-cove-shelf" position={[(left+right)/2,y-.075,rear+.34]} args={[right-left,.10,.62]} radius={.012} castShadow receiveShadow><meshStandardMaterial color={MAT.wall} roughness={.94}/></SolidBox>
 <SolidBox name="rear-cove-lip" position={[(left+right)/2,y+.01,rear+.64]} args={[right-left,.12,.035]} radius={.007} castShadow receiveShadow><meshStandardMaterial color={MAT.wall} roughness={.94}/></SolidBox>
 <SolidBox name="side-cove-shelf" position={[CAFE.windowX+.32,y-.075,10.3]} args={[.62,.10,23.2]} radius={.012} castShadow receiveShadow><meshStandardMaterial color={MAT.wall} roughness={.94}/></SolidBox>
 <SolidBox name="side-cove-lip" position={[CAFE.windowX+.63,y+.01,10.3]} args={[.035,.12,23.2]} radius={.007} castShadow receiveShadow><meshStandardMaterial color={MAT.wall} roughness={.94}/></SolidBox>
 <rectAreaLight name="Rear concealed ceiling wash" position={[(left+right)/2,y+.015,rear+.30]} rotation={[-Math.PI/2,0,0]} width={right-left-.1} height={.10} color="#fff0dc" intensity={0}/>
 <rectAreaLight name="Side concealed ceiling wash" position={[CAFE.windowX+.30,y+.015,10.3]} rotation={[-Math.PI/2,0,Math.PI/2]} width={22.8} height={.10} color="#fff0dc" intensity={0}/>
 </group>;
}
