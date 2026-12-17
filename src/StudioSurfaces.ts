import{useMemo}from'react';import * as THREE from'three';
// An unjointed timber sill, independent of the floor's plank layout.
export function useSillWood(){return useMemo(()=>{
 const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d')!,d=x.createImageData(512,64);
 for(let y=0;y<64;y++)for(let z=0;z<512;z++){const k=y+Math.sin(z*.017)*1.7+Math.sin(z*.047)*.4,g=Math.sin(k*.9)*3+Math.sin(k*2.3)*1.8+Math.sin(k*.12)*4,i=(y*512+z)*4;d.data[i]=100+g;d.data[i+1]=91+g;d.data[i+2]=79+g;d.data[i+3]=255;}
 x.putImageData(d,0,0);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
 return new THREE.MeshPhysicalMaterial({name:'Smoked oak / solid window sill',map,roughness:.64,metalness:0,clearcoat:.09,clearcoatRoughness:.5,envMapIntensity:.75});
},[]);}
