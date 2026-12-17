import type {Lang,LockerId} from './data';

export const CABINET_ASSETS='/assets/slides-current-20261117';
export const CURRENT_SLIDES_DOCS='/documents/slides-current-20261117';
export const CABINET_DOCS='/documents/four-cabinets-20261117';
export const AR_LOCKER='future1' as const;
export type FilledCabinet='voice'|'objects'|'apps'|'future1';
export const isFilledCabinet=(id:LockerId):id is FilledCabinet=>['voice','objects','apps','future1'].includes(id);
export type ExhibitImage={url:string;title:string;titleEn:string;aspect:number;displayUrl?:string;crop?:[number,number,number,number];deviceFrame?:boolean};
const art=(file:string,title:string,titleEn:string,aspect:number):ExhibitImage=>({url:`${CABINET_ASSETS}/${file}`,title,titleEn,aspect});
export const VOICE_ASSETS=`${CABINET_ASSETS}/voice`;
export const VOICE_ROUTES={home:0,monitor:2,training:4,expression:9} as const;
export const VOICE_SCREENS:ExhibitImage[]=[
 ['首页','Home'],['欢迎','Welcome'],['开始实时监测','Start monitoring'],['实时监测结果','Monitoring results'],['训练','Training'],['训练计划','Training plan'],['呼吸训练','Breathing practice'],['呼吸训练 · 练习中','Breathing practice · in progress'],['音调变化训练','Pitch variation practice'],['快捷表达','Quick expression'],['我的记录','My records'],
].map(([title,titleEn],i)=>({url:`${VOICE_ASSETS}/screen-${String(i).padStart(2,'0')}.webp`,title,titleEn,aspect:804/1748,crop:[0,0,804,1748]}));
export const VOICE_DECORATIONS:ExhibitImage[]=[
 ['Throat.png','喉部角色','Throat',131/222],['Oropharynx.png','口咽角色','Oropharynx',203/181],['Sound belt.png','声带角色','Vocal folds',115/118],['Oropharynx2.png','口咽角色 · 另一姿态','Oropharynx · alternate pose',158/219],['LOGO.png','嗓音 App 标识','Voice app logo',1],
].map(([file,title,titleEn,aspect])=>({url:`${VOICE_ASSETS}/${file}`,title:String(title),titleEn:String(titleEn),aspect:Number(aspect)}));
export const WARDROBE_SCREENS:ExhibitImage[]=[134,135,136,137,138,139].map((n,i)=>art(`slide-32-image${n}.png`,['搭配发现','数字衣橱','虚拟试穿','卡片交互','搭配收藏','每日推荐'][i],['Outfit discovery','Digital wardrobe','Virtual try-on','Card interaction','Saved outfits','Daily recommendation'][i],.46));
WARDROBE_SCREENS.forEach(im=>{im.crop=[41,41,214,436];});
export const JERSEY_FIGMA={appPrototype:'https://www.figma.com/proto/dDI6MBlvFoE7XEfwNRV8My?node-id=2265-3513&starting-point-node-id=2265%3A3513',bmsPrototype:'https://www.figma.com/proto/dDI6MBlvFoE7XEfwNRV8My?node-id=3572-5863&starting-point-node-id=3572%3A5863'};
const jerseyFrame=(file:string,title:string,titleEn:string,phone=true):ExhibitImage=>({url:`/assets/internship-refinement-20261117/${file}.png`,title,titleEn,aspect:phone?402/874:1440/1024,deviceFrame:phone,...(phone?{crop:[0,0,402,874] as [number,number,number,number]}:{})});
export const JERSEY_SCREENS:ExhibitImage[]=[
 jerseyFrame('home','球衣定制 · 首页','Custom jerseys · home'),
 {...jerseyFrame('product','球衣定制 · 商品详情','Custom jerseys · product'),crop:[0,0,402,875]},
 {...jerseyFrame('customize-list','球衣定制 · 表单编辑','Custom jerseys · list editor'),crop:[0,0,804,1748]},
 {...jerseyFrame('customize-3d','球衣定制 · 3D 编辑','Custom jerseys · 3D editor'),crop:[0,0,804,1748]},
 jerseyFrame('save','球衣定制 · 保存方案','Custom jerseys · save design'),
];
export const MERCHANT_SCREENS:ExhibitImage[]=[
 {...jerseyFrame('bms-studio','BMS · 模板设计工作台','BMS · template design studio',false),aspect:1440/964},
 jerseyFrame('bms-templates','BMS · 模板管理','BMS · template management',false),
 jerseyFrame('bms-models','BMS · 3D 模型管理','BMS · 3D model management',false),
];
export const VOICE_GALLERY:ExhibitImage[]=[
 art('slides/slide-13.jpg','患者界面与角色设计','Patient interface and character design',16/9),
 art('slides/slide-14.jpg','患者旅程设计','Patient journey design',16/9),
 ...VOICE_SCREENS,
 art('slides/slide-21.jpg','费力感知训练研究','Effort-aware practice study',16/9),
 art('slides/slide-18.jpg','医院历史嗓音资料分析','Historical hospital voice analysis',16/9),
];
export const OBJECT_GALLERY:ExhibitImage[]=[
 art('slide-26-image79.png','传感与电路设计','Sensing and circuit design',1.4),
 art('slide-26-image80.jpeg','原型接线','Prototype wiring',1.33),
 art('slide-26-image81.jpeg','液位监测原型','Fluid-level monitoring prototype',.75),
 art('slide-27-image99.jpeg','原始演示记录','Original demonstration record',1.78),
 {url:'/assets/iot_p3_1.png',title:'Arduino Cloud 看板',titleEn:'Arduino Cloud dashboard',aspect:1.4},
 {url:'/assets/iot_p3_4.jpeg',title:'可调支架与传感器',titleEn:'Adjustable support and sensors',aspect:1.3},
];
export const GALLERIES={voice:VOICE_GALLERY,objects:OBJECT_GALLERY,apps:[art('slide-32-image147.png','数字衣橱与搭配设计','Digital wardrobe and outfit design',1.6),...WARDROBE_SCREENS,...JERSEY_SCREENS,...MERCHANT_SCREENS],future1:Array.from({length:6},(_,i)=>({url:`${CABINET_DOCS}/ar-music/page-${String(i+1).padStart(3,'0')}.jpg`,title:`Soul Symphony · 原始作品 ${i+1}`,titleEn:`Soul Symphony · original work ${i+1}`,aspect:2.6664}))} satisfies Record<FilledCabinet,ExhibitImage[]>;
export type CabinetNote={title:string;titleEn:string;summary:string;summaryEn:string;text:string;textEn:string;color:string;bullets?:{text:string;textEn:string;summary:string;summaryEn:string}[]};
export const CABINET_NOTES:Record<FilledCabinet,CabinetNote[]>={
 voice:[
  {title:'从身体，到声音',titleEn:'Body, voice & feedback',summary:'把嗓音记录、练习与反馈连起来。',summaryEn:'Connecting voice records, practice and feedback.',text:'我从院外嗓音练习出发，探索感知、分析与患者反馈之间的联系。硕士项目形成了系统框架与 App 设计，完整训练流程仍待实现。',textEn:'I explored how sensing, analysis and patient feedback could support voice practice between visits. My master’s project produced a system framework and app designs; the complete training workflow remained unfinished.',color:'#f1e4a8'},
  {title:'我做的部分',titleEn:'My contribution',summary:'系统框架、交互设计、研究与分析。',summaryEn:'System framing, interaction design, studies and analysis.',text:'我完成系统框架、App 视觉与交互设计、音频与加速度信号处理代码，并开展后续训练研究和医院历史数据分析。硬件制作与 HuBERT 实验获得外部支持；完整训练流程仍待连接。这里保留三份论文各自的原始版本。',textEn:'I developed the system framing, app visuals and interactions, and audio–accelerometer processing code, followed by voice-practice research and historical hospital-data analysis. Hardware fabrication and the HuBERT experiment received external support; the full training workflow remained to be connected. The three manuscripts retain their original versions.',color:'#d7e5ba'},
 ],
 objects:[
  {title:'IoT 输液监测',titleEn:'IoT IV monitoring',summary:'液位变化 → 本地提醒 → 远程状态。',summaryEn:'Fluid level → local alerts → remote status.',text:'从独自输液时担心睡着的经历出发，我制作了一个液位监测课程原型。两处非接触传感器把液位阶段转换为灯光、蜂鸣器提醒与 Arduino Cloud 看板状态。',textEn:'Inspired by the worry of falling asleep during an IV visit alone, I built a course prototype. Two non-contact sensors translate fluid-level stages into LED and buzzer alerts and Arduino Cloud dashboard updates.',color:'#f1e4a8'},
  {title:'从电路到界面',titleEn:'From circuit to interface',summary:'传感器、阶段逻辑、Wi-Fi 与看板。',summaryEn:'Sensors, stage logic, Wi-Fi and dashboards.',text:'我完成传感器连接、可调支架、阶段逻辑、云端变量与看板，并测试和调试完整流程。这里的照片、接线图与报告记录真实原型；它是课程验证，不是已部署的医疗设备。',textEn:'I connected the sensors, built an adjustable support, implemented stage logic and cloud dashboards, and tested and debugged the workflow. These original photographs and drawings document a course prototype, rather than a deployed medical device.',color:'#d7e5ba'},
 ],
 apps:[
  {title:'实习概览',titleEn:'Internship at HKUST',summary:'HKUST · 2026.02–09。穿搭、球衣定制与商家工具的设计和前端开发。',summaryEn:'HKUST · Feb–Sep 2026. Product design and front-end development for styling, jersey customization and merchant tools.',text:'2026 年 2–9 月，我在香港科技大学综合系统与设计学部担任软件开发方向访问研究员，围绕虚拟穿搭、球衣个性化、商家管理与电商网站，开展产品设计和前端开发。',textEn:'Visiting Researcher, Software Development · HKUST, Division of Integrative Systems and Design (Feb–Sep 2026). My internship focused on styling and virtual try-on, personalized jerseys, merchant management tools and e-commerce storefronts.',color:'#f5d24f'},
  {title:'移动体验',titleEn:'Mobile experiences',summary:'衣橱 App 与球衣定制。',summaryEn:'Wardrobe & jersey apps.',text:'',textEn:'',color:'#b5d77b',bullets:[
   {summary:'Magic Wardrobe：搭配与试穿重构；Angular / Ionic / TypeScript 前端。',summaryEn:'Magic Wardrobe: styling & try-on redesign; Angular / Ionic / TypeScript front end.',text:'Magic Wardrobe：重构搭配与虚拟试穿体验，提升趣味性与视觉一致性；使用 Angular、Ionic 和 TypeScript 实现前端。',textEn:'Magic Wardrobe: redesigned the styling and virtual try-on experience for greater playfulness and visual coherence; implemented the front end in Angular, Ionic, and TypeScript.'},
   {summary:'球衣 App：设计并实现个性化 DIY 定制流程。',summaryEn:'Jersey App: designed and implemented the mobile DIY customization workflow.',text:'球衣定制 App：设计并实现个性化球衣 DIY 流程，将视觉定制整合进移动端交互。',textEn:'Custom Jersey App: designed and implemented a DIY workflow for personalized jerseys, integrating visual customization into the mobile app.'},
  ]},
  {title:'后台与网站',titleEn:'BMS & storefronts',summary:'商家管理与电商网站。',summaryEn:'Merchant tools & storefronts.',text:'',textEn:'',color:'#c4a0df',bullets:[
   {summary:'球衣 BMS：核心管理系统设计、实现、部署与持续优化。',summaryEn:'Jersey BMS: core system design, implementation, deployment and optimization.',text:'球衣 BMS：设计并实现面向商家的核心定制管理系统，完成部署并持续优化。',textEn:'Custom Jersey BMS: designed and implemented the core merchant-facing customization management system, including deployment and ongoing optimization.'},
   {summary:'球衣与球鞋网站：设计及前端实现，展示定制电商服务。',summaryEn:'Jersey & sneaker storefronts: design and front-end implementation for merchant demos.',text:'球衣与球鞋商店演示：完成两个网站的设计与前端实现，向潜在商家展示定制电商服务。',textEn:'Jersey & Sneaker Storefront Demos: designed both storefronts and implemented their front ends to showcase custom e-commerce services to prospective merchants.'},
  ]},
 ],
 future1:[
  {title:'声音留下的痕迹',titleEn:'Traces of sound',summary:'让城市音乐变成可探索的点、线、面。',summaryEn:'Urban music, made visible through points, lines and planes.',text:'Soul Symphony 是我在哈尔滨城市音乐情境中展开的个人 AR 体验设计。作品把音乐演奏、地点与人的探索联系起来，用富有表现力的点线面传达声音的空间痕迹。',textEn:'Soul Symphony is my individual AR experience-design project around music in Harbin. It links performance, place and exploration, using expressive points, lines and planes to visualize spatial traces of sound.',color:'#b9a0e7'},
  {title:'继续探索',titleEn:'What comes next',summary:'地点、朝向与探索意图，可以怎样影响下一段声音？',summaryEn:'How could place, orientation and intent guide the next sound?',text:'柜中的公园音乐地图是这次为网页制作的互动演绎。可以沿街行走、进入公园，或抓起小人直接放置；靠近乐器会听见音乐，飘出的立体图形可以收藏到地图旁。未来可以从一个地点与几段声音开始，先验证位置和朝向引导，再探索 Agent 对探索意图的理解与声音选择。',textEn:'The park sound map is a new web interpretation of the design. Walk along streets, enter parks, or pick up the listener. Approaching an instrument reveals its music; floating forms can be collected beside the map. A future study could start with one place and a few sounds, test position and orientation cues, then explore agent-supported intent understanding and sound selection.',color:'#96c9ef'},
 ],
};
export const cabinetTitle=(id:FilledCabinet,lang:Lang)=>({voice:['身体与声音','Body & voice'],objects:['IoT 智能输液监测','IoT · IV Monitoring'],apps:['实习：产品与界面','Internship · products & interfaces'],future1:['Soul Symphony · XR','Soul Symphony · XR']}[id][lang==='zh'?0:1]);

export const INTERNSHIP_DECORATIONS:ExhibitImage[]=[341,342,382,385,387,388].map((id,i)=>({url:`/assets/internship-polish-20261117/Group ${id}.png`,displayUrl:`/assets/internship-display-20261118/decoration-${id}.webp`,title:['万圣节卡套','圣诞卡套','星星卡背','万圣节搭配','圣诞搭配卡','万圣节搭配卡'][i],titleEn:['Halloween sleeve','Christmas sleeve','Star card backs','Halloween styling','Christmas outfit card','Halloween outfit card'][i],aspect:[1191/1572,1191/1572,875/1164,939/1326,1603/1764,1604/1720][i]}));
