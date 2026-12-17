import{useEffect,useLayoutEffect,useMemo,useRef,type RefObject}from'react';import{useFrame,useThree}from'@react-three/fiber';import * as THREE from'three';import{RoundedBoxGeometry}from'three/addons/geometries/RoundedBoxGeometry.js';
import{SolidBox}from'./SolidBox';import{Tube}from'./InternshipProps';import{MAP_SIZE,CITY_BUILDINGS,PARKS,MAP_NODES,MAP_EDGES,type ParkData}from'./sound-map-data';
function roundedRect(w:number,h:number,r:number){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;}
export function MapWindowClip({root,compact,children}:{root:RefObject<THREE.Group|null>;compact:boolean;children:React.ReactNode}){
 const ref=useRef<THREE.Group>(null),{gl}=useThree(),planes=useMemo(()=>[new THREE.Plane(),new THREE.Plane(),new THREE.Plane(),new THREE.Plane()],[]),local=useMemo(()=>[new THREE.Plane(new THREE.Vector3(1,0,0),.672),new THREE.Plane(new THREE.Vector3(-1,0,0),.672),new THREE.Plane(new THREE.Vector3(0,1,0),1.074),new THREE.Plane(new THREE.Vector3(0,-1,0),1.074)],[]);
 useLayoutEffect(()=>{if(!ref.current)return;if(compact)gl.localClippingEnabled=true;const materials=new Set<THREE.Material>(),restore:(()=>void)[]=[];ref.current.traverse(o=>{const mesh=o as THREE.Mesh;if(!mesh.isMesh)return;
  if(compact)for(const mat of Array.isArray(mesh.material)?mesh.material:[mesh.material]){mat.clippingPlanes=planes;mat.clipShadows=true;mat.needsUpdate=true;materials.add(mat);}
  const original=mesh.raycast;mesh.raycast=function(raycaster,hits){let node:THREE.Object3D|null=this;while(node){if(!node.visible)return;node=node.parent;}const local:THREE.Intersection[]=[];original.call(this,raycaster,local);for(const hit of local){if(compact&&root.current){const p=root.current.worldToLocal(hit.point.clone());if(Math.abs(p.x)>.672||Math.abs(p.y)>1.074)continue;}hits.push(hit);}};restore.push(()=>{mesh.raycast=original;});
 });return()=>{materials.forEach(mat=>{mat.clippingPlanes=null;mat.needsUpdate=true;});restore.forEach(fn=>fn());};},[compact,gl,planes,root]);
 useFrame(()=>{if(!compact||!root.current)return;root.current.updateWorldMatrix(true,false);planes.forEach((p,i)=>p.copy(local[i]).applyMatrix4(root.current!.matrixWorld));});
 return <group ref={ref} name={compact?'map-local-window':'map-entire-city'}>{children}</group>;
}
function Buildings(){
 const mesh=useRef<THREE.InstancedMesh>(null),roofs=useRef<THREE.InstancedMesh>(null),shadows=useRef<THREE.InstancedMesh>(null),{invalidate}=useThree();
 const buildings=CITY_BUILDINGS;
 const geometry=useMemo(()=>new RoundedBoxGeometry(1,1,1,2,.055),[]),plane=useMemo(()=>new THREE.PlaneGeometry(1,1),[]);
 useLayoutEffect(()=>{const matrix=new THREE.Matrix4(),position=new THREE.Vector3(),scale=new THREE.Vector3(),rotation=new THREE.Quaternion(),color=new THREE.Color();buildings.forEach((b,i)=>{
  rotation.setFromAxisAngle(new THREE.Vector3(0,0,1),b.rot);position.set(b.x,b.y,.046+b.z/2);scale.set(b.w,b.h,b.z);matrix.compose(position,rotation,scale);mesh.current?.setMatrixAt(i,matrix);mesh.current?.setColorAt(i,color.set(i%3===0?'#e8e8e0':i%3===1?'#faf9f3':'#efeee7'));
  position.set(b.x-.012,b.y+.008,.047+b.z);scale.set(b.w*.54,b.h*.48,.008);matrix.compose(position,rotation,scale);roofs.current?.setMatrixAt(i,matrix);
  position.set(b.x+.018,b.y-.016,.039);scale.set(b.w+.022,b.h+.018,1);matrix.compose(position,rotation,scale);shadows.current?.setMatrixAt(i,matrix);
 });for(const ref of[mesh,roofs,shadows])if(ref.current){ref.current.instanceMatrix.needsUpdate=true;ref.current.computeBoundingSphere();}if(mesh.current?.instanceColor)mesh.current.instanceColor.needsUpdate=true;invalidate();},[buildings,invalidate]);
 useEffect(()=>()=>{geometry.dispose();plane.dispose();},[geometry,plane]);
 return <group name="sound-map-white-buildings" userData={{buildingCount:buildings.length}}><instancedMesh ref={shadows} args={[plane,undefined,buildings.length]}><meshBasicMaterial color="#697775" transparent opacity={.13} depthWrite={false}/></instancedMesh><instancedMesh ref={mesh} args={[geometry,undefined,buildings.length]} castShadow receiveShadow><meshStandardMaterial roughness={.88}/></instancedMesh><instancedMesh ref={roofs} args={[geometry,undefined,buildings.length]} castShadow><meshStandardMaterial color="#fcfbf5" roughness={.94}/></instancedMesh>

 </group>;
}
function Park({park,index}:{park:ParkData;index:number}){
 const shape=useMemo(()=>roundedRect(park.width,park.height,park.radius),[park.width,park.height,park.radius]);
 return <group name={`sound-map-park:${park.id}`} position={[park.x,park.y,.044]} userData={{freeWalking:true,entrance:park.entrance,trees:park.trees}}>
  <mesh receiveShadow><shapeGeometry args={[shape,12]}/><meshStandardMaterial color={['#bbd0a8','#b4cdb0','#c6d3ad','#b7cf9f','#c2d7ad','#b1d0b3','#cad9a3'][index]} roughness={.98} side={THREE.DoubleSide}/></mesh>
  <group scale={[1,1,.18]}><Tube points={[[park.gate.x-park.x,park.gate.y-park.y,.007],[-.055,-.070,.007],[-.075,.055,.007],[.035,.092,.007],[.109,.012,.007],[.070,-.075,.007],[-.055,-.070,.007]]} radius={.010} color="#dfdec5"/></group>

 </group>;
}
function ParkFurniture(){
 const trunks=useRef<THREE.InstancedMesh>(null),crowns=useRef<THREE.InstancedMesh>(null),leaves=useRef<THREE.InstancedMesh>(null),shadows=useRef<THREE.InstancedMesh>(null),seats=useRef<THREE.InstancedMesh>(null),legs=useRef<THREE.InstancedMesh>(null),{invalidate}=useThree();
 const trees=PARKS.flatMap(park=>park.trees.map((p,i)=>({x:park.x+p.x,y:park.y+p.y,i}))),benches=PARKS.flatMap(park=>park.benches.map(p=>({x:park.x+p.x,y:park.y+p.y})));
 useLayoutEffect(()=>{
  const matrix=new THREE.Matrix4(),position=new THREE.Vector3(),scale=new THREE.Vector3(),rotation=new THREE.Quaternion(),color=new THREE.Color();
  const put=(ref:typeof trunks,i:number,x:number,y:number,z:number,sx=1,sy=1,sz=1,rx=0)=>{position.set(x,y,z);scale.set(sx,sy,sz);rotation.setFromAxisAngle(new THREE.Vector3(1,0,0),rx);matrix.compose(position,rotation,scale);ref.current?.setMatrixAt(i,matrix);};
  trees.forEach((t,i)=>{put(trunks,i,t.x,t.y,.076,1,1,1,Math.PI/2);put(crowns,i,t.x,t.y,.119,1.05,.94,1.15);crowns.current?.setColorAt(i,color.set(t.i%2?'#88a67b':'#9ab785'));put(leaves,i,t.x-.018,t.y+.009,.103);put(shadows,i,t.x,t.y,.049);});
  benches.forEach((p,i)=>{[-1,0,1].forEach((n,j)=>put(seats,i*3+j,p.x,p.y+n*.009,.062,.069,.006,.008));[-1,1].forEach((n,j)=>put(legs,i*2+j,p.x+n*.025,p.y,.054,.005,.031,.018));});
  for(const ref of[trunks,crowns,leaves,shadows,seats,legs])if(ref.current){ref.current.instanceMatrix.needsUpdate=true;ref.current.computeBoundingSphere();}if(crowns.current?.instanceColor)crowns.current.instanceColor.needsUpdate=true;invalidate();
 },[invalidate]);
 return <group name="sound-map-batched-park-furniture">
  <instancedMesh ref={trunks} args={[undefined,undefined,trees.length]} castShadow><cylinderGeometry args={[.005,.007,.040,8]}/><meshStandardMaterial color="#b8ad8e" roughness={.95}/></instancedMesh>
  <instancedMesh ref={crowns} args={[undefined,undefined,trees.length]} castShadow><sphereGeometry args={[.032,16,12]}/><meshStandardMaterial roughness={.90}/></instancedMesh>
  <instancedMesh ref={leaves} args={[undefined,undefined,trees.length]} castShadow><sphereGeometry args={[.021,12,10]}/><meshStandardMaterial color="#9fb98c" roughness={.94}/></instancedMesh>
  <instancedMesh ref={shadows} args={[undefined,undefined,trees.length]}><circleGeometry args={[.041,20]}/><meshBasicMaterial color="#577353" transparent opacity={.12} depthWrite={false}/></instancedMesh>
  <instancedMesh ref={seats} args={[undefined,undefined,benches.length*3]}><boxGeometry/><meshStandardMaterial color="#ece3cc" roughness={.9}/></instancedMesh>
  <instancedMesh ref={legs} args={[undefined,undefined,benches.length*2]}><boxGeometry/><meshStandardMaterial color="#919b86" roughness={.94}/></instancedMesh>
 </group>;
}
function Streets(){return <group name="sound-map-streets">
 {MAP_EDGES.map(([ai,bi],i)=>{const a=MAP_NODES[ai],b=MAP_NODES[bi];return <mesh key={i} position={[(a.x+b.x)/2,(a.y+b.y)/2,.0355]} rotation={[0,0,Math.atan2(b.y-a.y,b.x-a.x)]} receiveShadow><planeGeometry args={[Math.hypot(b.x-a.x,b.y-a.y),.074]}/><meshStandardMaterial color="#d1d6d0" roughness={.97}/></mesh>;})}
 {PARKS.map(p=><mesh key={p.id} position={[(p.entrance.x+p.gate.x)/2,(p.entrance.y+p.gate.y)/2,.048]} rotation={[0,0,Math.atan2(p.gate.y-p.entrance.y,p.gate.x-p.entrance.x)]}><planeGeometry args={[Math.hypot(p.gate.x-p.entrance.x,p.gate.y-p.entrance.y)+.012,.044]}/><meshStandardMaterial color="#e4dfcb" roughness={.97}/></mesh>)}
 {[-1.23,-.02,1.22].flatMap((x,i)=>[-.55,.43].map((y,j)=><group key={`${x}:${y}`} position={[x+.066,y,.037]}>{Array.from({length:4},(_,n)=><mesh key={n} position={[(n-1.5)*.011,0,0]}><planeGeometry args={[.005,.052]}/><meshBasicMaterial color="#f6f4e9"/></mesh>)}{i===1&&j===1&&<mesh position={[-.066,.068,0]}><ringGeometry args={[.013,.016,20]}/><meshBasicMaterial color="#b7bfb4"/></mesh>}</group>))}
 </group>;}
