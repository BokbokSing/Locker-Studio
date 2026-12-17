import {INSTRUMENTS,SOURCE_BY_ID,START_POINT,WALK_SPEED,HEARING_RADIUS,COMPACT_TOUR,FULL_TOUR,TOUR_DWELL,inCompactWindow,audibleInstruments,distance,findRoute,instrumentDestination,snapToPath,isWalkable,type InstrumentId,type MapPoint} from './sound-map-data';
import{MAX_CAPTURED,type CapturedFigure,type SoundFigure}from'./music-sculpture-data';
type TrackData={duration:number;rmsStep:number;rms:number[];bands?:number[][];events:{time:number;midi:number;duration:number}[]};
type Voice={source:AudioBufferSourceNode;gain:GainNode;pan:StereoPannerNode};
export type MapSnapshot={session:boolean;playing:boolean;active:InstrumentId|null;audible:string;dragging:boolean;walking:boolean;audio:'idle'|'loading'|'ready'|'blocked'|'error';soundEnabled:boolean;captureCount:number;captureDragging:boolean;captureRevision:number;autopilot:boolean;expanded:boolean};
const IDS=INSTRUMENTS.map(i=>i.id);
const zeros=()=>Object.fromEntries(IDS.map(id=>[id,0])) as Record<InstrumentId,number>;
export const MUSIC_ASSETS='/assets/ar-tour-20261117/audio/';const ASSETS=MUSIC_ASSETS;
export class SoundMapEngine{
 readonly state={position:{...START_POINT},dragPosition:{...START_POINT},autopilot:true,expanded:false,tourIndex:0,dwell:1.2,tourStops:[] as InstrumentId[],route:[] as MapPoint[],target:null as MapPoint|null,input:{x:0,y:0},dragging:false,active:'sax' as InstrumentId|null,audible:['sax'] as InstrumentId[],saxNotes:[] as {id:number;index:number;at:number}[],time:0,gain:zeros(),reveal:zeros(),energy:zeros(),spectrum:Object.fromEntries(INSTRUMENTS.map(i=>[i.id,[0,0,0]])) as Record<InstrumentId,number[]>,onset:zeros(),captured:[] as CapturedFigure[],captureDragging:false,heading:0,session:false,paused:false,suspended:false,hidden:false};
 private cabinetReady=false;private compactReturn={...START_POINT};private listeners=new Set<()=>void>();private frames=new Set<()=>void>();private timer:number|undefined;private last=0;
 private snapshot:MapSnapshot={session:false,playing:false,active:null,audible:'',dragging:false,walking:false,audio:'idle',soundEnabled:true,captureCount:0,captureDragging:false,captureRevision:0,autopilot:true,expanded:false};
 private saxBuffers=new Map<number,AudioBuffer>();private saxCount=0;private duckUntil=0;private epoch:number|null=null;private compressor:DynamicsCompressorNode|null=null;private audio:AudioContext|null=null;private master:GainNode|null=null;private analyser:AnalyserNode|null=null;private voices=new Map<InstrumentId,Voice>();
 private buffers=new Map<InstrumentId,AudioBuffer>();private previews=new Map<InstrumentId,AudioBuffer>();private metadata=new Map<InstrumentId,TrackData>();
 private loading:Promise<void>|null=null;private enabled=true;private disposed=false;private generation=0;private previewSources=new Set<AudioBufferSourceNode>();private owners=0;private nextCapture=1;private captureRevision=0;private previewCount=0;private metadataLoading:Promise<void>|null=null;
 subscribe=(fn:()=>void)=>{this.listeners.add(fn);return()=>{this.listeners.delete(fn);};};
 getSnapshot=()=>this.snapshot;
 onFrame=(fn:()=>void)=>{this.frames.add(fn);return()=>{this.frames.delete(fn);};};
 private publish(patch:Partial<MapSnapshot>={}){
  const s=this.state,next={...this.snapshot,session:s.session,playing:s.session&&!s.paused&&!s.suspended&&!s.hidden,active:s.active,audible:s.audible.join(','),dragging:s.dragging,walking:s.route.length>0||!!(s.input.x||s.input.y),soundEnabled:this.enabled,captureCount:s.captured.length,captureDragging:s.captureDragging,captureRevision:this.captureRevision,autopilot:s.autopilot,expanded:s.expanded,...patch};
  if(Object.keys(next).some(k=>next[k as keyof MapSnapshot]!==this.snapshot[k as keyof MapSnapshot])){this.snapshot=next;this.listeners.forEach(fn=>fn());}
 }
 private frame(){this.frames.forEach(fn=>fn());}
 async unlock(){
  if(this.disposed||!this.enabled)return;
  try{
   if(!this.audio||this.audio.state==='closed'){
    this.audio=new AudioContext();this.master=this.audio.createGain();this.master.gain.value=.28;
    this.analyser=this.audio.createAnalyser();this.analyser.fftSize=256;this.compressor=this.audio.createDynamicsCompressor();this.compressor.threshold.value=-12;this.compressor.knee.value=14;this.compressor.ratio.value=3;this.compressor.attack.value=.008;this.compressor.release.value=.18;this.master.connect(this.compressor).connect(this.analyser).connect(this.audio.destination);
   }
   const ctx=this.audio,resuming=ctx.resume();if(ctx.state!=='running')this.publish({audio:'blocked'});await resuming;if(this.disposed||!this.enabled)return;
   this.publish({audio:ctx.state==='running'?'ready':'blocked'});void this.load();
  }catch{this.publish({audio:'blocked'});}
 }
 private loadMetadata(){if(this.metadataLoading)return this.metadataLoading;this.metadataLoading=Promise.all(IDS.map(async id=>{const r=await fetch(ASSETS+id+'.json');if(!r.ok)throw Error('music metadata');const data=await r.json() as TrackData;if(!this.disposed)this.metadata.set(id,data);})).then(()=>{}).catch(()=>{this.metadataLoading=null;});return this.metadataLoading;}
 private load(){
  if(this.loading)return this.loading;if(this.buffers.size===IDS.length&&this.saxBuffers.size===7)return Promise.resolve();
  this.publish({audio:'loading'});const token=this.generation,ctx=this.audio;if(!ctx)return Promise.resolve();
  this.loading=Promise.all([Promise.all(IDS.map(async id=>{
   const response=await Promise.all([fetch(ASSETS+id+'.mp3'),fetch(ASSETS+id+'-preview.mp3'),fetch(ASSETS+id+'.json')]);
   if(response.some(r=>!r.ok))throw Error('instrument asset');
   const [buffer,preview,data]=await Promise.all([response[0].arrayBuffer().then(b=>ctx.decodeAudioData(b)),response[1].arrayBuffer().then(b=>ctx.decodeAudioData(b)),response[2].json() as Promise<TrackData>]);
   if(this.disposed||token!==this.generation)return;this.buffers.set(id,buffer);this.previews.set(id,preview);this.metadata.set(id,data);
  })),Promise.all(Array.from({length:7},async(_,i)=>{const r=await fetch(ASSETS+`sax-note-${i}.mp3`);if(!r.ok)throw Error('sax note');const buffer=await ctx.decodeAudioData(await r.arrayBuffer());if(!this.disposed&&token===this.generation)this.saxBuffers.set(i,buffer);}))]).then(()=>{if(!this.disposed&&token===this.generation){this.publish({audio:this.audio?.state==='running'?'ready':'blocked'});this.frame();}}).catch(()=>{if(!this.disposed)this.publish({audio:'error'});}).finally(()=>{this.loading=null;});return this.loading;
 }
 setEnabled=(enabled:boolean)=>{
  this.enabled=enabled;if(!enabled){this.stopVoices();this.stopPreviews();if(this.audio?.state==='running')void this.audio.suspend();}
  else if(this.state.session&&!this.state.suspended&&!this.state.hidden)void this.unlock();this.publish();this.frame();
 };
 setSession=(active:boolean)=>{
  if(this.state.session===active)return;this.state.session=active;
  if(active){this.reset();void this.loadMetadata();if(this.enabled)void this.unlock();}else{this.state.route=[];this.state.target=null;this.state.input={x:0,y:0};this.state.dragging=false;this.state.captureDragging=false;this.state.active=null;this.state.audible=[];this.state.saxNotes=[];this.state.gain=zeros();this.state.reveal=zeros();this.state.energy=zeros();this.stopVoices();this.stopPreviews();if(this.audio?.state==='running')void this.audio.suspend();}
  this.manageTimer();this.publish();this.frame();
 };
 setSuspended=(suspended:boolean)=>{if(this.state.suspended===suspended)return;this.state.suspended=suspended;if(suspended){this.state.input={x:0,y:0};this.state.dragging=false;this.state.captureDragging=false;this.stopVoices();this.stopPreviews();if(this.audio?.state==='running')void this.audio.suspend();}else if(this.state.session&&this.enabled)void this.unlock();this.manageTimer();this.publish();};
 setHidden=(hidden:boolean)=>{this.state.hidden=hidden;if(hidden){this.state.input={x:0,y:0};this.state.dragging=false;this.state.captureDragging=false;this.stopVoices();this.stopPreviews();if(this.audio?.state==='running')void this.audio.suspend();}else if(this.state.session&&!this.state.suspended&&this.enabled)void this.unlock();this.manageTimer();this.publish();};
 toggle=()=>{void this.unlock();this.state.paused=!this.state.paused;if(this.state.paused)this.stopVoices();this.publish();this.frame();};
 stop=()=>this.setSession(false);
 reset=()=>{const s=this.state;s.autopilot=true;s.tourIndex=0;s.dwell=1.2;s.tourStops=[];this.compactReturn={...START_POINT};s.position={...START_POINT};s.dragPosition={...START_POINT};s.route=[];s.target=null;s.input={x:0,y:0};s.dragging=false;s.captureDragging=false;s.onset=zeros();for(const id of IDS)s.spectrum[id].fill(0);s.time=0;s.heading=0;s.active='sax';s.audible=['sax','flute'];s.saxNotes=[];this.saxCount=0;this.duckUntil=0;s.paused=false;s.gain=zeros();s.reveal=zeros();s.energy=zeros();this.stopVoices();this.publish();this.frame();};
 navigate=(point:MapPoint)=>{this.takeControl();void this.unlock();const s=this.state;s.input={x:0,y:0};s.route=findRoute(s.position,point);s.target=s.route.length?{...s.route[s.route.length-1]}:null;s.paused=false;this.publish();this.frame();};
 visit=(id:InstrumentId)=>{this.preview(id);this.navigate(instrumentDestination(id));};
 preview=(id:InstrumentId)=>{
  if(!this.enabled||!this.state.session||this.state.hidden)return;void this.unlock().then(async()=>{
   if(!this.previews.has(id))await this.load();if(!this.enabled||!this.state.session||this.state.hidden||this.disposed)return;
   const ctx=this.audio,buffer=this.previews.get(id);if(!ctx||ctx.state!=='running'||!buffer||!this.master)return;
   this.stopPreviews();const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;gain.gain.setValueAtTime(.43,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.70);source.connect(gain).connect(this.master);source.onended=()=>{this.previewSources.delete(source);source.disconnect();gain.disconnect();};this.previewSources.add(source);this.previewCount++;source.start();source.stop(ctx.currentTime+.72);
  });
 };
 playSaxNote=()=>{
  const s=this.state;if(!s.session||s.suspended||s.hidden)return;const index=this.saxCount++%7,id=this.saxCount;
  s.saxNotes=[...s.saxNotes.slice(-7),{id,index,at:performance.now()}];this.duckUntil=performance.now()+760;this.frame();
  if(!this.enabled)return;void this.unlock().then(async()=>{
   if(!this.saxBuffers.has(index))await this.load();const ctx=this.audio,buffer=this.saxBuffers.get(index);
   if(!this.enabled||!s.session||s.suspended||s.hidden||!ctx||ctx.state!=='running'||!buffer||!this.master||this.disposed)return;
   const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;gain.gain.value=.95;source.connect(gain).connect(this.master);source.onended=()=>{this.previewSources.delete(source);source.disconnect();gain.disconnect();};this.previewSources.add(source);source.start();
  });
 };
 setInput=(x:number,y:number)=>{const s=this.state;s.input={x,y};if(x||y){this.takeControl();s.route=[];s.target=null;s.paused=false;void this.unlock();}this.publish();this.frame();};
 beginDrag=()=>{this.takeControl();const s=this.state;s.dragging=true;s.dragPosition={...s.position};s.route=[];s.target=null;s.input={x:0,y:0};this.publish();this.frame();};
 dragTo=(p:MapPoint)=>{if(!this.state.dragging)return;this.state.dragPosition={x:Math.max(-1.96,Math.min(1.96,p.x)),y:Math.max(-1.1,Math.min(1.1,p.y))};this.frame();};
 drop=(cancel=false)=>{const s=this.state;if(!s.dragging)return;if(!cancel){const p=snapToPath(s.dragPosition);s.position={x:p.x,y:p.y};s.paused=false;void this.unlock();}s.dragging=false;this.publish();this.frame();};
 capture=(figure:SoundFigure)=>{const s=this.state;if(s.captured.some(c=>c.key===figure.key)||s.captured.length>=MAX_CAPTURED)return false;s.captured.push({...figure,uid:this.nextCapture++,createdAt:performance.now(),offset:{x:0,y:0}});this.captureRevision++;this.publish();this.frame();return true;};
 returnFigure=(uid:number)=>{this.state.captured=this.state.captured.filter(c=>c.uid!==uid);this.state.captureDragging=false;this.captureRevision++;this.publish();this.frame();};
 returnFigures=()=>{this.state.captured=[];this.state.captureDragging=false;this.captureRevision++;this.publish();this.frame();};
 beginCaptureDrag=()=>{this.state.captureDragging=true;this.state.input={x:0,y:0};this.publish();};
 moveFigure=(uid:number,offset:MapPoint)=>{const figure=this.state.captured.find(c=>c.uid===uid);if(figure)figure.offset={x:offset.x,y:offset.y};this.frame();};
 endCaptureDrag=()=>{this.state.captureDragging=false;this.publish();this.frame();};
 private takeControl(){this.state.autopilot=false;this.state.dwell=0;}
 setCabinetReady=(ready:boolean)=>{this.cabinetReady=ready;};
 setExpanded=(expanded:boolean)=>{
  const s=this.state;if(s.expanded===expanded)return;
  if(expanded)this.compactReturn={...s.position};
  else if(!inCompactWindow(s.position)){s.position={...this.compactReturn};s.dragPosition={...s.position};s.route=[];s.target=null;}
  s.expanded=expanded;
  if(!expanded&&!s.autopilot&&s.route.some(p=>!inCompactWindow(p))){s.route=[];s.target=null;}
  if(s.autopilot){s.route=[];s.target=null;s.dwell=.4;const tour=expanded?FULL_TOUR:COMPACT_TOUR;s.tourIndex=tour.indexOf(s.active??'sax');if(s.tourIndex<0)s.tourIndex=0;}
  this.publish();this.frame();
 };
 private tourStep(dt:number){
  const s=this.state;if(!s.autopilot||!s.expanded&&!this.cabinetReady||s.route.length||s.dragging||s.captureDragging)return;
  s.dwell=Math.max(0,s.dwell-dt);if(s.dwell>0)return;
  const tour=s.expanded?FULL_TOUR:COMPACT_TOUR,id=tour[s.tourIndex%tour.length];s.tourIndex=(s.tourIndex+1)%tour.length;
  s.route=findRoute(s.position,instrumentDestination(id),!s.expanded);s.target=s.route.length?{...s.route[s.route.length-1]}:null;
  if(!s.route.length)s.dwell=TOUR_DWELL;this.publish();
 }
 private manageTimer(){window.clearInterval(this.timer);this.timer=undefined;if(this.state.session&&!this.state.suspended&&!this.state.hidden&&!this.disposed){this.last=performance.now();this.timer=window.setInterval(()=>{const now=performance.now(),dt=Math.min(.10,(now-this.last)/1000);this.last=now;this.tick(dt);},33);}}
 // Continuous walking and short keypad taps use the same collision response.
 private moveInput(dt:number){const s=this.state;const length=Math.hypot(s.input.x,s.input.y),dx=s.input.x/length*WALK_SPEED*dt,dy=s.input.y/length*WALK_SPEED*dt;let q={x:s.position.x+dx,y:s.position.y+dy};if(!isWalkable(q)){if(isWalkable({x:q.x,y:s.position.y}))q.y=s.position.y;else if(isWalkable({x:s.position.x,y:q.y}))q.x=s.position.x;else q={...s.position};}if(distance(q,s.position)>.0001)s.heading=Math.atan2(-(q.x-s.position.x),q.y-s.position.y);s.position=q;}
 nudge=(x:number,y:number)=>{const s=this.state;if((!x&&!y)||!s.session||s.suspended||s.hidden||s.dragging||s.captureDragging||s.input.x||s.input.y)return;this.setInput(x,y);this.moveInput(.16);this.setInput(0,0);};
 // One clock drives the cabinet and enlarged map; neither view owns the route.
 tick(dt:number){
  const s=this.state;if(!s.session||s.suspended||s.hidden)return;
  if(!s.paused){s.time=this.audio?.state==='running'&&this.epoch!==null?this.audio.currentTime-this.epoch:s.time+dt;
   if(!s.dragging&&!s.captureDragging){
    this.tourStep(dt);
    if(s.input.x||s.input.y)this.moveInput(dt);
    else if(s.route.length){let budget=WALK_SPEED*dt;while(s.route.length&&budget>0){const next=s.route[0],d=distance(s.position,next);if(d<.0001){s.route.shift();continue;}s.heading=Math.atan2(-(next.x-s.position.x),next.y-s.position.y);if(d<=budget){s.position={...next};budget-=d;s.route.shift();}else{s.position={x:s.position.x+(next.x-s.position.x)*budget/d,y:s.position.y+(next.y-s.position.y)*budget/d};budget=0;}}if(!s.route.length){s.target=null;if(s.autopilot){s.dwell=TOUR_DWELL;const tour=s.expanded?FULL_TOUR:COMPACT_TOUR;s.tourStops.push(tour[(s.tourIndex-1+tour.length)%tour.length]);if(s.tourStops.length>28)s.tourStops.shift();}this.publish();}}
   }
  }
  const audible=audibleInstruments(s.position),active=audible[0]??null;
  if(s.active!==active||s.audible.join(',')!==audible.join(',')){s.active=active;s.audible=audible;this.publish();}
  // Remove the outgoing quiet voice before introducing a third source. Every
  // part uses the same audio-clock origin, bar length, tempo and harmony.
  for(const[id,v]of this.voices)if(!audible.includes(id)){v.source.stop();v.source.disconnect();v.gain.disconnect();v.pan.disconnect();this.voices.delete(id);}
  const strengths=INSTRUMENTS.map(i=>{const d=distance(s.position,i),t=audible.includes(i.id)&&!s.paused&&!s.dragging?Math.max(0,Math.min(1,(HEARING_RADIUS-d)/.48)):0;return t*t*(3-2*t);});
  const normalizer=Math.max(1,Math.sqrt(strengths.reduce((sum,g)=>sum+g*g,0)));
  for(const [i,instrument] of INSTRUMENTS.entries()){const id=instrument.id,target=strengths[i]/normalizer;
   s.gain[id]+=(target-s.gain[id])*(1-Math.exp(-dt/.28));
   const ribbon=target>.001?.30+.70*target:0;s.reveal[id]+=(ribbon-s.reveal[id])*(1-Math.exp(-dt/.52));if(s.reveal[id]<.002)s.reveal[id]=0;
   const meta=this.metadata.get(id),at=meta?s.time%meta.duration:0,index=meta?Math.min(meta.rms.length-1,Math.floor(at/meta.rmsStep)):0,rms=meta?meta.rms[index]??0:.08;
   const bands=meta?.bands?.[index]??[rms*2,rms*3,rms*2];for(let b=0;b<3;b++){const targetBand=Math.min(1,bands[b])*s.gain[id],prior=s.spectrum[id][b];s.spectrum[id][b]+=(targetBand-prior)*(1-Math.exp(-dt/(targetBand>prior?.09:.36)));}
   const note=meta?.events.find(event=>at>=event.time&&at<event.time+.16);const pulse=note?(1-(at-note.time)/.16)*s.gain[id]:0;s.onset[id]+=(pulse-s.onset[id])*(1-Math.exp(-dt/.055));
   s.energy[id]=Math.min(1,rms*6.0)*s.gain[id];this.updateVoice(id);
  }
  s.saxNotes=s.saxNotes.filter(n=>performance.now()-n.at<1450);if(!s.paused||s.saxNotes.length||IDS.some(id=>s.reveal[id]>0))this.frame();
 }
 private updateVoice(id:InstrumentId){
  const ctx=this.audio;if(!ctx||ctx.state!=='running'||!this.enabled||!this.master)return;
  const s=this.state,g=s.audible.includes(id)?s.gain[id]:0;let voice=this.voices.get(id);
  if((s.paused||g<.005)&&voice){voice.source.stop(ctx.currentTime+.06);voice.gain.gain.setTargetAtTime(0,ctx.currentTime,.018);this.voices.delete(id);return;}
  if(g>=.005&&!s.paused&&!voice){const buffer=this.buffers.get(id);if(!buffer)return;const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner();source.buffer=buffer;source.loop=true;gain.gain.value=0;source.connect(gain).connect(pan).connect(this.master);source.onended=()=>{source.disconnect();gain.disconnect();pan.disconnect();};if(this.epoch===null)this.epoch=ctx.currentTime-s.time;source.start(0,((ctx.currentTime-this.epoch)%buffer.duration+buffer.duration)%buffer.duration);voice={source,gain,pan};this.voices.set(id,voice);}
  if(voice){voice.gain.gain.setTargetAtTime(g*(performance.now()<this.duckUntil?.34:1),ctx.currentTime,.055);voice.pan.pan.setTargetAtTime(Math.max(-.55,Math.min(.55,(SOURCE_BY_ID[id].x-s.position.x)*1.1)),ctx.currentTime,.14);}
 }
 private stopVoices(){this.epoch=null;for(const v of this.voices.values()){try{v.source.stop();v.source.disconnect();v.gain.disconnect();v.pan.disconnect();}catch{}}this.voices.clear();}
 private stopPreviews(){for(const s of this.previewSources){try{s.stop();}catch{}}this.previewSources.clear();}
 diagnostics(){const waveform=new Float32Array(128);this.analyser?.getFloatTimeDomainData(waveform);const outputRms=Math.sqrt(waveform.reduce((a,b)=>a+b*b,0)/waveform.length);return{outputRms,cabinetReady:this.cabinetReady,autopilot:this.state.autopilot,expanded:this.state.expanded,tourStops:[...this.state.tourStops],dwell:this.state.dwell,previewCount:this.previewCount,saxCount:this.saxCount,lastSaxIndex:this.saxCount?(this.saxCount-1)%7:null,saxNoteCount:this.state.saxNotes.length,ducked:performance.now()<this.duckUntil,voiceIds:[...this.voices.keys()],audible:[...this.state.audible],trackDurations:Object.fromEntries([...this.buffers].map(([id,b])=>[id,b.duration])),epoch:this.epoch,audioState:this.audio?.state??'none',voices:this.voices.size,previews:this.previewSources.size,buffers:this.buffers.size,clockRunning:this.timer!==undefined,session:this.state.session,time:this.state.time,position:{...this.state.position},route:this.state.route.map(p=>({...p})),captured:this.state.captured.map(c=>({uid:c.uid,source:c.source,kind:c.kind,offset:{...c.offset}})),spectrum:this.state.spectrum,captureDragging:this.state.captureDragging,active:this.state.active,gain:{...this.state.gain},reveal:{...this.state.reveal}};}
 retain(){this.owners++;}
 release(){this.owners--;if(this.owners<=0)this.dispose();}
 dispose(){this.disposed=true;this.generation++;window.clearInterval(this.timer);this.timer=undefined;this.stopVoices();this.stopPreviews();if(this.audio&&this.audio.state!=='closed')void this.audio.close();this.listeners.clear();this.frames.clear();}
}
