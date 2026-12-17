import * as THREE from'three';
export function visibleMeshRaycast(this:THREE.Mesh,raycaster:THREE.Raycaster,hits:THREE.Intersection[]){let node:THREE.Object3D|null=this;while(node){if(!node.visible)return;node=node.parent;}THREE.Mesh.prototype.raycast.call(this,raycaster,hits);}
