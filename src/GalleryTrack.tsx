import{useEffect,useMemo,useRef}from'react';import{useFrame,useThree}from'@react-three/fiber';import * as THREE from'three';
import{GALLERY_HEADS,GALLERY_TRACK as TRACK}from'./gallery-lighting';import{ROOM_CEILING}from'./scene-layout';import{STUDIO_LIGHTING as LIGHT}from'./studio-lighting';import{markSceneMotion,useSceneRuntime}from'./scene-runtime';
function TrackBody(){
 const geometry=useMemo(()=>{const {cornerX:x,rearZ:z,endX,endZ,width:w,thickness}=TRACK,h=w/2,s=new THREE.Shape();s.moveTo(x-h,z-h);s.lineTo(endX,z-h);s.lineTo(endX,z+h);s.lineTo(x+h,z+h);s.lineTo(x+h,endZ);s.lineTo(x-h,endZ);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:thickness,steps:1,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2});g.rotateX(Math.PI/2);g.translate(0,TRACK.height+thickness/2,0);return g;},[]);
 const rods=useMemo(()=>{const height=ROOM_CEILING-TRACK.height,matrix=new THREE.Matrix4();return[-14.8,-9.4,-3.9,2.5].map(x=>matrix.clone().makeTranslation(x,(ROOM_CEILING+TRACK.height)/2,TRACK.rearZ)).concat([5,10.5,16].map(z=>matrix.clone().makeTranslation(TRACK.cornerX,(ROOM_CEILING+TRACK.height)/2,z)));},[]);
 return <><mesh name="gallery-track" geometry={geometry} castShadow receiveShadow userData={{shape:'continuous L',height:TRACK.height}}><meshStandardMaterial color="#333a3f" roughness={.55} metalness={.15}/></mesh>
 <instancedMesh name="gallery-track-suspensions" args={[undefined,undefined,rods.length]} onUpdate={m=>{rods.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;}}><cylinderGeometry args={[.018,.018,ROOM_CEILING-TRACK.height,12]}/><meshStandardMaterial color="#697177" metalness={.55} roughness={.45}/></instancedMesh></>;
}
// Keep the light/shadow topology stable across toggles. Turning shadows on/off
// recompiles every receiving material and blocks the first interaction. Intensity
// is the only animated value; the two small shadow maps stay allocated.
export function GalleryTrack({lightsOn}:{lightsOn:boolean}){
 const group=useRef<THREE.Group>(null),runtime=useSceneRuntime(),{invalidate}=useThree();
 const targets=useMemo(()=>GALLERY_HEADS.map(h=>{const target=new THREE.Object3D();target.name=`gallery-target:${h.id}`;target.position.fromArray(h.target);return target;}),[]);
 useEffect(()=>{markSceneMotion(runtime);invalidate();},[lightsOn,runtime,invalidate]);
 useFrame((_,dt)=>{let moving=false;group.current?.traverse(o=>{if(o instanceof THREE.SpotLight){const to=lightsOn?(o.userData.power as number):0;if(Math.abs(o.intensity-to)>.005){o.intensity=THREE.MathUtils.damp(o.intensity,to,12,Math.min(dt,.1));moving=true;}else o.intensity=to;}if(o instanceof THREE.Mesh&&o.name==='gallery-lens'){const m=o.material as THREE.MeshStandardMaterial;m.emissiveIntensity=lightsOn?2.4:0;m.color.set(lightsOn?'#fff9eb':'#647078');}});if(moving){markSceneMotion(runtime);invalidate();}});
 return <group ref={group} name="gallery-track-lighting"><TrackBody/>{GALLERY_HEADS.map((head,i)=>{
  const origin=new THREE.Vector3(...head.position),direction=new THREE.Vector3(...head.target).sub(origin).normalize(),rotation=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),direction);
  return <group key={head.id}><primitive object={targets[i]}/><group name="gallery-spot-fixture" userData={{id:head.id,wall:head.wall}} position={origin} quaternion={rotation}>
   <mesh position={[0,.09,0]}><cylinderGeometry args={[.075,.075,.18,20,1,true]}/><meshStandardMaterial color="#30383d" metalness={.1} roughness={.52}/></mesh>
   <mesh name="gallery-lens" position={[0,-.003,0]} rotation={[Math.PI/2,0,0]}><circleGeometry args={[.062,20]}/><meshStandardMaterial color="#fff9eb" emissive="#fff5da" emissiveIntensity={lightsOn?2.4:0} toneMapped={false}/></mesh>
   <mesh position={[0,.18,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.075,20]}/><meshStandardMaterial color="#30383d" metalness={.1} roughness={.52}/></mesh>
  </group><spotLight name={`Gallery accent ${i+1}`} userData={{id:head.id,wall:head.wall,power:head.power}} position={origin} target={targets[i]} color={LIGHT.galleryColor} intensity={0} angle={head.angle} penumbra={head.penumbra} decay={2} distance={16} castShadow={head.shadow} shadow-mapSize={[512,512]} shadow-camera-near={.4} shadow-camera-far={16} shadow-bias={-.00015} shadow-normalBias={.003} shadow-radius={1.5}/></group>;
 })}</group>;
}
