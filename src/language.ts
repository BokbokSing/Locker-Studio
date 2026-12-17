import type {Lang} from './data';

// Earlier versions wrote the Chinese default to locker-lang even without a
// visitor choice. A separate key distinguishes a choice from that old default.
const choiceKey='locker-language-choice';
export function initialLanguage():Lang {
 try {return localStorage.getItem(choiceKey)==='zh'?'zh':'en';}
 catch {return 'en';}
}
export function chooseLanguage(lang:Lang){
 try {localStorage.setItem(choiceKey,lang);localStorage.setItem('locker-lang',lang);}
 catch {/* Language switching still works in memory when storage is unavailable. */}
}
