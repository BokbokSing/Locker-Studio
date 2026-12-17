import {renderToString} from 'react-dom/server';
import {ReadingHome} from './ReadingHome';
import type {Book} from './Panels';
export function renderReading(books:Book[]){return renderToString(<ReadingHome lang="en" books={books}/>);}
