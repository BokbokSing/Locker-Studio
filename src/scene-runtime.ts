import { createContext, useContext } from 'react';
import type {Group} from 'three';
import type {LockerId} from './data';
import type {CabinetPreparationState} from './CabinetPreparation';
export type SceneRuntime={cabinets:CabinetPreparationState;motionUntil:number;shadowDirty:boolean;warmupDone:boolean;renderAllowed:boolean;presentedFrames:number;doors:Map<LockerId,Group>;doorsMoving:boolean;preciseShadowsUntil?:number};
export const SceneRuntimeContext=createContext<SceneRuntime|null>(null);
export function useSceneRuntime(){return useContext(SceneRuntimeContext)!;}
export function markSceneMotion(runtime:SceneRuntime,changesShadow=false,precise=false){
 const now=performance.now();runtime.motionUntil=now+180;if(changesShadow)runtime.shadowDirty=true;if(precise)runtime.preciseShadowsUntil=now+200;
}
