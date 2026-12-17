import {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Original procedural study from Artek's photographs and published dimensions;
// no manufacturer CAD is embedded. See /assets/publications-20261116/shelf-sources.json.
// Local origin: X centre, Y panel top, Z rear-most bracket/wall plane. +Z faces the room.
export const PUBLICATION_SHELF = {
  metresToStudio: 1.95,
  width: 1.755,
  depth: .5265,
  height: .47775,
  panelThickness: .02925,
  panelDepth: .4875,
  panelBack: .039,
  bracketWidth: .0585,
  bracketCentres: [-.82875, .82875] as const,
  bounds: {min: [-.8775, -.02925, 0], max: [.8775, .4485, .5265]},
} as const;

function finishGeometry(g: THREE.BufferGeometry, edgeTint = false) {
  const geometry = g.index ? g.toNonIndexed() : g;
  if (geometry !== g) g.dispose();
  // The lacquer covers the cut edges too: a tiny tonal change, never exposed wood.
  const normals = geometry.getAttribute('normal'), colours: number[] = [];
  for (let i = 0; i < normals.count; i++) {
    const tone = edgeTint && Math.abs(normals.getY(i)) < .6 ? .94 : 1;
    colours.push(tone, tone, tone);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.clearGroups();
  return geometry;
}

function loopProfile() {
  // Both paths are in a side elevation. Their broad rounded corners retain a
  // flat rear mounting leg, a diagonal return, and the horizontal shelf foot.
  const s = new THREE.Shape();
  s.moveTo(-.078, .001);
  s.bezierCurveTo(-.025, .001, 0, .027, 0, .080);
  s.lineTo(0, .353);
  s.bezierCurveTo(0, .417, -.025, .4485, -.074, .4485);
  s.bezierCurveTo(-.095, .4485, -.110, .439, -.129, .423);
  s.lineTo(-.489, .133);
  s.bezierCurveTo(-.514, .113, -.5265, .098, -.5265, .077);
  s.bezierCurveTo(-.5265, .030, -.495, .001, -.447, .001);
  s.closePath();
  const h = new THREE.Path();
  h.moveTo(-.081, .02245);
  h.lineTo(-.447, .02245);
  h.bezierCurveTo(-.482, .02245, -.50505, .043, -.50505, .077);
  h.bezierCurveTo(-.50505, .090, -.494, .104, -.475, .119);
  h.lineTo(-.115, .407);
  h.bezierCurveTo(-.100, .420, -.089, .42705, -.074, .42705);
  h.bezierCurveTo(-.039, .42705, -.02145, .402, -.02145, .353);
  h.lineTo(-.02145, .080);
  h.bezierCurveTo(-.02145, .041, -.041, .02245, -.081, .02245);
  h.closePath();
  s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: .0561, bevelEnabled: true, bevelSize: .0012,
    bevelThickness: .0012, bevelSegments: 2, curveSegments: 18, steps: 1,
  });
  g.rotateY(Math.PI / 2);
  g.computeBoundingBox();
  const b = g.boundingBox!, size = b.getSize(new THREE.Vector3());
  // Normalise the finished, bevelled solid, not the un-bevelled input outline.
  g.translate(-b.min.x, -b.min.y, -b.min.z);
  g.scale(PUBLICATION_SHELF.bracketWidth / size.x, .4485 / size.y, PUBLICATION_SHELF.depth / size.z);
  g.translate(-PUBLICATION_SHELF.bracketWidth / 2, 0, 0);
  return finishGeometry(g);
}

function makeShelfStudy(width:number) {
  const p = PUBLICATION_SHELF, parts: THREE.BufferGeometry[] = [], details: THREE.BufferGeometry[] = [];
  // Radius is less than half the thinnest dimension, as in SolidBox.
  const panel = new RoundedBoxGeometry(width, p.panelThickness, p.panelDepth, 2, .0013);
  panel.translate(0, -p.panelThickness / 2, p.panelBack + p.panelDepth / 2);
  parts.push(finishGeometry(panel, true));
  const loop = loopProfile();
  for (const x of [-width/2+.04875,width/2-.04875]) {
    const bracket = loop.clone(); bracket.translate(x, 0, 0); parts.push(bracket);
    // Each bent lamella loop has one fine butt joint across its horizontal foot.
    // It stays nearly black beneath the same lacquer, visible at close range.
    const seam = new THREE.BoxGeometry(p.bracketWidth - .0028, .00035, .0010);
    seam.translate(x, .0231, .318); details.push(finishGeometry(seam));
    // Small dark fixing heads at the wall and foot; no labels or branding.
    for (const y of [.154, .309]) {
      const fixing = new THREE.CylinderGeometry(.0032, .0032, .0011, 12, 1);
      fixing.rotateX(Math.PI / 2); fixing.translate(x, y, .0221);
      details.push(finishGeometry(fixing));
    }
    for (const z of [.129, .420]) {
      const fixing = new THREE.CylinderGeometry(.0030, .0030, .0010, 12, 1);
      fixing.translate(x, .0231, z); details.push(finishGeometry(fixing));
    }
  }
  loop.dispose();
  const body = mergeGeometries(parts, false)!, joints = mergeGeometries(details, false)!;
  [...parts, ...details].forEach(g => g.dispose());
  body.computeBoundingBox(); joints.computeBoundingBox();
  const bounds = body.boundingBox!.clone().union(joints.boundingBox!);
  return {
    body, joints,
    material: new THREE.MeshPhysicalMaterial({
      name: '112B study / satin black lacquered birch', color: '#161819', vertexColors: true,
      metalness: 0, roughness: .46, clearcoat: .12, clearcoatRoughness: .44, envMapIntensity: .8,
    }),
    jointMaterial: new THREE.MeshStandardMaterial({
      name: '112B study / fine lacquer joints and dark fixing heads', color: '#0d0e0e',
      vertexColors: true, metalness: 0, roughness: .58, envMapIntensity: .45,
    }),
    measuredBounds: {min: bounds.min.toArray(), max: bounds.max.toArray(), size: bounds.getSize(new THREE.Vector3()).toArray()},
  };
}

/** Two draw calls; books, positioning, rotation and interactions belong to the scene. */
export function PublicationShelfModel({width=PUBLICATION_SHELF.width}:{width?:number}) {
  const data = useMemo(()=>makeShelfStudy(width), [width]);
  return <group name="publication-shelf-112b-study" userData={{
    originalProceduralStudy: true, reference: 'Alvar Aalto / Artek Wall Shelf 112B',
    adaptedWidth:width, referenceWidth:PUBLICATION_SHELF.width,
    finish: 'black lacquered birch', bracketOrientation: 'above panel / bookends',
    metresToStudio: PUBLICATION_SHELF.metresToStudio, measuredBounds: data.measuredBounds,
    panelTop: 0, panelBack: PUBLICATION_SHELF.panelBack, panelFront: PUBLICATION_SHELF.depth,
    sourceManifest: '/assets/publications-20261116/shelf-sources.json', drawCalls: 2,
  }}>
    <mesh name="publication-shelf-black-birch" geometry={data.body} material={data.material} castShadow receiveShadow/>
    <mesh name="publication-shelf-lamella-joints" geometry={data.joints} material={data.jointMaterial} castShadow receiveShadow/>
  </group>;
}
