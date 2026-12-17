import {useEffect,useRef,useState} from 'react';
import {useTexture} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {displayImage} from './display-images';
export function useProgressiveTexture(url:string,detail:boolean){
 const preview=displayImage(url),base=useTexture(preview),owned=useRef<{url:string;map:THREE.Texture}|null>(null),[version,setVersion]=useState(0),invalidate=useThree(s=>s.invalidate);
 useEffect(()=>()=>{owned.current?.map.dispose();owned.current=null;},[url]);
 useEffect(()=>{if(!detail||preview===url||owned.current?.url===url)return;let alive=true;const loader=new THREE.TextureLoader();loader.load(url,map=>{if(!alive){map.dispose();return;}map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;owned.current={url,map};setVersion(n=>n+1);invalidate();},undefined,()=>{});return()=>{alive=false;};},[url,preview,detail,invalidate]);
 void version;return owned.current?.url===url?owned.current.map:base;
}
