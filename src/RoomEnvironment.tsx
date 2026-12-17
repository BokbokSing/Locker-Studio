import{STUDIO_LIGHTING as LIGHT}from'./studio-lighting';
import {useEffect,useMemo} from 'react';
import {useLoader,useThree} from '@react-three/fiber';
import {Environment} from '@react-three/drei';
import * as THREE from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {softwareRenderer} from './render-quality';

// Keep the HDR's useful broad reflection shapes but remove its indoor amber
// cast. This is neutral reflection/fill, not simulated wall-aware GI.
export function RoomEnvironment(){
 const gl=useThree(s=>s.gl),small=useMemo(()=>softwareRenderer(gl)||window.innerWidth<700,[gl]);
 const source=useLoader(HDRLoader,small?'/assets/lighting/lebombo_512.hdr':'/assets/lighting/lebombo_1k.hdr');
 const texture=useMemo(()=>{
  const image=source.image as {data:Uint16Array;width:number;height:number},data=new Uint16Array(image.data.length);
  for(let i=0;i<data.length;i+=4){const y=.2126*THREE.DataUtils.fromHalfFloat(image.data[i])+.7152*THREE.DataUtils.fromHalfFloat(image.data[i+1])+.0722*THREE.DataUtils.fromHalfFloat(image.data[i+2]);
   data[i]=THREE.DataUtils.toHalfFloat(y*.995);data[i+1]=THREE.DataUtils.toHalfFloat(y);data[i+2]=THREE.DataUtils.toHalfFloat(y*1.015);data[i+3]=image.data[i+3];}
  const map=new THREE.DataTexture(data,image.width,image.height,THREE.RGBAFormat,THREE.HalfFloatType);map.mapping=THREE.EquirectangularReflectionMapping;map.colorSpace=THREE.LinearSRGBColorSpace;map.flipY=source.flipY;map.needsUpdate=true;map.name='Neutral daylight studio reflection';return map;
 },[source]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <Environment map={texture} environmentIntensity={LIGHT.environment} environmentRotation={[0,Math.PI*.68,0]}/>;
}
