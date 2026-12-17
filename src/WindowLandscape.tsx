import {useProgressiveTexture} from './useProgressiveTexture';
import{MatureCanopy}from'./MatureCanopy';
import{useEffect,useMemo,useRef,useLayoutEffect}from'react';import{useTexture}from'@react-three/drei';import * as THREE from'three';import{usePlantLeaves}from'./PlantLeaves';import{ROOM_FLOOR,WINDOW}from'./scene-layout';
export function WindowLandscape({animate,detail=false}:{animate:boolean;detail?:boolean}){
 const source=useProgressiveTexture('/assets/garden/studio_garden.webp',detail),leaves=usePlantLeaves();
 const texture=useMemo(()=>{const t=source.clone();t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;return t;},[source]);
 useEffect(()=>()=>texture.dispose(),[texture]);

 return <group name="window-outdoor-garden">
  <mesh name="window-garden-panorama" position={[0,-1.5,-10]} rotation={[0,Math.PI*1.48,0]} raycast={()=>null}><sphereGeometry args={[45,48,28]}/><meshBasicMaterial map={texture} side={THREE.BackSide} toneMapped={false} fog={false}/></mesh>

  <GardenUnderstory geometry={leaves.geometry} material={leaves.material}/>
  <MatureCanopy animate={animate}/>
 </group>;
}

// Irregular groups of real leaves break up the near ground; the photograph is
// reserved for distance, rather than stretched across a large green plane.
function GardenUnderstory({geometry,material}:{geometry:THREE.BufferGeometry;material:THREE.Material}){
 const ref=useRef<THREE.InstancedMesh>(null);
 useLayoutEffect(()=>{const root=ref.current;if(!root)return;const points=[[-3.6,-2.8,2.6],[-2.1,-3.4,3.2],[-.65,-3.0,2.9],[.8,-3.5,2.5],[2.5,-2.9,3.4],[3.9,-4.0,2.8],[-3.2,-5.2,3.1],[-1.6,-6.0,3.7],[1.4,-6.1,3.4],[3.3,-6.9,3.8]],matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),scale=new THREE.Vector3(),position=new THREE.Vector3();points.forEach(([x,z,s],i)=>{position.set(x,ROOM_FLOOR-WINDOW.centerY+.20,z);q.setFromEuler(new THREE.Euler((i%3-1)*.09,i*2.31,(i%2-.5)*.13));scale.set(s,s*(.8+(i%3)*.10),s);matrix.compose(position,q,scale);root.setMatrixAt(i,matrix);});root.instanceMatrix.needsUpdate=true;root.computeBoundingSphere();},[]);
 return <instancedMesh ref={ref} name="garden-understory" args={[geometry,material,10]} receiveShadow dispose={null} raycast={()=>null}/>;
}
