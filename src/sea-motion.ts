// Adapted from Qg/d0 in the supplied pixel-bubble-sea r4 package.
// Preserve velocity relaxation, sinusoidal drift and reflected boundaries;
// convert screen pixels to room units and add a third bounded axis.
export const MAX_SEA_ART=12;
export const SEA_ART_URLS=['/apps/sea/assets/polished/duck-m.png','/apps/sea/assets/butterfly-m.png','/apps/sea/assets/jellyfish-m.png','/apps/sea/assets/presets/crown-m.png','/apps/sea/assets/presets/ship-m.png','/apps/sea/assets/presets/elephant-m.png'];
export type SeaBody={x:number;y:number;z:number;vx:number;vy:number;vz:number;age:number;seed:number;size:number;art:number;ambient:boolean};
const reflected=(p:number,v:number,min:number,max:number):[number,number]=>p<min?[min,Math.abs(v)]:p>max?[max,-Math.abs(v)]:[p,v];
export function advanceSeaBody(b:SeaBody,dt:number,limits:{halfWidth:number;top:number;back:number;front:number;floor:(x:number,z:number)=>number}){
 b.age+=dt;const desired=.070+Math.sin(b.age*.5+b.seed)*.021;b.vy+=(Math.sign(b.vy||1)*desired-b.vy)*dt*.35;
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
 [b.x,b.vx]=reflected(b.x,b.vx,-limits.halfWidth+b.size*.55,limits.halfWidth-b.size*.55);
 [b.z,b.vz]=reflected(b.z,b.vz,limits.back+.10,limits.front-.10);
 [b.y,b.vy]=reflected(b.y,b.vy,limits.floor(b.x,b.z)+b.size*.58,limits.top-b.size*.58-.04);
}
