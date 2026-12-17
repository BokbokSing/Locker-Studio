import {useEffect,useState} from 'react';
import {useLoading} from './loading';
import './scene-boot.css';

// This DOM layer is mounted before the graphics bundle and remains mounted
// while it loads. Its transform/opacity animations never depend on WebGL frames.
export function SceneBoot(){
 const {stage,loaded,total}=useLoading();
 const [shown,setShown]=useState(true);
 const [reduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{if(stage!=='ready')return;const timer=setTimeout(()=>setShown(false),reduced?0:800);return()=>clearTimeout(timer);},[stage,reduced]);
 if(!shown)return null;
 const english=document.documentElement.lang==='en';
 const progress=stage==='ready'?1:stage==='lighting'?.86:stage==='assets'?.12+.58*(total?loaded/total:0):.04;
 return <div className={`scene-preparing scene-boot ${stage==='ready'?'is-leaving':''}`} data-stage={stage} aria-busy={stage!=='ready'&&stage!=='error'} aria-hidden={stage==='ready'?true:undefined}>
  <div className="boot-print"><strong>Weiqing Xu’s Lockers</strong><div className="boot-blocks" role="progressbar" aria-label={english?'Loading room':'载入房间'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress*100)}>{Array.from({length:20},(_,i)=><i key={i} className={i<Math.ceil(progress*20)?'filled':''}/>)}</div>
   {stage!=='ready'&&<a className="boot-reading" href="reading/"><span>{english?'READ NOW · LO-FI':'立即阅读 · LO-FI'}</span><small>{english?'View research, work & CV without waiting for 3D':'无需等待 3D，直接看研究、作品与 CV'}</small></a>}
   {stage!=='error'&&<p className="boot-estimate">{english?'First visit usually takes about 10–20 seconds.':'首次进入通常需要约 10–20 秒。'}</p>}
   {stage==='error'&&<div className="boot-recovery"><button onClick={()=>location.reload()}>{english?'Try again':'重新打开'}</button></div>}
  </div>
 </div>;
}
