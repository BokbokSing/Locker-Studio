import * as THREE from 'three';
import{STUDIO_LIGHTING as LIGHT}from'./studio-lighting';

// Stable, world-space contact-hardening PCF for the installed Three.js 0.181
// packed-depth path. No screen noise, temporal accumulation or colour grading.
// Near blockers keep a tight penumbra; distant foliage gets a broader one.
export const STUDIO_FILTER_SAMPLES=13;
export const STUDIO_BLOCKER_SAMPLES=8;
export function installStudioShadowFilter(){
 const original=THREE.ShaderChunk.shadowmap_pars_fragment;
 if(original.includes('STUDIO_SOFT_PCF_V1'))return;
 const start=original.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),end=original.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',start),signature='float getShadow( sampler2D shadowMap';
 if(start<0||end<0||!original.includes(signature))throw Error('The room shadow filter needs the verified packed-depth shader.');
 const disk=(i:number,n:number)=>{const r=Math.sqrt((i+.5)/n),a=i*2.3999632297;return{x:Math.cos(a)*r,y:Math.sin(a)*r,r};};
 let search='',filter='studioShadowBilinear( depths, uv, compare, texel )',weight=1;
 for(let i=0;i<STUDIO_BLOCKER_SAMPLES;i++){const p=disk(i,STUDIO_BLOCKER_SAMPLES);search+=`{float d=unpackRGBAToDepth(texture2D(depths,uv+texel*radius*1.5*vec2(${p.x.toFixed(7)},${p.y.toFixed(7)})));if(d<compare){total+=d;count+=1.0;}}\n`;}
 for(let i=0;i<STUDIO_FILTER_SAMPLES-1;i++){const p=disk(i,STUDIO_FILTER_SAMPLES-1),w=Math.exp(-2*p.r*p.r);weight+=w;filter+=`+${w.toFixed(8)}*studioShadowBilinear(depths,uv+texel*spread*vec2(${p.x.toFixed(7)},${p.y.toFixed(7)}),compare,texel)`;}
 const functions=`
// STUDIO_SOFT_PCF_V1
float studioShadowBilinear(sampler2D depths,vec2 uv,float compare,vec2 texel){
 vec2 pixel=uv/texel-0.5,blend=fract(pixel),base=(floor(pixel)+0.5)*texel;
 return mix(mix(texture2DCompare(depths,base,compare),texture2DCompare(depths,base+vec2(texel.x,0.0),compare),blend.x),mix(texture2DCompare(depths,base+vec2(0.0,texel.y),compare),texture2DCompare(depths,base+texel,compare),blend.x),blend.y);
}
float studioSoftShadow(sampler2D depths,vec2 uv,float compare,vec2 mapSize,float radius){
 vec2 texel=1.0/mapSize;float total=0.0,count=0.0;
 {float d=unpackRGBAToDepth(texture2D(depths,uv));if(d<compare){total+=d;count+=1.0;}}
 ${search}
 if(count==0.0)return 1.0;
 float separation=max(0.0,compare-total/count)*${(LIGHT.shadowFar-LIGHT.shadowNear).toFixed(1)};
 float spread=radius*clamp(separation/4.0,0.10,1.0);
 return (${filter})/${weight.toFixed(8)};
}
`;
 const patched=original.slice(0,start)+'#if defined( SHADOWMAP_TYPE_PCF )\nshadow=studioSoftShadow(shadowMap,shadowCoord.xy,shadowCoord.z,shadowMapSize,shadowRadius);\n'+original.slice(end);
 THREE.ShaderChunk.shadowmap_pars_fragment=patched.replace(signature,functions+'\n'+`
float getStudioSpotShadow(sampler2D depths,vec2 mapSize,float intensity,float bias,float radius,vec4 coord){
 vec3 projected=coord.xyz/coord.w;projected.z+=bias;
 if(projected.x<0.0||projected.x>1.0||projected.y<0.0||projected.y>1.0||projected.z>1.0)return 1.0;
 vec2 t=radius/mapSize;float sum=0.0;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)sum+=studioShadowBilinear(depths,projected.xy+vec2(float(x),float(y))*t,projected.z,1.0/mapSize);
 return mix(1.0,sum/9.0,intensity);
}
`+'\n'+signature);
 THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace('getShadow( spotShadowMap','getStudioSpotShadow( spotShadowMap');
 THREE.ShaderChunk.shadowmask_pars_fragment=THREE.ShaderChunk.shadowmask_pars_fragment.replace('getShadow( spotShadowMap','getStudioSpotShadow( spotShadowMap');
}
