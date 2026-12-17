import{useRef}from'react';import{useFrame,useThree}from'@react-three/fiber';import * as THREE from'three';
// Project once per object, viewport or zoom. Orbit rotation leaves the target
// in a stable place, while resizing and dollying still keep it beside the model.
export function ModelCloseBounds({name,version=''}:{name:string;version?:string}){
 const{scene,camera,gl,size}=useThree(),cache=useRef('');
 useFrame(()=>{const object=scene.getObjectByName(name);if(!object)return;const box=new THREE.Box3().setFromObject(object);if(box.isEmpty())return;const center=box.getCenter(new THREE.Vector3()),c=camera as THREE.PerspectiveCamera|THREE.OrthographicCamera,rect=gl.domElement.getBoundingClientRect(),key=[version,object.uuid,size.width,size.height,c.zoom.toFixed(3),c.position.distanceTo(center).toFixed(2),rect.left.toFixed(2),rect.top.toFixed(2),rect.width.toFixed(2),rect.height.toFixed(2)].join(':');if(cache.current===key)return;cache.current=key;
  camera.updateMatrixWorld();
  const points=[];for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z])points.push(new THREE.Vector3(x,y,z).project(camera));
  const bounds={left:rect.left+(Math.min(...points.map(p=>p.x))+1)*rect.width/2,right:rect.left+(Math.max(...points.map(p=>p.x))+1)*rect.width/2,top:rect.top+(1-Math.max(...points.map(p=>p.y)))*rect.height/2,bottom:rect.top+(1-Math.min(...points.map(p=>p.y)))*rect.height/2};
  const parent=gl.domElement.parentElement;if(parent)parent.dataset.closeRect=JSON.stringify(bounds);
 });return null;
}
