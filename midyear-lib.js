import {checkAnswer as base,numberValue} from './questions.js?v=2026-12-08-5';
export {numberValue};
// בדיקת תשובה משותפת למשחקי מבחן המחצית: בחירה (מחרוזת), כמה תשובות מתקבלות, זוג מספרים, מספר
export function checkAnswer(q,value){
 if(q.accept)return q.accept.includes(value);
 if(q.choices&&q.kind!=='multi')return value===q.answer;
 return base(q,value);
}
export const fmt=n=>n.toLocaleString('en-US');
