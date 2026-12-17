import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from '@react-three/drei';
import { SHELL } from './scene-layout';
type Vector=[number,number,number];
export type BoxPart={position:Vector;size:Vector};
const unitBox=new THREE.BoxGeometry(1,1,1);
const screwHead=new THREE.CylinderGeometry(.022,.022,.013,12);
const screwSlot=new THREE.BoxGeometry(.028,.003,.004);
const hingePlate=new THREE.BoxGeometry(.032,.15,.047);
const hingePin=new THREE.CylinderGeometry(.014,.014,.15,10);
function writeInstances(mesh:THREE.InstancedMesh,positions:Vector[],rotation:Vector=[0,0,0],sizes?:Vector[]){
 const matrix=new THREE.Matrix4(),quaternion=new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation));
 positions.forEach((p,i)=>{matrix.compose(new THREE.Vector3(...p),quaternion,new THREE.Vector3(...(sizes?.[i]??[1,1,1])));mesh.setMatrixAt(i,matrix);});mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
}
export function CabinetFrame({parts,color}:{parts:BoxPart[];color:THREE.Color}){
 const ref=useRef<THREE.InstancedMesh>(null);
 useLayoutEffect(()=>{if(ref.current)writeInstances(ref.current,parts.map(p=>p.position),[0,0,0],parts.map(p=>p.size));},[parts]);
 return <instancedMesh ref={ref} args={[unitBox,undefined,parts.length]} castShadow receiveShadow><meshPhysicalMaterial color={color} metalness={.05} roughness={.73} clearcoat={.03} envMapIntensity={.35}/></instancedMesh>;
}
const screws:Vector[]=[[SHELL.width/2,1.357,.037],[.18,-.50,.048],[.18,-1.20,.048]];
export function DoorScrews(){
 const heads=useRef<THREE.InstancedMesh>(null),slots=useRef<THREE.InstancedMesh>(null);
 useLayoutEffect(()=>{if(heads.current)writeInstances(heads.current,screws,[Math.PI/2,0,0]);if(slots.current)writeInstances(slots.current,screws.map(([x,y,z])=>[x,y,z+.01]),[0,0,.3]);},[]);
 return <><instancedMesh ref={heads} args={[screwHead,undefined,3]}><meshStandardMaterial color="#b9c3d0" metalness={.9} roughness={.25}/></instancedMesh><instancedMesh ref={slots} args={[screwSlot,undefined,3]}><meshStandardMaterial color="#4d4c43"/></instancedMesh></>;
}
const hinges:Vector[]=[-1.30,.03,1.30].map(y=>[SHELL.width/2+.002,y,SHELL.frontZ-.01]);
export function CabinetHinges({color}:{color:THREE.Color}){
 const plates=useRef<THREE.InstancedMesh>(null),pins=useRef<THREE.InstancedMesh>(null);
 useLayoutEffect(()=>{if(plates.current)writeInstances(plates.current,hinges);if(pins.current)writeInstances(pins.current,hinges);},[]);
 return <><instancedMesh ref={plates} args={[hingePlate,undefined,3]}><meshStandardMaterial color={color} metalness={0} roughness={.5}/></instancedMesh><instancedMesh ref={pins} args={[hingePin,undefined,3]}><meshStandardMaterial color="#89938d" metalness={.73} roughness={.45}/></instancedMesh></>;
}

// All three vents and four returns share geometry and material on each door.
// Their local transforms remain children of the real hinge, including ray hits.
export function DoorMetalwork({color}:{color:string}){
 const vents=useRef<THREE.InstancedMesh>(null),folds=useRef<THREE.InstancedMesh>(null);
 useLayoutEffect(()=>{
  if(vents.current)writeInstances(vents.current,[.70,.56,.42].map(y=>[SHELL.width/2,y+.034,.037]));
  const parts:BoxPart[]=[-1,1].flatMap(side=>[
   {position:[SHELL.width/2+side*(SHELL.width/2-.025),0,-.028],size:[.018,SHELL.height-.045,.063]},
   {position:[SHELL.width/2,side*(SHELL.height/2-.025),-.028],size:[SHELL.width-.055,.018,.063]}
  ]);
  if(folds.current)writeInstances(folds.current,parts.map(p=>p.position),[0,0,0],parts.map(p=>p.size));
 },[]);
 return <>
  <instancedMesh ref={vents} args={[undefined,undefined,3]} castShadow receiveShadow><RoundedBoxGeometry args={[1,.087,.058]} radius={.019} smoothness={4}/><meshPhysicalMaterial color={color} roughness={.42} metalness={0} clearcoat={.23} clearcoatRoughness={.48}/></instancedMesh>
  <instancedMesh ref={folds} args={[unitBox,undefined,4]} castShadow><meshPhysicalMaterial color={color} metalness={0} roughness={.57} clearcoat={.15}/></instancedMesh>
 </>;
}
