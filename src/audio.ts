let context: AudioContext | undefined;
export function playSound(kind: 'open'|'close'|'locked'|'paper'|'pick', enabled = true) {
 if(!enabled) return;
 try {
  context ??= new AudioContext();
  if(context.state==='suspended') void context.resume();
  const now=context.currentTime, duration=kind==='open'?0.62:kind==='close'?0.38:0.17;
  const noise=context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++) samples[i]=(Math.random()*2-1)*Math.exp(-i/samples.length*5);
  const source=context.createBufferSource(); source.buffer=noise;
  const filter=context.createBiquadFilter();filter.type='bandpass';filter.frequency.value=kind==='paper'?2600:kind==='pick'?1100:kind==='locked'?1300:440;filter.Q.value=1.2;
  const gain=context.createGain();gain.gain.setValueAtTime(kind==='paper'?0.055:0.08,now);gain.gain.exponentialRampToValueAtTime(0.001,now+duration);
  source.connect(filter).connect(gain).connect(context.destination);source.start(now);
  if(kind==='open'||kind==='close'||kind==='locked') {
   [145,430,810].forEach((freq,i)=>{const osc=context!.createOscillator(), g=context!.createGain();osc.type='triangle';osc.frequency.setValueAtTime(freq,now);g.gain.setValueAtTime(0,now);g.gain.setValueAtTime(0.032/(i+1),now+0.035);g.gain.exponentialRampToValueAtTime(0.0001,now+0.23);osc.connect(g).connect(context!.destination);osc.start(now);osc.stop(now+0.25);});
  }
 } catch { /* Sound is optional; browsing stays available. */ }
}
