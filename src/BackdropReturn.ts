import{useMemo,useCallback}from'react';import{useThree,type ThreeEvent}from'@react-three/fiber';import * as THREE from'three';
const surfaces=new Set(['rear-wall-solid','room-ceiling','window-surround-solid','oak-floor']);
export function useBackdropReturn(onBack:(event:ThreeEvent<MouseEvent>)=>void){
 const scene=useThree(s=>s.scene),raycaster=useMemo(()=>new THREE.Raycaster(),[]);
 return useCallback((event:ThreeEvent<MouseEvent>)=>{
  if(event.delta>6||!surfaces.has(event.object.name))return;
  // Only return if the foremost visible surface really is a wall/floor. A
  // non-interactive mug, paper or frame must still occlude the background.
  raycaster.ray.copy(event.ray);const first=raycaster.intersectObjects(scene.children,true).find(hit=>{
   const mesh=hit.object as THREE.Mesh;if(!mesh.isMesh)return false;let node:THREE.Object3D|null=mesh;while(node){if(!node.visible)return false;node=node.parent;}
   const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];return materials.some(m=>m.visible&&m.colorWrite&&(!m.transparent||m.opacity>.05));
  });
  if(!first||!surfaces.has(first.object.name))return;event.stopPropagation();onBack(event);
 },[scene,raycaster,onBack]);
}
