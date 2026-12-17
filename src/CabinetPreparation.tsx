import {Component,useSyncExternalStore,type ReactNode} from 'react';
import type {SceneRuntime} from './scene-runtime';
import {useSceneRuntime} from './scene-runtime';
import type {LockerId} from './data';
export const CABINET_ORDER:LockerId[]=['ai','voice','archive','objects','space','future1','apps','pixel','xr'];
export type CabinetPreparationState={mounted:Set<LockerId>;ready:Set<LockerId>;failed:Map<LockerId,string>;listeners:Set<()=>void>;version:number;requested:LockerId|null;intent:LockerId|null;allowed:boolean};
export function createCabinetPreparation():CabinetPreparationState{return {mounted:new Set(),ready:new Set(),failed:new Map(),listeners:new Set(),version:0,requested:null,intent:null,allowed:true};}
export function cabinetChanged(runtime:SceneRuntime){const state=runtime.cabinets;state.version++;state.listeners.forEach(fn=>fn());}
export function useCabinetPreparation(id:LockerId){
 const runtime=useSceneRuntime(),state=runtime.cabinets;
 useSyncExternalStore(fn=>{state.listeners.add(fn);return()=>state.listeners.delete(fn);},()=>state.version);
 return {mounted:state.mounted.has(id),ready:state.ready.has(id),failed:state.failed.get(id)};
}
export class CabinetBoundary extends Component<{id:LockerId;runtime:SceneRuntime;children:ReactNode},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return{failed:true};}
 componentDidCatch(error:Error){const {runtime,id}=this.props;runtime.cabinets.failed.set(id,error.message);queueMicrotask(()=>cabinetChanged(runtime));console.warn(`Cabinet ${id} could not prepare.`,error);}
 render(){return this.state.failed?null:this.props.children;}
}
