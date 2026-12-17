import {useEffect,useRef,useState} from 'react';
// Real CC0 garden field recording. Kept out of the WebGL and LO-FI bundles.
export function WindowAmbience({active,enabled}:{active:boolean;enabled:boolean}){
 const ref=useRef<HTMLAudioElement>(null),generation=useRef(0),wanted=useRef(false),[visible,setVisible]=useState(!document.hidden);
 useEffect(()=>{const change=()=>setVisible(!document.hidden);document.addEventListener('visibilitychange',change);return()=>document.removeEventListener('visibilitychange',change);},[]);
 useEffect(()=>{
  const audio=ref.current;if(!audio)return;const token=++generation.current;wanted.current=active&&enabled&&visible;let raf=0;
  const ramp=(target:number,ms:number,done?:()=>void)=>{const start=performance.now(),from=audio.volume;const frame=(now:number)=>{if(token!==generation.current)return;const t=Math.min(1,(now-start)/ms),ease=t*t*(3-2*t);audio.volume=from+(target-from)*ease;if(t<1)raf=requestAnimationFrame(frame);else done?.();};raf=requestAnimationFrame(frame);};
  if(wanted.current){
   audio.dataset.state='loading';if(audio.paused)audio.volume=0;
   void audio.play().then(()=>{if(!wanted.current){audio.pause();return;}if(token===generation.current){audio.dataset.state='playing';ramp(.22,1500);}}).catch(()=>{if(token===generation.current)audio.dataset.state='blocked';});
  }else if(!visible){audio.pause();audio.volume=0;audio.dataset.state='off';}else{audio.dataset.state=audio.paused?'off':'fading';ramp(0,!visible?80:enabled?1000:180,()=>{audio.pause();audio.dataset.state='off';});}
  return()=>cancelAnimationFrame(raf);
 },[active,enabled,visible]);
 useEffect(()=>{const audio=ref.current;return()=>{generation.current++;wanted.current=false;audio?.pause();};},[]);
 return <audio ref={ref} data-ambience="window" data-state="off" src="/assets/audio/garden-birds.mp3" preload="none" loop aria-hidden="true"/>;
}
