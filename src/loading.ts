import {useSyncExternalStore} from 'react';

export type LoadingStage='code'|'assets'|'lighting'|'ready'|'error';
type LoadingState={stage:LoadingStage;loaded:number;total:number};
let state:LoadingState={stage:'code',loaded:0,total:0};
const listeners=new Set<()=>void>();
const rank:Record<LoadingStage,number>={code:0,assets:1,lighting:2,ready:3,error:4};
export function reportLoading(stage:LoadingStage,counts?:{loaded:number;total:number}){
 if(rank[stage]<rank[state.stage])return;
 const next={stage,loaded:counts?.loaded??state.loaded,total:counts?.total??state.total};
 if(next.stage===state.stage&&next.loaded===state.loaded&&next.total===state.total)return;
 if(next.stage!==state.stage)performance.mark(`locker:loading:${stage}`);
 state=next;listeners.forEach(fn=>fn());
}
export function useLoading(){return useSyncExternalStore(fn=>{listeners.add(fn);return()=>listeners.delete(fn);},()=>state);}
