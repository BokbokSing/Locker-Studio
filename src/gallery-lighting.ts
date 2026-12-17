import{ROOM_CEILING}from'./scene-layout';import{STUDIO_LIGHTING as LIGHT}from'./studio-lighting';
export const GALLERY_TRACK={height:ROOM_CEILING-.43,cornerX:-15.65,rearZ:.95,endX:3.15,endZ:17.2,width:.09,thickness:.07} as const;
// Each real lamp has one target and cone. The side branch addresses each staggered
// photo column; its colour and soft falloff match the rear-wall track.
export const GALLERY_HEADS=[
 ...[-14.7,-10.3,-5.9,-1.5,2.9].map((x,i)=>({id:`rear-${i+1}`,wall:'rear' as const,position:[x,GALLERY_TRACK.height-.20,GALLERY_TRACK.rearZ] as [number,number,number],target:[x,2.2,-1.76] as [number,number,number],power:LIGHT.galleryPower,angle:.40,penumbra:.78,shadow:i===0})),
 ...[10,12.5,15].map((z,i)=>({id:`photography-${i+1}`,wall:'photography' as const,position:[GALLERY_TRACK.cornerX,GALLERY_TRACK.height-.20,z] as [number,number,number],target:[-17.68,[1.4,2.6,3.9][i],z] as [number,number,number],power:LIGHT.photographyPower,angle:.56,penumbra:.84,shadow:i===1})),
];
