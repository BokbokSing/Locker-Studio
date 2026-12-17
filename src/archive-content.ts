export type LibraryScope='all'|'research'|'projects'|'academics';
export const ARCHIVE_RESEARCH_IDS=['chi','jmir'] as const;
export const ARCHIVE_PROJECT_IDS=['iot-reviewed','iot','ar-music','objects-slides','voice-design','internship-slides','fox-blueprint'] as const;
export const ARCHIVE_ACADEMIC_IDS=['transcript-polyu','transcript-neu','transcript-hit'] as const;
export function inLibraryScope(id:string,scope:LibraryScope){return scope==='all'||(scope==='research'?ARCHIVE_RESEARCH_IDS:scope==='projects'?ARCHIVE_PROJECT_IDS:ARCHIVE_ACADEMIC_IDS).some(value=>value===id);}
export const ARCHIVE_PRINTS={
 chi:{url:'/assets/archive-20261118/chi-cover.webp',aspect:.7727620504973222},
 jmir:{url:'/assets/archive-20261118/jmir-cover.webp',aspect:.70709808462611},
 cv:{url:'/assets/archive-20261118/cv-cover.webp',aspect:.7727620504973222},
 iot:{url:'/assets/archive-20261118/iot-cover.webp',aspect:1.7769607843137254},
 'voice-design':{url:'/assets/archive-20261118/voice-design-cover.webp',aspect:16/9},
 'internship-slides':{url:'/assets/archive-20261118/internship-slides-cover.webp',aspect:16/9},
};
export const ARCHIVE_DIRECTORY=[
 {id:'portfolio',title:'作品集',titleEn:'Portfolio',action:'book:portfolio'},
 {id:'msc-thesis',title:'硕士毕业论文',titleEn:'MSc thesis',action:'book:msc-thesis'},
 {id:'research',title:'研究论文与手稿',titleEn:'Research papers & manuscripts',action:'archive:research'},
 {id:'projects',title:'项目图册与报告',titleEn:'Project folios & reports',action:'archive:projects'},
 {id:'architecture',title:'建筑图纸',titleEn:'Architectural drawings',action:'archive-architecture'},
 {id:'cv',title:'个人简历',titleEn:'Curriculum vitae',action:'book:cv'},
 {id:'academics',title:'学业材料',titleEn:'Academic records',action:'archive:academics'},
 {id:'all',title:'全部资料',titleEn:'All reading',action:'archive:all'},
] as const;
