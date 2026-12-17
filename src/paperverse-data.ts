import{useEffect,useState}from'react';
export const PAPER_ROOT='/assets/paperverse-20261116';
export type PaperImage={id?:string;url:string;previewUrl?:string;photoUrl?:string;width:number;height:number;aspect:number;alreadyFramed?:boolean};
export type PaperDocument={id:string;titleZh:string;titleEn:string;pdf:string;pages:(PaperImage&{page:number})[]};
export type PaperAssets={fruits:(PaperImage&{id:string;sourceUrl:string;outline:[number,number][]})[];photos:PaperImage[];poster:PaperImage;certificate:PaperImage&{pdf:string};screens:PaperImage[];documents:PaperDocument[];casePreviews:PaperImage[]};
let cached:PaperAssets|undefined,pending:Promise<PaperAssets>|undefined;
export function loadPaperAssets(){return pending??=(fetch(`${PAPER_ROOT}/manifest.json`).then(r=>{if(!r.ok)throw Error('Paperverse media');return r.json();}).then(v=>{v.certificate={...v.certificate,url:'/assets/portrait-screen-notes-20261117/certificate.webp',previewUrl:'/assets/portrait-screen-notes-20261117/certificate-preview.webp',width:3840,height:2717,aspect:3840/2717};return cached=v;}).catch(e=>{pending=undefined;throw e;}));}
export function usePaperAssets(){const[data,setData]=useState(cached),[error,setError]=useState(false);useEffect(()=>{let live=true;loadPaperAssets().then(v=>{if(live)setData(v);}).catch(()=>{if(live)setError(true);});return()=>{live=false;};},[]);return{data,error};}
export const PAPER_INTRO=[
 {zh:'项目是什么',en:'The project',summary:'把图片与想法变成可预览、可展开、可制作的纸模。',summaryEn:'From images and ideas to models, printable templates and paper creations.',text:'Paperverse 是一个 AI 辅助纸艺创作工具，将参考图片与文字想法，连接到模型预览、展开图和实体制作的创作流程。',english:'Paperverse is an AI-assisted papercraft tool that connects reference images and written ideas with model previews, printable templates and physical making.'},
 {zh:'我的工作',en:'My contribution',summary:'产品架构、多Agent工作流与搭建、交互视觉及前端开发。',summaryEn:'Product architecture, multi-agent workflows and agents, interaction, visual design and front-end development.',text:'我负责产品架构、多Agent工作流设计和Agent搭建、交互与视觉设计，以及前端开发，让创作过程可以被理解、查看和调整。',english:'I was responsible for product architecture, multi-agent workflow design and agent development, interaction and visual design, and front-end development, making the creative process understandable, visible and revisable.'},
 {zh:'团队成果',en:'Team outcome',summary:'交互原型与纸模演示；2026 NVIDIA DGX Spark 黑客松优秀奖。',summaryEn:'Interactive prototype and papercraft demo. Excellent Award, NVIDIA DGX Spark Hackathon 2026.',text:'我们完成了交互原型与纸模制作演示，获得 2026 年第二届 NVIDIA DGX Spark 黑客松优秀奖。',english:'Our team delivered an interactive prototype and papercraft-making demonstration, receiving the Excellent Award at the 2nd NVIDIA DGX Spark Hackathon in 2026.'}
];

export const PAPER_NOTE_COLORS=['#f2e1a3','#cbdcb0','#f4e5b4'] as const;
