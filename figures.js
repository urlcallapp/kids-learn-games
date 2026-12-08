// איורי SVG לשאלות שברים וגאומטריה (מבחן המחצית וההכנה אליו). כל האיורים מצוירים בקוד, בלי תמונות חיצוניות.
const INK='#251f21',FILL='#a5c8e8',W=2.5;
const wrap=(w,h,body,label)=>`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}" style="max-width:100%;height:auto" dir="ltr">${body}</svg>`;
const f=(n,d)=>({n,d});
// שבר מוערם: מונה מעל מכנה
export const frac=(x,y,n,d,size=26)=>`<text x="${x}" y="${y-6}" text-anchor="middle" font-size="${size}" fill="${INK}" font-family="inherit">${n}</text><path d="M${x-size*.45} ${y} H${x+size*.45}" stroke="${INK}" stroke-width="2.5"/><text x="${x}" y="${y+size*.9}" text-anchor="middle" font-size="${size}" fill="${INK}" font-family="inherit">${d}</text>`;
// עיגול מחולק ל־parts חלקים שווים, shaded הראשונים צבועים
export function circle(parts,shaded){
 const r=70,cx=80,cy=80,pt=i=>{const a=-Math.PI/2+i*2*Math.PI/parts;return [cx+r*Math.cos(a),cy+r*Math.sin(a)];};
 let b='';
 for(let i=0;i<parts;i++){const [x1,y1]=pt(i),[x2,y2]=pt(i+1);b+=`<path d="M${cx} ${cy} L${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${i<shaded?FILL:'#fff'}" stroke="${INK}" stroke-width="${W}" stroke-linejoin="round"/>`;}
 return wrap(160,160,b,`עיגול שמחולק ל־${parts} חלקים שווים, ${shaded} מהם צבועים`);
}
// פס אחד מחולק ל־parts, shaded הראשונים צבועים
export function bar(parts,shaded){
 const cw=Math.min(52,300/parts),w=cw*parts;let b='';
 for(let i=0;i<parts;i++)b+=`<rect x="${2+i*cw}" y="2" width="${cw}" height="52" fill="${i<shaded?FILL:'#fff'}" stroke="${INK}" stroke-width="${W}"/>`;
 return wrap(w+4,56,b,`פס שמחולק ל־${parts} חלקים שווים, ${shaded} מהם צבועים`);
}
// מלבן שמחולק לרשת של rows x cols משבצות ריקות (או צבועות לפי shaded)
export function grid(rows,cols,shaded=0){
 const s=46;let b='';
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)b+=`<rect x="${2+c*s}" y="${2+r*s}" width="${s}" height="${s}" fill="${r*cols+c<shaded?FILL:'#fff'}" stroke="${INK}" stroke-width="${W}"/>`;
 return wrap(cols*s+4,rows*s+4,b,`מלבן שמחולק ל־${rows*cols} משבצות שוות`);
}
// שני שברים עם עיגול ביניהם להשוואה
export function compare(a,b){
 const body=frac(30,52,a[0],a[1],34)+`<circle cx="120" cy="40" r="20" fill="#fff" stroke="${INK}" stroke-width="${W}"/>`+frac(210,52,b[0],b[1],34);
 return wrap(240,92,body,`${a[0]} חלקי ${a[1]} ו־${b[0]} חלקי ${b[1]}`);
}
// משוואה של השלמה לשלם: shown שבר, חסר, ובסוף 1
export function complete(n,d,missingFirst=false){
 const fr=frac(30,40,n,d,30),blank=`<path d="M70 52 H140" stroke="${INK}" stroke-width="2.5"/>`;
 const t=(x,s)=>`<text x="${x}" y="50" font-size="34" fill="${INK}" text-anchor="middle" font-family="inherit">${s}</text>`;
 const body=missingFirst
  ?`<path d="M6 52 H76" stroke="${INK}" stroke-width="2.5"/>${t(100,'+')}${frac(135,40,n,d,30)}${t(180,'=')}${t(215,'1')}`
  :fr+t(70,'+')+`<path d="M95 52 H165" stroke="${INK}" stroke-width="2.5"/>`+t(195,'=')+t(230,'1');
 return wrap(250,80,body,missingFirst?`___ + ${n}/${d} = 1`:`${n}/${d} + ___ = 1`);
}
const lab=(x,y,t)=>`<text x="${x}" y="${y}" font-size="20" font-weight="700" fill="${INK}" text-anchor="middle" font-family="inherit">${t}</text>`;
// ריבוע עם אלכסונים ואותיות הקודקודים בסדר A B C D: שמאל־עליון, ימין־עליון, ימין־תחתון, שמאל־תחתון
export function squareDiagonals([a,b,c,d]){
 const body=`<rect x="40" y="30" width="120" height="120" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M40 30 L160 150 M160 30 L40 150" stroke="${INK}" stroke-width="2.5"/><text x="107" y="96" font-size="18" fill="${INK}" font-family="inherit">O</text>`+lab(24,26,a)+lab(176,26,b)+lab(176,172,c)+lab(24,172,d);
 return wrap(200,190,body,`ריבוע ${a}${b}${c}${d} עם האלכסונים שלו, הנקודה O במפגש`);
}
// צורות ממוספרות. shapes: מערך של {t:'rect'|'square'|'diamond'|'para'|'trap'|'kite'|'tall', ...}
const P=(pts)=>`<polygon points="${pts}" fill="#f3f3f3" stroke="${INK}" stroke-width="${W}" stroke-linejoin="round"/>`;
const shapeSvg={
 rect:(x)=>P(`${x},30 ${x+90},30 ${x+90},75 ${x},75`),
 wide:(x)=>P(`${x},30 ${x+110},30 ${x+110},70 ${x},70`),
 square:(x)=>P(`${x+10},25 ${x+65},25 ${x+65},80 ${x+10},80`),
 diamondSq:(x)=>P(`${x+38},8 ${x+83},53 ${x+38},98 ${x-7},53`),
 rhombus:(x)=>P(`${x+35},5 ${x+65},50 ${x+35},95 ${x+5},50`),
 para:(x)=>P(`${x+25},30 ${x+110},30 ${x+85},75 ${x},75`),
 trap:(x)=>P(`${x+25},30 ${x+75},30 ${x+100},75 ${x},75`),
 kite:(x)=>P(`${x+35},8 ${x+70},38 ${x+35},95 ${x},38`),
 tall:(x)=>P(`${x+10},5 ${x+45},5 ${x+45},95 ${x+10},95`)
};
export function shapes(list){
 let x=10,b='';
 list.forEach((k,i)=>{b+=shapeSvg[k](x);const w=({rect:100,wide:120,square:80,diamondSq:90,rhombus:75,para:120,trap:110,kite:80,tall:60})[k];b+=lab(x+w/2-(k==='rect'?5:k==='diamondSq'?7:k==='para'?0:0),122,String(i+1));x+=w+14;});
 return wrap(x,130,b,`צורות ממוספרות מ־1 עד ${list.length}`);
}
// זוגות ישרים: kind 'par' מקבילים, 'perp' מאונכים, 'none' לא מקבילים ולא מאונכים (נחתכים בזווית), 'cross' נחתכים
export function linePair(kind){
 const L=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
 let b='';
 if(kind==='par')b=L(20,90,110,25)+L(45,115,135,50);
 else if(kind==='perp')b=L(80,15,80,120)+L(20,70,140,70)+`<path d="M80 60 H90 V70" fill="none" stroke="${INK}" stroke-width="2"/>`;
 else if(kind==='none')b=L(15,40,145,28)+L(15,115,145,80);
 else b=L(30,110,130,20)+L(30,20,130,110);
 return wrap(160,130,b,({par:'שני ישרים',perp:'שני ישרים',none:'שני ישרים',cross:'שני ישרים'})[kind]);
}
