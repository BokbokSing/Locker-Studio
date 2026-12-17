import{useMemo}from'react';
import * as THREE from'three';
import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';

// Nine thin solid panes share one draw call. Their edges sit beneath the green
// frame, avoiding coplanar outlines and bright lines along the wall reveal.
export function StudioGlass({interactive,onWindow}:{interactive:boolean;onWindow:()=>void}){
 const data=useMemo(()=>{
  const xs=[[-3.32,-1.1575],[-1.0825,1.0825],[1.1575,3.32]],ys=[[-4.075,-1.4175],[-1.3425,1.3425],[1.4175,4.075]],pieces:THREE.BufferGeometry[]=[];
  for(const[a,b]of xs)for(const[c,d]of ys){
   const g=new THREE.BoxGeometry(b-a+.012,d-c+.012,.012),n=g.attributes.normal,colors:number[]=[];
   for(let i=0;i<n.count;i++){const col=new THREE.Color(Math.abs(n.getZ(i))>.9?'#f6faf9':'#8ea99c');colors.push(col.r,col.g,col.b);}
   g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.clearGroups();g.translate((a+b)/2,(c+d)/2,0);pieces.push(g);
  }
  const geometry=mergeGeometries(pieces,false)!;pieces.forEach(g=>g.dispose());
  const material=new THREE.MeshPhysicalMaterial({name:'Window / faint clear glass',color:'#ffffff',vertexColors:true,transparent:true,opacity:.028,roughness:.06,metalness:0,ior:1.5,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.3,depthWrite:false});
  // A restrained Fresnel alpha: nearly clear head-on, visible at grazing angles.
  // No full-screen transmission pass, daylight occlusion, or color conversion.
  material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
   float studioGlassEdge=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),4.0);
   diffuseColor.a*=1.0+1.8*studioGlassEdge;`);};
  material.customProgramCacheKey=()=> 'studio-window-fresnel-v1';
  return{geometry,material};
 },[]);
 return <mesh name="window-glass" position={[0,0,-.05]} geometry={data.geometry} material={data.material} userData={{panes:9,thickness:.012}} onClick={interactive?e=>{e.stopPropagation();onWindow();}:undefined} onPointerOver={interactive?()=>{document.body.style.cursor='pointer';}:undefined} onPointerOut={()=>{document.body.style.cursor='auto';}}/>;
}
