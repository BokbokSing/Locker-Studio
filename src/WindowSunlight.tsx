import{STUDIO_LIGHTING as LIGHT}from'./studio-lighting';
import{useMemo}from'react';import{useThree}from'@react-three/fiber';import * as THREE from'three';import{softwareRenderer}from'./render-quality';
export const SUN_DIRECTION=new THREE.Vector3(...LIGHT.sunTarget).sub(new THREE.Vector3(...LIGHT.sunPosition)).normalize();
// Actual parallel daylight from outside the left wall, through the modelled
// aperture. Walls/frames cast; clear panes intentionally do not block this key.
export function WindowSunlight({animate:_animate,mobile=false}:{animate:boolean;mobile?:boolean}){
 const{gl,size}=useThree(),lightweight=softwareRenderer(gl)||mobile||size.width<700;
 const target=useMemo(()=>{const t=new THREE.Object3D();t.position.fromArray(LIGHT.sunTarget);return t;},[]);
 return <><primitive object={target}/><directionalLight name="Window daylight" position={LIGHT.sunPosition} target={target} color="#fff9f0" intensity={LIGHT.sun} castShadow shadow-mapSize={lightweight?[1024,1024]:[2048,2048]} shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={14} shadow-camera-bottom={-13} shadow-camera-near={LIGHT.shadowNear} shadow-camera-far={LIGHT.shadowFar} shadow-bias={-.00006} shadow-normalBias={.005} shadow-radius={LIGHT.shadowRadius1K*(lightweight?1:2)}/></>;
}
