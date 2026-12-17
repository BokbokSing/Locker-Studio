import{useEffect,useMemo,useRef}from'react';import{useThree}from'@react-three/fiber';import{useTexture}from'@react-three/drei';import * as THREE from'three';import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';import{useSceneRuntime}from'./scene-runtime';
function seeded(){let n=83291;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function leafGeometry(){
 const p:number[]=[],uv:number[]=[],index:number[]=[];
 // A folded, gently cupped broad leaf: real geometry, so its silhouette is also
 // the solar shadow silhouette. Three columns retain a subtle central ridge.
 for(let i=0;i<=8;i++){const t=i/8,w=Math.pow(Math.sin(Math.PI*t),.82)*.27;for(const side of[-1,0,1]){p.push(side*w,t,Math.sin(Math.PI*t)*(.075+(side===0?.045:0)));uv.push(.244+side*w*.63,.44+t*.53);}}
 for(let i=0;i<8;i++)for(let j=0;j<2;j++){const a=i*3+j;index.push(a,a+1,a+3,a+1,a+4,a+3);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g;
}
function build(){
 const random=seeded(),branches:THREE.BufferGeometry[]=[],matrices:THREE.Matrix4[]=[],colors:THREE.Color[]=[],v=new THREE.Vector3(),q=new THREE.Quaternion();
 const tube=(a:THREE.Vector3,b:THREE.Vector3,r:number,bend=.2)=>{const c=a.clone().lerp(b,.46).add(new THREE.Vector3(0,bend,.2)),curve=new THREE.QuadraticBezierCurve3(a,c,b),g=new THREE.TubeGeometry(curve,10,r,6,false);branches.push(g);return curve;};
 // The trunk remains left of the clear window. Curved limbs enter from above
 // and the side; there are no freestanding pole-like trunks in the aperture.
 tube(new THREE.Vector3(-6.7,-6.0,-7.2),new THREE.Vector3(-5.6,5.2,-7.8),.23,.3);
 const ends=[[-3.2,2.3,-5.9],[-1.3,3.4,-6.9],[.9,3.8,-7.6],[3.2,2.9,-7.4],[-2.4,.7,-6.1],[.1,1.4,-6.9],[2.7,.3,-7.1],[-.8,4.9,-8.1],[3.7,4.7,-8.3]];
 ends.forEach((end,i)=>{const from=new THREE.Vector3(-5.7,3.8+i*.13,-7.7),tip=new THREE.Vector3(...end),limb=tube(from,tip,.025+(i%3)*.009,.4);
  for(let j=0;j<7;j++){
   const base=limb.getPoint(.34+j*.10),twigEnd=base.clone().add(new THREE.Vector3((random()-.35)*1.3,(random()-.35)*1.4,(random()-.5)*1.6));tube(base,twigEnd,.007,.12);
   for(let k=0;k<12;k++){
    const a=random()*Math.PI*2,r=Math.sqrt(random()),height=(random()-.5)*.86;
    v.copy(twigEnd).add(new THREE.Vector3(Math.cos(a)*r*.83,height,Math.sin(a)*r*.70));
    q.setFromEuler(new THREE.Euler((random()-.5)*2.2,random()*Math.PI*2,(random()-.5)*2.8));const length=.18+random()*.17;
    matrices.push(new THREE.Matrix4().compose(v,q,new THREE.Vector3(length,length,length)));
    colors.push(new THREE.Color().setHSL(.20+random()*.035,.08+random()*.10,.68+random()*.16));
   }
  }
 });
 const wood=mergeGeometries(branches)!;branches.forEach(g=>g.dispose());return{wood,leaf:leafGeometry(),matrices,colors};
}
export function MatureCanopy({animate}:{animate:boolean}){
 const [map,normalMap,roughnessMap]=useTexture(['/assets/garden/leaves.webp','/assets/garden/leaves-normal.webp','/assets/garden/leaves-rough.webp']);map.colorSpace=THREE.SRGBColorSpace;normalMap.colorSpace=roughnessMap.colorSpace=THREE.NoColorSpace;
 const data=useMemo(build,[]),mesh=useRef<THREE.InstancedMesh>(null),root=useRef<THREE.Group>(null),runtime=useSceneRuntime(),{invalidate}=useThree();
 useEffect(()=>{const m=mesh.current;if(!m)return;data.matrices.forEach((matrix,i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,data.colors[i]);});m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();runtime.shadowDirty=true;invalidate();},[data,runtime,invalidate]);
 useEffect(()=>{if(!animate)return;let phase=0;const timer=window.setInterval(()=>{if(!root.current||document.hidden||!runtime.warmupDone||performance.now()<runtime.motionUntil)return;phase+=.12;root.current.rotation.z=Math.sin(phase)*.003;runtime.shadowDirty=true;invalidate();},1200);return()=>clearInterval(timer);},[animate,runtime,invalidate]);
 useEffect(()=>()=>{data.wood.dispose();data.leaf.dispose();},[data]);
 return <group ref={root} name="outdoor-mature-canopy"><mesh name="mature-tree-branches" geometry={data.wood} castShadow receiveShadow><meshStandardMaterial color="#68604c" roughness={.94}/></mesh><instancedMesh name="mature-tree-leaves" ref={mesh} args={[data.leaf,undefined,data.matrices.length]} castShadow receiveShadow><meshStandardMaterial color="white" map={map} normalMap={normalMap} normalScale={new THREE.Vector2(.16,.16)} roughnessMap={roughnessMap} roughness={.85} alphaTest={.48} metalness={0} side={THREE.DoubleSide} emissive="#26351b" emissiveIntensity={.10}/></instancedMesh></group>;
}
