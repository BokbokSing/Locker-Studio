import {useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {CartoonInstrument} from './MusicInstruments';
import {useMusic} from './SoulSymphony';
import {visibleMeshRaycast} from './map-raycast';

const COLORS=['#f6d345','#fa7190','#3dc9e8','#b49aea','#49d5af','#ff9d55','#e65fc0'];
const NAMES=['do','re','mi','fa','sol','la','si'];
export const SAX_REST={scale:3.70,leftWall:-.764,shelfTop:-.6825,mapFront:-.51,clearance:.008} as const;
function BellNotes(){
 const {engine}=useMusic(),ref=useRef<THREE.Group>(null);
 const mouth=useMemo(()=>new THREE.Vector3(0,.040,0).applyEuler(new THREE.Euler(1,0,-.15)).add(new THREE.Vector3(.073,-.046,.065)).applyAxisAngle(new THREE.Vector3(0,0,1),-.10),[]);
 useFrame(()=>{ref.current?.children.forEach((o,i)=>{
  const note=engine.state.saxNotes[i],age=note?(performance.now()-note.at)/1000:2;
  o.visible=age>=0&&age<1.4;if(!o.visible||!note)return;
  const t=age/1.4;o.position.copy(mouth).add(new THREE.Vector3(Math.sin(t*3+note.index)*.04,t*.27,t*.23));o.rotation.z=Math.sin(t*4+note.id)*.16;
  o.scale.setScalar(Math.min(1,t*8)*(1-t*t));
  o.traverse(child=>{if(child instanceof THREE.Mesh)(child.material as THREE.MeshStandardMaterial).color.set(COLORS[note.index]);});o.userData={syllable:NAMES[note.index],note:note.id,age};
 });});
 return <group ref={ref} name="sax-bell-notes">{Array.from({length:8},(_,i)=><group key={i} visible={false}>
  <mesh rotation={[Math.PI/2,0,-.28]} raycast={()=>{}}><cylinderGeometry args={[.017,.017,.008,18]}/><meshPhysicalMaterial roughness={.38} clearcoat={.3}/></mesh>
  <mesh position={[.014,.028,0]} raycast={()=>{}}><cylinderGeometry args={[.003,.003,.06,8]}/><meshStandardMaterial roughness={.45}/></mesh>
  <mesh position={[.028,.052,.002]} rotation={[0,0,-.55]} raycast={()=>{}}><capsuleGeometry args={[.004,.030,3,8]}/><meshStandardMaterial roughness={.45}/></mesh>
 </group>)}</group>;
}
export function PlayableSax({interactive}:{interactive:boolean}){
 const {engine}=useMusic(),info=useMemo(()=>({notes:NAMES,engine}),[engine]),root=useRef<THREE.Group>(null),body=useRef<THREE.Group>(null),{invalidate}=useThree();
 useLayoutEffect(()=>{
  const g=root.current,model=body.current;if(!g||!model||!g.parent)return;
  g.position.set(0,0,0);g.updateWorldMatrix(true,true);
  const box=new THREE.Box3(),point=new THREE.Vector3(),inverse=g.parent.matrixWorld.clone().invert();
  model.traverse(o=>{if(!(o instanceof THREE.Mesh))return;const positions=o.geometry.attributes.position;if(!positions)return;
   const matrix=new THREE.Matrix4().multiplyMatrices(inverse,o.matrixWorld);
   for(let i=0;i<positions.count;i++)box.expandByPoint(point.fromBufferAttribute(positions,i).applyMatrix4(matrix));
  });
  // Rest on the shelf and lean toward the left side. Keep the complete body
  // in front of the miniature's relief, rather than intersecting its buildings.
  g.position.set(SAX_REST.leftWall+SAX_REST.clearance-box.min.x,SAX_REST.shelfTop+SAX_REST.clearance-box.min.y,SAX_REST.mapFront-box.min.z);
  box.translate(g.position);g.userData.restingBounds={min:box.min.toArray(),max:box.max.toArray()};g.userData.scaleRatio=2;g.userData.restingAgainst='left side';g.updateWorldMatrix(true,true);invalidate();
 },[invalidate]);
 return <group ref={root} name="cabinet-playable-sax" rotation={[-.12,.35,-.20]} scale={SAX_REST.scale}
  userData={info}
  onPointerDown={e=>{e.stopPropagation();}}
  onClick={e=>{e.stopPropagation();if(interactive&&e.delta<7)engine.playSaxNote();}}
  onPointerOver={interactive?e=>{e.stopPropagation();document.body.style.cursor='pointer';}:undefined}
  onPointerOut={()=>{document.body.style.cursor='auto';}}>
  <group ref={body} name="resting-sax-body"><CartoonInstrument id="sax"/></group><BellNotes/>
  <mesh name="playable-sax-hit" raycast={visibleMeshRaycast} position={[.005,0,.01]}>
   <capsuleGeometry args={[.065,.18,4,12]}/><meshBasicMaterial colorWrite={false} depthWrite={false}/>
  </mesh>
 </group>;
}
