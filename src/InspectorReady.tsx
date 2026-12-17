import {useEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
// A second Canvas has its own shader programs. DOM mounting is not evidence
// that its first GPU frame has completed, particularly on a phone/software GPU.
export function InspectorReady({onReady}:{onReady:()=>void}){
 const {gl,invalidate}=useThree(),frames=useRef(0),fence=useRef<WebGLSync|null>(null),done=useRef(false);
 useEffect(()=>()=>{if(fence.current)(gl.getContext() as WebGL2RenderingContext).deleteSync(fence.current);},[gl]);
 useFrame(()=>{
  if(done.current)return;
  const context=gl.getContext() as WebGL2RenderingContext;if(context.isContextLost())return;
  if(++frames.current<3){invalidate();return;}
  if(!fence.current){fence.current=context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE,0);context.flush();invalidate();return;}
  const status=context.clientWaitSync(fence.current,0,0);
  if(status===context.TIMEOUT_EXPIRED){invalidate();return;}
  context.deleteSync(fence.current);fence.current=null;done.current=true;onReady();
 },-1);
 return null;
}
