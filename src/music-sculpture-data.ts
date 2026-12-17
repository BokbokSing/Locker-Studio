import type{InstrumentId}from'./sound-map-data';
export const MAX_CAPTURED=12;
export type SoundFigure={key:string;source:InstrumentId;kind:number;size?:number;origin:{x:number;y:number;z:number}};
export type CapturedFigure=SoundFigure&{uid:number;createdAt:number;offset:{x:number;y:number}};
// A personal, three-dimensional reading of Kandinsky's circles, diagonals and
// primary-colour counterpoints. The forms remain small, rounded tactile objects.
export const FIGURE_NAMES=['轨道圆球','斜线与三角','交叠圆盘','跳动的线','螺旋与点','三角构成','弧形与音点','点线平衡'];
