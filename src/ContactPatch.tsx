import {useMemo} from 'react';
import * as THREE from 'three';
let patch:THREE.CanvasTexture|undefined;
function contactMap(){
 if(patch)return patch;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d')!;
 const g=x.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'rgba(0,0,0,.48)');g.addColorStop(.5,'rgba(0,0,0,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return patch=new THREE.CanvasTexture(c);
}
// Small ambient-contact supplement only; direct shadows come from the sun.
// Most of this patch is hidden by the touching foot, never a broad AO halo.
export function ContactPatch({size}:{size:[number,number]}){const map=useMemo(contactMap,[]);return <mesh name="local-contact" rotation={[-Math.PI/2,0,0]} raycast={()=>null}><planeGeometry args={size}/><meshBasicMaterial map={map} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-2} toneMapped={false}/></mesh>;}
