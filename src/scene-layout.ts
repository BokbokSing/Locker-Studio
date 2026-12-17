// Ratios measured from the two supplied 3840 × 2160 reference videos.
// Front-facing doors are approximately 200 × 438 pixels: H / W ≈ 2.19.
export const SHELL = {
 width: 1.56,
 height: 3.42,
 depth: 1.76,
 columnStep: 1.578,
 rowStep: 3.444,
 frontZ: .08,
 backZ: -1.66,
 shelfY: .78,
 panelThickness: .014,
 frameThickness: .022,
} as const;
// Keep adjacent shells and their sheet-metal joints clear of each other.
// The front rim sits behind the back of a closed door, never on its face.
export const CASE = {
 width:SHELL.columnStep-.006,
 height:SHELL.rowStep-.006,
 frontZ:SHELL.frontZ-.026,
} as const;
export const SCENE_FOV = 28;
export const DOOR_OPEN_ANGLE = 150 * Math.PI / 180;
export const VIEW_ZOOM = {min:1,max:3.2} as const;
// User composition reference: 590 × 350; first main door starts at ~32% of the frame.
export const HOME_PAN = -2.35;
export const HOME_ASPECT = 59 / 35;
export const INTERIOR_Z = -.36;
export const BEAD_BOARD = { x: 0, y: 0, z: .035, width: 1.34, height: 3.14, beadYScale: 1, beadZ: .048 } as const;
export const INITIAL_BEADS = [{x:-.33,y:1.14},{x:.33,y:1.14},{x:-.33,y:.60},{x:.33,y:.60},{x:-.33,y:.06},{x:.33,y:.06}];
export function getLockerPosition(index:number):[number,number,number] {
 return [(index%6-2.5)*SHELL.columnStep,index<6?SHELL.rowStep/2:-SHELL.rowStep/2,0];
}
export function cameraPose(index:number|null,aspect:number,mobile:boolean,column:number,pan=HOME_PAN) {
 const p=index===null?null:getLockerPosition(index);
 const ty=p?p[1]+(mobile?-.55:.03):(mobile?.18:.11);
 const tx=p?p[0]+(mobile?0:.65):mobile?(column===-1?-7.3:(column-2.5)*SHELL.columnStep):pan;
 const halfTan=Math.tan(SCENE_FOV*Math.PI/360);
 const viewHeight=p?(mobile?5.55:4.10):(mobile?8.35:Math.max(8.60,HOME_ASPECT*7.90/aspect));
 const fitHeight=viewHeight/(2*halfTan);
 const fitWidth=(SHELL.columnStep*6+.35)/(2*halfTan*aspect);
 const z=p?fitHeight:mobile?fitHeight:Math.max(fitHeight,fitWidth*.76);
 return { position:[tx,ty+.055,z] as [number,number,number], target:[tx,ty,0] as [number,number,number] };
}
export type SceneView='about'|'wall'|'collection'|'publications'|'roof'|'cafe'|'table'|'window'|'photos'|'artwall'|'easel'|'tools';
export const ROOM_FLOOR=-SHELL.rowStep/2-SHELL.height/2-.045;
export const ROOM_CEILING=7.45;
// Same sill and width as before; add one full row above the existing two.
export const WINDOW={width:6.95,height:8.40,centerY:2.05,clearWidth:6.64,clearHeight:8.20,sillY:-2.21,wallDepth:.56,roughWidth:6.90,roughHeight:8.36,innerFaceZ:.05} as const;
// All corridor views share these world coordinates. Camera changes never move
// furniture. The two rolling envelopes clear the table, sill and each other.
export const CAFE={
 center:[-12.6,1.1,0] as [number,number,number],windowX:-17.8,windowZ:3.60,
 table:[-12.4,ROOM_FLOOR,4.80] as [number,number,number],
 purple:[-14.9,ROOM_FLOOR,2.25] as [number,number,number],
 orange:[-10.0,ROOM_FLOOR,2.30] as [number,number,number],
 easel:[-16.05,ROOM_FLOOR,-.20] as [number,number,number],
 chairScale:2.25,tableRadius:1.40,tableTop:.78,
} as const;
export function sceneViewPose(view:SceneView,aspect:number){
 if(view==='about'){const d=Math.max(4.1,4.1/(2*Math.tan(SCENE_FOV*Math.PI/360)),3.3/(2*Math.tan(SCENE_FOV*Math.PI/360)*aspect));return{target:[-7.60,1,-1.79] as [number,number,number],position:[-7.60,1,-1.79+d] as [number,number,number]};}
 if(view==='collection'){
  const distance=Math.max(19.1,10.4/(2*Math.tan(28*Math.PI/360)*aspect*.87));
  return{target:[0,.35,-.5] as [number,number,number],position:[0,.405,distance-.5] as [number,number,number]};
 }
 if(view==='publications'){
  const distance=Math.max(6.5,5.25/(2*Math.tan(28*Math.PI/360)*aspect*.85));
  return{target:[-12.15,-.56,-1.35] as [number,number,number],position:[-12.15,-.43,distance-1.35] as [number,number,number]};
 }
 if(view==='artwall'){
  const distance=Math.max(15.8,10.0/(2*Math.tan(28*Math.PI/360)*aspect*.88));
  return{target:[-12.05,.9,-1.7] as [number,number,number],position:[-12.05,.9,distance-1.7] as [number,number,number]};
 }
 if(view==='window'){
  const distance=Math.max(14.2,10.0/(2*Math.tan(50*Math.PI/360)*aspect*.88));
  return{target:[CAFE.windowX,1.3,CAFE.windowZ] as [number,number,number],position:[CAFE.windowX+distance,1.3,CAFE.windowZ] as [number,number,number]};
 }
 if(view==='photos'){
  // The window and photography wall are one fixed architectural surface.
  const distance=Math.max(13.5,17.0/(2*Math.tan(50*Math.PI/360)*aspect*.88));
  return{target:[CAFE.windowX,WINDOW.centerY-.10,CAFE.windowZ+4.5] as [number,number,number],position:[CAFE.windowX+distance,WINDOW.centerY-.10,CAFE.windowZ+4.5] as [number,number,number]};
 }
 if(view==='easel'){
  const distance=Math.max(5.2,2.2/(2*Math.tan(32*Math.PI/360)*aspect)),yaw=Math.PI*5/12;
  const target:[number,number,number]=[CAFE.easel[0],ROOM_FLOOR+2.78,CAFE.easel[2]];
  return{target,position:[target[0]+Math.sin(yaw)*distance,target[1]+distance*.08,target[2]+Math.cos(yaw)*distance] as [number,number,number]};
 }
 if(view==='tools'){
  const pose=cameraPose(null,aspect,aspect<.8,3,.789);
  return pose;
 }
 if(view==='table'){
  const target:[number,number,number]=[CAFE.table[0],ROOM_FLOOR+CAFE.tableTop+.22,CAFE.table[2]-.10];
  const distance=Math.max(6.0,3.9/(2*Math.tan(SCENE_FOV*Math.PI/360)*aspect)),pitch=32*Math.PI/180;
  return{target,position:[target[0]+distance*.12,target[1]+Math.sin(pitch)*distance,target[2]+Math.cos(pitch)*distance] as [number,number,number]};
 }
 if(view==='roof'){
  const distance=Math.max(10.3,8.0/(2*Math.tan(SCENE_FOV*Math.PI/360)*aspect));
  const pitch=35*Math.PI/180,target:[number,number,number]=[0,2.60,-.65];
  const rise=Math.min(Math.sin(pitch)*distance,ROOM_CEILING-.4-target[1]);
  return {target,position:[0,target[1]+rise,target[2]+Math.sqrt(distance*distance-rise*rise)] as [number,number,number]};
 }
 const mobile=aspect<.8;
 if(mobile){
  const distance=Math.max(19,7.8/(2*Math.tan(34*Math.PI/360)*aspect)),target:[number,number,number]=[CAFE.center[0],-.75,2.8];
  return{target,position:[target[0]+distance*.48,Math.min(target[1]+distance*.10,ROOM_CEILING-.65),target[2]+distance*.88] as [number,number,number]};
 }
 const distance=Math.max(23.5,16.2/(2*Math.tan(SCENE_FOV*Math.PI/360)*aspect));
 const target:[number,number,number]=[CAFE.center[0],CAFE.center[1],0];
 return{target,position:[target[0],target[1]+.055,distance] as [number,number,number]};
}