function River(){const shape=useMemo(()=>{const s=new THREE.Shape();s.moveTo(-1.96,1.052);s.bezierCurveTo(-1.2,.95,-.8,1.088,-.1,1.015);s.bezierCurveTo(.6,.95,1.2,1.085,1.96,1.015);s.lineTo(1.96,.975);s.bezierCurveTo(1.2,1.04,.6,.915,-.1,.975);s.bezierCurveTo(-.8,1.047,-1.2,.916,-1.96,1.010);s.closePath();return s;},[]);return <group name="sound-map-riverside"><mesh position={[0,0,.037]}><shapeGeometry args={[shape,24]}/><meshStandardMaterial color="#c0d3cf" roughness={.87}/></mesh>{[-1.23,.65].map(x=><group key={x} position={[x,1.004,.047]}><SolidBox args={[.087,.113,.013]} radius={.003} castShadow><meshStandardMaterial color="#e9e8dd" roughness={.9}/></SolidBox>{[-1,1].map(side=><mesh key={side} position={[side*.036,0,.015]}><boxGeometry args={[.004,.118,.017]}/><meshStandardMaterial color="#f6f3e8" roughness={.85}/></mesh>)}</group>)}</group>;}
export function CityMapBoard({compact}:{compact:boolean}){return <>
 <SolidBox name="sound-map-board" args={[compact?MAP_SIZE.previewWidth:MAP_SIZE.width,MAP_SIZE.height,.056]} radius={.012} castShadow receiveShadow userData={{aspect:compact?MAP_SIZE.previewWidth/MAP_SIZE.height:16/9,view:compact?'local window':'whole city'}}><meshStandardMaterial color="#efeee7" roughness={.92}/></SolidBox>
 <mesh position={[0,0,.029]} receiveShadow><planeGeometry args={[compact?MAP_SIZE.previewWidth-.045:MAP_SIZE.width-.045,MAP_SIZE.height-.045]}/><meshStandardMaterial color="#f4f3ed" roughness={.96}/></mesh>
 </>;}
export function CityMapArtwork(){return <><Streets/><River/><Buildings/>{PARKS.map((park,index)=><Park key={park.id} park={park} index={index}/>)}<ParkFurniture/></>;}
