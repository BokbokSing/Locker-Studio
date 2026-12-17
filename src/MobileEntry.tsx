import {Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode} from 'react';
import MobileHome from './MobileHome';
import {SceneBoot} from './SceneBoot';
import {reportLoading, useLoading} from './loading';
import './mobile.css';

const Room = lazy(async () => {const [module] = await Promise.all([import('./App'),...['Courier Prime','Archivo','VT323','Caveat'].map(font=>document.fonts.load(`16px \"${font}\"`).catch(()=>[]))]); reportLoading('assets'); return module;});
class RoomBoundary extends Component<{children:ReactNode;onExit:()=>void},{failed:boolean}> {
 state={failed:false}; static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<div className="mobile-room-error" role="alert"><h2>房间暂时无法打开</h2><p>The collection is still available to read.</p><button onClick={this.props.onExit}>返回作品 / Back to work</button></div>:this.props.children;}
}
export default function MobileEntry(){
 const [visible,setVisible]=useState(!document.hidden);
 const [entered,setEntered]=useState(false),[active,setActive]=useState(false),[locker,setLocker]=useState<string>(),{stage}=useLoading();
 useEffect(()=>{const change=()=>setVisible(!document.hidden);document.addEventListener('visibilitychange',change);return()=>document.removeEventListener('visibilitychange',change);},[]);
 const scroll=useRef(0),home=useRef<HTMLDivElement>(null);
 const exit=()=>{setActive(false);requestAnimationFrame(()=>{window.scrollTo(0,scroll.current);home.current?.querySelector<HTMLButtonElement>('.mobile-explore')?.focus({preventScroll:true});});};
 const enter=(id?:string)=>{scroll.current=window.scrollY;setLocker(id);setEntered(true);setActive(true);};
 useEffect(()=>{document.documentElement.classList.add('is-mobile-home');return()=>document.documentElement.classList.remove('is-mobile-home');},[]);
 useEffect(()=>{document.documentElement.classList.toggle('mobile-exploring',active);return()=>document.documentElement.classList.remove('mobile-exploring');},[active]);
 return <><div ref={home} hidden={active}><MobileHome onExplore={enter}/></div>{entered&&<div className="mobile-room-shell" hidden={!active} inert={!active}><RoomBoundary onExit={exit}><Suspense fallback={null}><Room mobileMode mobileActive={active&&visible} initialLocker={locker} onExitMobile={exit}/></Suspense></RoomBoundary>{stage!=='ready'&&active&&<><SceneBoot/><button className="mobile-loading-exit" onClick={exit}>{document.documentElement.lang==='zh-CN'?'← 返回阅读':'← Back to reading'}</button></>}</div>}</>;
}
