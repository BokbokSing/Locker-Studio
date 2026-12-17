import{type CSSProperties}from'react';
// Layout crops only empty margins. Source images and visible artwork stay intact.
export function PixelIdentityMark({src,alt,kind}:{src:string;alt:string;kind:'avatar'|'logo'}){
 const source=kind==='avatar'?[256,256]:[1200,675],crop=kind==='avatar'?[16,28,220,228]:[19,75,1168,493];
 return <span className={`pixel-identity-mark pixel-identity-${kind}`} style={{aspectRatio:`${crop[2]} / ${crop[3]}`} as CSSProperties}><img className={`pixel-creator-${kind}`} src={src} alt={alt} style={{width:`${source[0]/crop[2]*100}%`,height:`${source[1]/crop[3]*100}%`,left:`${-crop[0]/crop[2]*100}%`,top:`${-crop[1]/crop[3]*100}%`}}/></span>;
}
