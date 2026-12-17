import{createContext,useCallback,useContext,useEffect,useMemo,useRef,useState}from'react';
import{useThree}from'@react-three/fiber';
import{useTexture}from'@react-three/drei';
import * as THREE from'three';
import{markSceneMotion,useSceneRuntime}from'./scene-runtime';
import{softwareRenderer}from'./render-quality';
import{label,type Lang}from'./data';
import'./iot-media.css';
export const IOT_VIDEO={poster:'/media/iot-20261118/poster.jpg',preview:'/media/iot-20261118/preview.mp4',full:'/media/iot-20261118/demo.mp4'};
export function useIoTStudio(open:boolean,covered:boolean,suspended:boolean,sound:boolean,onSoundChange:(enabled:boolean)=>void,heldBook:string|null){
 const time=useRef(0);useEffect(()=>{if(!open)time.current=0;},[open]);
 return useMemo(()=>({open,previewActive:open&&!covered&&!suspended,sound,onSoundChange,time,heldBook}),[open,covered,suspended,sound,onSoundChange,heldBook]);
}
const IoTContext=createContext<ReturnType<typeof useIoTStudio>|null>(null);
export const IoTMediaProvider=IoTContext.Provider;
export function useIoTMedia(){const ctx=useContext(IoTContext);if(!ctx)throw Error('IoT media context missing');return ctx;}

// A bounded canvas bridge keeps one ordinary sRGB texture/material throughout.
// Swapping to a VideoTexture would introduce a new video-decode shader variant
// on first opening. The original-quality video is reserved for the reader.
export function IoTPreviewScreen({onOpen,interactive}:{onOpen:()=>void;interactive:boolean}){
 const media=useIoTMedia(),poster=useTexture(IOT_VIDEO.poster),{gl,invalidate}=useThree(),runtime=useSceneRuntime();
 const video=useMemo(()=>{const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.preload='none';return v;},[]);
 const screen=useMemo(()=>{const canvas=document.createElement('canvas');canvas.width=480;canvas.height=270;canvas.getContext('2d')!.drawImage(poster.image as CanvasImageSource,0,0,480,270);canvas.dataset.previewState='closed';const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.minFilter=THREE.LinearFilter;map.magFilter=THREE.LinearFilter;map.generateMipmaps=false;return{canvas,map};},[poster]);
 useEffect(()=>()=>{video.pause();video.removeAttribute('src');video.load();screen.map.dispose();},[video,screen]);
 useEffect(()=>{
  let alive=true,timer:number|undefined,onMetadata:(()=>void)|undefined;const interval=softwareRenderer(gl)?500:100;
  const paint=()=>{if(!alive||!media.previewActive||document.hidden)return;if(video.readyState>=2&&!video.paused){screen.canvas.getContext('2d')!.drawImage(video,0,0,480,270);screen.map.needsUpdate=true;screen.canvas.dataset.previewState='playing';screen.canvas.dataset.mediaTime=String(video.currentTime);media.time.current=video.currentTime;markSceneMotion(runtime);invalidate();}timer=window.setTimeout(paint,interval);};
  const pause=()=>{window.clearTimeout(timer);if(video.readyState>=1)media.time.current=video.currentTime;video.pause();screen.canvas.dataset.previewState=media.open?'paused':'closed';};
  const start=()=>{if(!alive||!media.previewActive||document.hidden)return;window.clearTimeout(timer);if(!video.getAttribute('src')){video.preload='auto';video.src=IOT_VIDEO.preview;video.load();}video.muted=true;const play=()=>{if(!alive||!media.previewActive||document.hidden)return;if(video.duration&&Number.isFinite(video.duration))video.currentTime=media.time.current%video.duration;void video.play().then(()=>{if(alive&&media.previewActive&&!document.hidden&&!video.paused){screen.canvas.dataset.previewState='playing';paint();}},()=>{screen.canvas.dataset.previewState='waiting';});};if(video.readyState>=1)play();else{if(onMetadata)video.removeEventListener('loadedmetadata',onMetadata);onMetadata=play;video.addEventListener('loadedmetadata',onMetadata,{once:true});}};
  const visibility=()=>{if(document.hidden)pause();else start();};
  if(media.previewActive)start();else{pause();if(!media.open){media.time.current=0;video.removeAttribute('src');video.load();screen.canvas.dataset.mediaTime='0';}}
  document.addEventListener('visibilitychange',visibility);
  return()=>{alive=false;window.clearTimeout(timer);document.removeEventListener('visibilitychange',visibility);if(onMetadata)video.removeEventListener('loadedmetadata',onMetadata);video.pause();};
 },[media.open,media.previewActive,media.time,video,screen,gl,invalidate,runtime]);
 return <mesh name="iot-monitor-screen" position={[0,.60,.036]} onClick={e=>{e.stopPropagation();if(interactive)onOpen();}}><planeGeometry args={[1.23,1.23*9/16]}/><meshBasicMaterial map={screen.map} toneMapped={false}/></mesh>;
}

export function IoTVideoInspector({lang}:{lang:Lang}){
 const media=useIoTMedia(),ref=useRef<HTMLVideoElement>(null),[needsGesture,setNeedsGesture]=useState(false),[failed,setFailed]=useState(false);
 const play=useCallback(()=>{const v=ref.current;if(v)void v.play().then(()=>setNeedsGesture(false),()=>setNeedsGesture(true));},[]);
 useEffect(()=>{const v=ref.current;if(!v)return;let wasPlaying=false;const loaded=()=>{if(v.duration&&Number.isFinite(v.duration))v.currentTime=media.time.current%v.duration;play();};const visibility=()=>{if(document.hidden){wasPlaying=!v.paused;v.pause();}else if(wasPlaying)play();};v.addEventListener('loadedmetadata',loaded);document.addEventListener('visibilitychange',visibility);if(v.readyState>=1)loaded();return()=>{media.time.current=v.currentTime;v.pause();v.removeEventListener('loadedmetadata',loaded);document.removeEventListener('visibilitychange',visibility);};},[media.time,play]);
 return <div className="iot-video-inspector"><div className="iot-video-stage" data-close-subject>
  <video ref={ref} data-testid="iot-full-video" src={IOT_VIDEO.full} poster={IOT_VIDEO.poster} controls playsInline muted={!media.sound} preload="metadata" onPlaying={()=>setNeedsGesture(false)} onTimeUpdate={e=>{media.time.current=e.currentTarget.currentTime;}} onVolumeChange={e=>media.onSoundChange(!e.currentTarget.muted)} onError={()=>setFailed(true)}/>
  {(needsGesture||failed)&&<button className="iot-video-play float-pill" onClick={()=>{if(failed){setFailed(false);ref.current?.load();}play();}}>{label(lang,failed?'重新载入视频':'播放视频',failed?'Reload video':'Play video')}</button>}
 </div></div>;
}
