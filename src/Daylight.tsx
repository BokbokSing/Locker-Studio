import {MOBILE_QUALITY,type MobileQuality} from './mobile-profile';
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';

import { softwareRenderer } from './render-quality';
import { useSceneRuntime } from './scene-runtime';

RectAreaLightUniformsLib.init();

// Both quality levels use exactly the same lighting and output transform.
// Screen-space AO previously changed brightness after idle and produced noisy
// halos around thin cabinet parts. The sun supplies directional shadows; local
// contact patches supplement tiny touching surfaces without additional shadow maps.
type Pipeline={composer:EffectComposer;render:RenderPass;output:OutputPass;antialias:ShaderPass};
function createPipeline(gl:THREE.WebGLRenderer,scene:THREE.Scene,camera:THREE.Camera):Pipeline{
 const composer=new EffectComposer(gl),render=new RenderPass(scene,camera),output=new OutputPass(),antialias=new ShaderPass(FXAAShader);
 antialias.material.depthTest=false;antialias.material.depthWrite=false;
 composer.addPass(render);composer.addPass(output);composer.addPass(antialias);
 return {composer,render,output,antialias};
}
function disposePipeline(p:Pipeline){p.render.dispose();p.output.dispose();p.antialias.dispose();p.composer.dispose();}
function sizePipeline(p:Pipeline,width:number,height:number,ratio:number){p.composer.setPixelRatio(ratio);p.composer.setSize(width,height);p.antialias.material.uniforms.resolution.value.set(1/(width*ratio),1/(height*ratio));}
export function DaylightFinish({mobile=false,quality='balanced'}:{mobile?:boolean;quality?:MobileQuality}){
 const {gl,scene,camera,size,invalidate}=useThree(),dpr=useThree(s=>s.viewport.dpr),runtime=useSceneRuntime();
 const lastDraw=useRef(-Infinity);
 const pipelines=useRef<{still:Pipeline;moving:Pipeline}|null>(null),gpuFence=useRef<WebGLSync|null>(null),lastShadow=useRef(-Infinity),motionTimer=useRef<number|undefined>(undefined);
 useEffect(()=>{
  const still=createPipeline(gl,scene,camera),moving=createPipeline(gl,scene,camera);pipelines.current={still,moving};
  gl.shadowMap.autoUpdate=false;runtime.shadowDirty=true;invalidate();
  return()=>{const context=gl.getContext() as WebGL2RenderingContext;if(gpuFence.current){context.deleteSync(gpuFence.current);gpuFence.current=null;}window.clearTimeout(motionTimer.current);gl.shadowMap.autoUpdate=true;pipelines.current=null;disposePipeline(still);disposePipeline(moving);};
 },[gl,scene,camera,invalidate,runtime]);
 useEffect(()=>{
  const p=pipelines.current;if(!p)return;sizePipeline(p.still,size.width,size.height,Math.min(dpr,mobile?MOBILE_QUALITY[quality].dpr:1.5));sizePipeline(p.moving,size.width,size.height,Math.min(dpr,softwareRenderer(gl)?.75:mobile?MOBILE_QUALITY[quality].movingDpr:1,Math.sqrt((softwareRenderer(gl)?500000:mobile?MOBILE_QUALITY[quality].pixels:1500000)/(size.width*size.height))));runtime.shadowDirty=true;invalidate();
 },[size.width,size.height,dpr,scene,camera,gl,invalidate,runtime,mobile,quality]);
 useFrame((_,delta)=>{
  if(!runtime.renderAllowed)return;
  const context=gl.getContext() as WebGL2RenderingContext;
  if(gpuFence.current){const status=context.clientWaitSync(gpuFence.current,0,0);if(status===context.TIMEOUT_EXPIRED){invalidate();return;}if(status!==context.WAIT_FAILED)runtime.presentedFrames++;context.deleteSync(gpuFence.current);gpuFence.current=null;}
  const now=performance.now(),moving=now<runtime.motionUntil;
  if(mobile&&now-lastDraw.current<1000/(quality==='low'?24:30)){invalidate();return;}lastDraw.current=now;
  if(runtime.shadowDirty&&(now<(runtime.preciseShadowsUntil??0)||!moving||now-lastShadow.current>(mobile?110:60))){gl.shadowMap.needsUpdate=true;runtime.shadowDirty=false;lastShadow.current=now;}
  const p=pipelines.current;
  if(p){
   if(moving){p.moving.composer.render(delta);window.clearTimeout(motionTimer.current);motionTimer.current=window.setTimeout(invalidate,Math.max(0,runtime.motionUntil-performance.now())+25);}
   else p.still.composer.render(delta);
  }else gl.render(scene,camera);
  gpuFence.current=context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE,0);context.flush();
 },1);
 return null;
}

// Very small physical surface variation, without baking light or shadows into
// the colour. World-scale repeats stay consistent when the camera moves.
export function roomSurface(kind:'plaster'|'stone'){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const context=canvas.getContext('2d')!,data=context.createImageData(256,256);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4;const hash=(Math.imul(x+31,374761393)^Math.imul(y+71,668265263))>>>0;const n=((hash^(hash>>>13))>>>0)%1024/1024;const v=127+(n-.5)*(kind==='plaster'?18:26);data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255;}
 context.putImageData(data,0,0);const bump=new THREE.CanvasTexture(canvas);bump.wrapS=bump.wrapT=THREE.RepeatWrapping;bump.repeat.set(kind==='plaster'?55:35,kind==='plaster'?24:30);bump.anisotropy=4;return bump;
}
