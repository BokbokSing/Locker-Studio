import type {ThreeEvent} from '@react-three/fiber';
import * as THREE from 'three';

function visible(o:THREE.Object3D){for(let n:THREE.Object3D|null=o;n;n=n.parent)if(!n.visible)return false;return true;}
function solid(o:THREE.Object3D){
 if(!(o instanceof THREE.Mesh)||!visible(o)||o.name.includes(':hit')||o.name.startsWith('guest-ink:'))return false;
 return (Array.isArray(o.material)?o.material:[o.material]).some(m=>m.visible&&m.colorWrite&&(!m.transparent||m.opacity>.85));
}
// A padded selection plane must not pick a tool through an opaque foreground
// door, through its cup, or through the empty corners around a pixel magnet.
export function isVisibleToolHit(e:ThreeEvent<PointerEvent>){
 const target=e.eventObject,ray=new THREE.Raycaster();ray.ray.copy(e.ray);
 const mask=target.userData.beadHitMask as {cells:{x:number;y:number}[];step:number;size:number}|undefined;
 if(mask){
  const p=target.worldToLocal(e.point.clone()),x=p.x/mask.size,y=p.y/mask.size;
  // Close the tiny construction gaps between beads for picking, while retaining
  // the actual alpha silhouette instead of the oversized rectangular hit plane.
  if(!mask.cells.some(c=>Math.abs(x-c.x)<=mask.step*.52&&Math.abs(y-c.y)<=mask.step*.52))return false;
  return !e.intersections.some(hit=>solid(hit.object)&&hit.distance<e.distance-.003);
 }
 const actual:THREE.Intersection[]=[];
 target.traverse(o=>{if(solid(o))o.raycast(ray,actual);});
 actual.sort((a,b)=>a.distance-b.distance);if(!actual.length)return false;
 const nearest=actual[0].distance;
 return !e.intersections.some(hit=>solid(hit.object)&&hit.distance<nearest-.003);
}
