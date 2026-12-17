import{useMemo}from'react';import{useGLTF,useTexture}from'@react-three/drei';import * as THREE from'three';
export function usePlantLeaves(){
 const{scene}=useGLTF('/assets/garden/leaves.glb');const[map,normalMap,roughnessMap]=useTexture(['/assets/garden/leaves.webp','/assets/garden/leaves-normal.webp','/assets/garden/leaves-rough.webp']);
 return useMemo(()=>{let geometry:THREE.BufferGeometry|undefined;scene.traverse(o=>{if((o as THREE.Mesh).isMesh)geometry=(o as THREE.Mesh).geometry;});
  map.colorSpace=THREE.SRGBColorSpace;normalMap.colorSpace=roughnessMap.colorSpace=THREE.NoColorSpace;map.anisotropy=4;
  const material=new THREE.MeshStandardMaterial({name:'Photographed living leaves',map,normalMap,normalScale:new THREE.Vector2(.30,.30),roughnessMap,roughness:.72,metalness:0,side:THREE.DoubleSide,alphaTest:.48,envMapIntensity:1.3,emissive:'#26391c',emissiveIntensity:.12});
  return{geometry:geometry!,material};
 },[scene,map,normalMap,roughnessMap]);
}
