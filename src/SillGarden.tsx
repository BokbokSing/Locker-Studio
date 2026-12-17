import{ContactPatch}from'./ContactPatch';
import{useEffect,useMemo,useRef}from'react';import{useFrame,useThree}from'@react-three/fiber';import * as THREE from'three';
import{useGardenCare}from'./GardenCare';import{usePlantLeaves}from'./PlantLeaves';import{WINDOW}from'./scene-layout';import{markSceneMotion,useSceneRuntime}from'./scene-runtime';
export const SILL_PLANTS=[{x:-2.50,z:.68,scale:1.65,color:'#bd8b70'},{x:-1.48,z:.71,scale:.95,color:'#e8eee7'},{x:2.12,z:.65,scale:1.30,color:'#829b88'}];
export const CAN_TIP=new THREE.Vector3(-.95,.58,0);
const surface=WINDOW.sillY+.07-WINDOW.centerY,rest=new THREE.Vector3(.35,surface,.68),held=new THREE.Vector3(.85,surface+1.55,1.25);
const smooth=(v:number)=>{const t=THREE.MathUtils.clamp(v,0,1);return t*t*(3-2*t);};
function WateringCan(){
 const spout=useMemo(()=>new THREE.CatmullRomCurve3([new THREE.Vector3(-.22,.17,0),new THREE.Vector3(-.48,.34,0),CAN_TIP.clone()]),[]);
 const body=useMemo(()=>new THREE.LatheGeometry([[0,0],[.19,0],[.27,.025],[.31,.15],[.31,.35],[.27,.48],[.20,.52],[.18,.52],[.18,.49],[.24,.44],[.26,.34],[.26,.14],[.19,.065],[0,.065]].map(([r,y])=>new THREE.Vector2(r,y)),56),[]);
 return <group name="watering-can-model">
  <mesh name="sculptural-can-body" geometry={body} scale={[1,1,.62]} castShadow receiveShadow><meshPhysicalMaterial color="#a7c4b2" metalness={0} roughness={.43} clearcoat={.17} clearcoatRoughness={.4}/></mesh>
  <mesh name="sculptural-can-handle" position={[.21,.48,0]} castShadow receiveShadow><torusGeometry args={[.29,.038,12,64]}/><meshPhysicalMaterial color="#8eae9b" metalness={0} roughness={.43} clearcoat={.17}/></mesh>
  <mesh name="sculptural-can-spout" castShadow><tubeGeometry args={[spout,32,.022,12,false]}/><meshStandardMaterial color="#cbd3ce" metalness={.90} roughness={.28}/></mesh>
  <mesh position={[0,.495,0]} rotation={[-Math.PI/2,0,0]} scale={[1,.62,1]}><circleGeometry args={[.18,40]}/><meshStandardMaterial color="#344c40" roughness={.28}/></mesh>
 </group>;
}
export function SillGarden({interactive,onFocus}:{interactive:boolean;onFocus:()=>void}){
 const care=useGardenCare(),leaves=usePlantLeaves(),runtime=useSceneRuntime(),{invalidate}=useThree();
 const can=useRef<THREE.Group>(null),stream=useRef<THREE.Mesh>(null),drops=useRef<THREE.InstancedMesh>(null),leafGroups=useRef<(THREE.Group|null)[]>([]),clock=useRef({start:0,wet:false,finished:false});
 const pot=useMemo(()=>new THREE.LatheGeometry([[.15,0],[.23,.025],[.265,.32],[.278,.34],[.255,.35],[.235,.32],[.19,.06],[.15,.05]].map(([r,y])=>new THREE.Vector2(r,y)),40),[]);
 const scratch=useMemo(()=>({position:new THREE.Vector3(),tip:new THREE.Vector3(),end:new THREE.Vector3(),mid:new THREE.Vector3(),direction:new THREE.Vector3(),quaternion:new THREE.Quaternion(),matrix:new THREE.Matrix4(),unit:new THREE.Vector3(1,1,1)}),[]);
 useEffect(()=>{clock.current={start:performance.now(),wet:false,finished:false};markSceneMotion(runtime,true,true);invalidate();},[care.mode,care.plant,runtime,invalidate]);
 useFrame((_,delta)=>{
  if(!can.current)return;const s=scratch,record=clock.current,t=(performance.now()-record.start)/3200;
  let angle=0,water=false;s.position.copy(care.mode==='idle'?rest:held);
  if(care.mode==='pouring'&&care.plant!==null){
   const plant=SILL_PLANTS[care.plant],pour=new THREE.Vector3(plant.x+1.11,surface+1.15,plant.z+.10);
   if(t<.25)s.position.lerpVectors(held,pour,smooth(t/.25));else if(t<.70)s.position.copy(pour);else s.position.lerpVectors(pour,rest,smooth((t-.70)/.30));
   angle=.60*smooth((t-.20)/.13)*(1-smooth((t-.62)/.13));water=t>.32&&t<.68;
   if(t>.64&&!record.wet){record.wet=true;care.wet(care.plant);}
   if(t>=1&&!record.finished){record.finished=true;queueMicrotask(care.finish);}
   leafGroups.current.forEach((g,i)=>{if(g)g.rotation.z=i===care.plant?Math.sin(t*22)*.035*Math.sin(Math.PI*Math.min(t,1)):0;});
  }else leafGroups.current.forEach(g=>{if(g)g.rotation.z=0;});
  const distance=can.current.position.distanceTo(s.position)+Math.abs(can.current.rotation.z-angle);
  if(care.mode==='pouring'||distance>.0002){const alpha=1-Math.exp(-10*Math.min(delta,.1));can.current.position.lerp(s.position,alpha);can.current.rotation.z=THREE.MathUtils.lerp(can.current.rotation.z,angle,alpha);markSceneMotion(runtime,true,true);invalidate();}
  else{can.current.position.copy(s.position);can.current.rotation.z=angle;}
  if(stream.current&&drops.current){stream.current.visible=drops.current.visible=water;
   if(water&&care.plant!==null){s.tip.copy(CAN_TIP).applyEuler(can.current.rotation).add(can.current.position);s.end.set(SILL_PLANTS[care.plant].x+.02,surface+.32,SILL_PLANTS[care.plant].z);s.direction.subVectors(s.tip,s.end);s.mid.addVectors(s.tip,s.end).multiplyScalar(.5);stream.current.position.copy(s.mid);stream.current.scale.set(1,s.direction.length(),1);stream.current.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),s.direction.normalize());
    for(let i=0;i<6;i++){const f=(t*3+i/6)%1;s.position.lerpVectors(s.tip,s.end,f);s.position.x+=Math.sin(i*3+t*35)*.014;s.matrix.compose(s.position,s.quaternion,s.unit);drops.current.setMatrixAt(i,s.matrix);}drops.current.instanceMatrix.needsUpdate=true;}
  }
 });
 const cursor=(over:boolean)=>{document.body.style.cursor=over?'pointer':'auto';};
 return <group name="windowsill-garden">
  {SILL_PLANTS.map((plant,i)=><group key={i} name={`sill-plant:${i}`} position={[plant.x,surface,plant.z]} onClick={interactive?e=>{e.stopPropagation();onFocus();care.choose(i);}:undefined} onPointerOver={interactive?e=>{e.stopPropagation();cursor(true);}:undefined} onPointerOut={()=>cursor(false)}>
   <group position={[0,.0005,0]}><ContactPatch size={[.32,.32]}/></group>
   <mesh geometry={pot} castShadow receiveShadow><meshPhysicalMaterial color={plant.color} metalness={0} roughness={i===0?.80:.48} clearcoat={i===0?0:.12}/></mesh>
   <mesh name={`plant-soil:${i}`} position={[0,.318,0]} rotation={[-Math.PI/2,0,0]} receiveShadow><circleGeometry args={[.233,40]}/><meshStandardMaterial color={Date.now()-care.wateredAt[i]<300000?'#2d2820':'#60513d'} roughness={Date.now()-care.wateredAt[i]<300000?.64:.98}/></mesh>
   <group ref={g=>{leafGroups.current[i]=g;}} position={[0,.32,0]} rotation={[0,i*2.1,0]} scale={[plant.scale,plant.scale,plant.scale*.80]}>
    <mesh name={`plant-leaves:${i}`} geometry={leaves.geometry} material={leaves.material} castShadow receiveShadow dispose={null}/>
   </group>
  </group>)}
  <group ref={can} name="watering-can" position={rest} onClick={interactive?e=>{e.stopPropagation();onFocus();if(care.mode==='idle')care.pick();else if(care.mode==='holding')care.putDown();}:undefined} onPointerOver={interactive?()=>cursor(true):undefined} onPointerOut={()=>cursor(false)}><WateringCan/></group>
  <mesh ref={stream} name="watering-stream" visible={false} raycast={()=>null}><cylinderGeometry args={[.012,.018,1,8]}/><meshPhysicalMaterial color="#b7d8e6" transparent opacity={.68} roughness={.17} metalness={0} depthWrite={false}/></mesh>
  <instancedMesh ref={drops} name="watering-drops" args={[undefined,undefined,6]} visible={false} raycast={()=>null}><sphereGeometry args={[.018,8,6]}/><meshBasicMaterial color="#d7eef7" transparent opacity={.8} depthWrite={false}/></instancedMesh>
 </group>;
}
