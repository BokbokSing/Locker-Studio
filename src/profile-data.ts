import { CONTACT_EMAIL, SCHOOL_EMAIL } from './contact';
export const PROFILE_PHOTO='/assets/portrait-screen-notes-20261117/portrait.webp';
export const PROFILE_JOURNEY='/assets/profile-final-20261118/journey.webp';
export const PROFILE_EMAILS=([{kind:'personal',address:CONTACT_EMAIL,zh:'个人邮箱',en:'Personal email'},{kind:'school',address:SCHOOL_EMAIL,zh:'学校邮箱',en:'University email'}] as const).filter(item => item.address);
export const PROFILE_TAGS=['Human–Computer Interaction','AI Agents','Digital Health','Wearable Sensing','Extended Reality (XR)'] as const;
export const PROFILE_INTRO={zh:'从建筑学出发，我关注人机交互、AI Agent设计与开发、数字健康、可穿戴感知与扩展现实（XR），也用像素与拼豆做一些让人开心的小东西。',en:'With a background in Architecture and Intelligent System, I explore human–computer interaction, AI agent design and development, digital health, wearable sensing, and extended reality (XR). I also create pixels art works and tools.'};
export const PROFILE_WELCOME={zh:'你好，欢迎来我的这一格。',en:'Hello. Welcome to my little corner.'};
export const PROFILE_ROOM={zh:'这面柜墙收着做过的作品、还在尝试的事情，以及暂时空着的位置。你可以拿起、翻看，也可以把挂件换个地方。',en:'This cabinet holds work I’ve made, things I’m trying, and a little room for what comes next. Pick something up, turn a page, or rearrange a charm.'};
