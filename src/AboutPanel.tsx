import{PixelIdentityMark}from'./PixelIdentityMark';
import{PIXEL_AVATAR}from'./theme';
import{useState}from'react';import{Check,Copy,FileText,Mail}from'lucide-react';import{PERSONAL}from'./personal-data';import{label,type Lang}from'./data';import{PROFILE_EMAILS,PROFILE_INTRO,PROFILE_PHOTO,PROFILE_JOURNEY,PROFILE_ROOM,PROFILE_TAGS,PROFILE_WELCOME}from'./profile-data';
export function About({lang,onRead,onJourney}:{lang:Lang;onRead:(id:string)=>void;onJourney:()=>void}){
 const[copied,setCopied]=useState('');
 const copy=async(address:string)=>{try{await navigator.clipboard.writeText(address);setCopied(address);setTimeout(()=>setCopied(''),2000);}catch{setCopied('');}};
 return <article className="about-panel panel-pad profile-panel"><div className="profile-layout">
 <h1 className="about-name">Weiqing<br/><em>Xu.</em></h1>
 <figure className="profile-portrait"><img src={PROFILE_PHOTO} alt={label(lang,'我和小狗的合照','A photograph of me with a dog')}/></figure>
 <h2>{label(lang,PROFILE_WELCOME.zh,PROFILE_WELCOME.en)}</h2>
 <p>{label(lang,PROFILE_INTRO.zh,PROFILE_INTRO.en)}</p>
 <p>{label(lang,PROFILE_ROOM.zh,PROFILE_ROOM.en)}</p>
 <div className="about-tags profile-tags">{PROFILE_TAGS.map(tag=><span key={tag}>{tag}</span>)}</div>
 <div className="about-links"><button className="solid-button" onClick={()=>onRead('cv')}><FileText size={16}/>{label(lang,'翻阅 CV','Read my CV')}</button><a className="outline-button" href={`mailto:${PROFILE_EMAILS[0].address}`}><Mail size={16}/>{label(lang,'写封邮件','Say hello')}</a></div>
 <div className="profile-emails">{PROFILE_EMAILS.map(email=><div key={email.kind}><span>{label(lang,email.zh,email.en)}</span><a href={`mailto:${email.address}`}>{email.address}</a><button onClick={()=>void copy(email.address)} aria-label={label(lang,`复制${email.zh}`,`Copy ${email.en.toLowerCase()}`)}>{copied===email.address?<Check size={14}/>:<Copy size={14}/>}</button></div>)}</div>
 </div><button className="profile-journey" onClick={onJourney} aria-label={label(lang,'放大查看教育与工作经历','Enlarge education and work timeline')}><img src={PROFILE_JOURNEY} alt={label(lang,'我的教育与工作经历时间线','My education and work timeline')} width={1785} height={497} draggable={false} loading="lazy"/></button><div className="creator-note pixel-creator-card"><PixelIdentityMark kind="avatar" src={PIXEL_AVATAR} alt={label(lang,'我的像素头像','My pixel portrait')}/><PixelIdentityMark kind="logo" src={PERSONAL.accountLogo.url} alt={label(lang,'像素纤维球账号标识','Pixel Fiber Ball logo')}/><span>{label(lang,'另一枚名字：像素纤维球','Also making things as Pixel Fiber Ball')}<a href={PERSONAL.xhsUrl} target="_blank" rel="noreferrer">{label(lang,'去看看像素作品','Visit my pixel art')} ↗</a></span></div></article>;
}
