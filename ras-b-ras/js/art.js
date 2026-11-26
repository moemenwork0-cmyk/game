'use strict';
/* =====================================================================
   Ras b Ras — character art. Every layer is vector art drawn in a 512x512
   source space (character faces right, feet at ~(270,480)), rasterised once
   to canvases, then animated in the game. Faces are drawn live so they can
   change expression and follow the ball.
   ===================================================================== */
const ART=(()=>{
const INK='#2a1610';
const HEAD='M250 72 C352 70 420 140 424 236 C428 300 410 352 372 388 C336 420 290 432 246 430 C170 428 104 384 88 300 C72 216 120 76 250 72 Z';
const SK={
  fair:['#ffd9b8','#f0b48a','#d98d62','#b86f48'], pale:['#fff1e8','#f6d5c2','#e2b29a','#c48d75'],
  ghost:['#f3f2ff','#d8d5ee','#b6b1d6','#8f89bb'], tan:['#f5c695','#dda06a','#bb7c46','#93592c'],
  brown:['#dba46e','#b97a44','#93592c','#6a3c19'], dark:['#b37c54','#8a573a','#6b3f26','#4a2816'],
  olive:['#f8d4ae','#e6b086','#cb8e63','#a86c45'], ruddy:['#f3c9a2','#dfa47b','#c08358','#9a6440'],
};
const CHARS=[
 {id:'burkan',name:'بركان',power:'fire',powerName:'كورة نار',desc:'شوطة نار مستقيمة بتطيّح أي حد في سكتها.',skin:SK.fair,hair:['#ff6a3d','#d8301f','#8a150d'],style:'spiky',acc:'band',
  brow:'#7a140c',eye:['#c0843f','#6b3a17','#3b1f0c'],nose:'normal',shoe:['#ff4a3a','#b3150c','#ffffff'],stats:[6,5,8,6],price:0,team:'#e63946'},
 {id:'saqee',name:'صقيع',power:'ice',powerName:'تجميد',desc:'يجمّد الخصم مكانه ٣ ثواني كاملين.',skin:SK.pale,hair:['#ffffff','#d7f1ff','#8fc6e6'],style:'swoop',
  brow:'#8fb2c6',eye:['#a9e8ff','#2f86c4','#14405f'],nose:'small',shoe:['#5cc8ff','#1d6fb0','#ffffff'],stats:[6,6,6,7],price:0,team:'#36b6e8'},
 {id:'sharara',name:'شرارة',power:'bolt',powerName:'برق',desc:'كورة بتتلوى زي البرق وبتكهرب اللي يقف قدامها.',skin:SK.dark,hair:['#ffd23f','#3a2a12','#0e0a06'],style:'mohawk',
  brow:'#1a120c',eye:['#9a6a35','#4a2a10','#24130a'],nose:'normal',earring:true,shoe:['#ffd23f','#d99a00','#141414'],stats:[8,6,6,5],price:1500,team:'#ffcf2e'},
 {id:'risha',name:'ريشة',power:'tornado',powerName:'إعصار',desc:'الكورة بتلف في دواير إعصار ومحدش يعرف يمسكها.',skin:SK.olive,hair:['#5b3a2a','#2e1a12','#140a06'],style:'ponytail',
  brow:'#2a1a12',eye:['#9be08a','#3f8a3a','#1d4a1a'],nose:'small',lashes:true,freckles:true,shoe:['#ff7ab6','#c2356f','#ffffff'],stats:[9,7,5,5],price:2000,team:'#ff7ab6'},
 {id:'nayzak',name:'نيزك',power:'meteor',powerName:'نيزك',desc:'الكورة تطلع للسما وتنزل نار على الجون وتهز الأرض.',skin:SK.brown,hair:['#4a3020','#2b1a10','#140b05'],style:'afro',beard:true,
  brow:'#1e120a',eye:['#a0703a','#5a3412','#2a170a'],nose:'wide',shoe:['#ff7a50','#c2431c','#ffffff'],stats:[5,7,7,6],price:2500,team:'#1f9d8a'},
 {id:'shabah',name:'شبح',power:'ghost',powerName:'كورة شبح',desc:'الكورة بتعدّي من جوه الخصم كأنه مش موجود.',skin:SK.ghost,hair:['#9b5de5','#6a2fb0','#3a1466'],style:'hood',
  brow:'#3a1f55',eye:['#f0c4ff','#9b4ae0','#3d1466'],nose:'small',eyeShade:'#8a5fc0',shoe:['#b98bff','#6a2fb0','#ffffff'],stats:[7,7,5,6],price:3000,team:'#7b2cbf'},
 {id:'usta',name:'الأسطى',power:'quake',powerName:'زلزال',desc:'يخبط الأرض فالخصم يطير ويدوخ والكورة تتنطط.',skin:SK.tan,hair:['#d0d0d0','#9a9a9a','#5e5e5e'],style:'bald',
  brow:'#5a5a5a',browW:1.35,eye:['#8a5a2b','#4a2a10','#24130a'],nose:'big',mustache:'#2e2a28',shoe:['#2b2b2b','#0e0e0e','#ffd23f'],stats:[4,4,8,8],price:3500,team:'#c0392b'},
 {id:'toob',name:'طوبة',power:'wall',powerName:'سور',desc:'يبني سور طوب قدام جونه يصد أي حاجة ٥ ثواني.',skin:SK.ruddy,hair:['#5a4030','#3a2a1e','#1e140c'],style:'buzz',scar:true,stubble:true,
  brow:'#3a2a1e',browW:1.25,eye:['#9fb6c8','#4a6a84','#22384a'],nose:'normal',shoe:['#3a7d44','#1f4a26','#ffffff'],stats:[4,5,7,8],price:4000,team:'#3a7d44'},
];
const SHOES=[
 {id:'default',name:'الأصلية',price:0},
 {id:'classic',name:'كلاسيك',price:400,c:['#1b1b1f','#000000','#ffffff'],pat:'stripes'},
 {id:'neon',name:'نيون',price:700,c:['#c6ff2e','#7fb800','#111111'],pat:'stripes'},
 {id:'flame',name:'نار',price:1000,c:['#1d1d22','#000000','#ff7a1a'],pat:'flame'},
 {id:'bolt',name:'صاعقة',price:1000,c:['#1d3a8a','#0f1f52','#ffe14d'],pat:'bolt'},
 {id:'stars',name:'نجوم',price:1200,c:['#6a2fb0','#3a1466','#ffffff'],pat:'stars'},
 {id:'gold',name:'دهب',price:2500,c:['#ffe27a','#c99400','#ffffff'],pat:'gold'},
];
const HATS=[
 {id:'none',name:'من غير',price:0},{id:'cap',name:'كاب',price:500},{id:'beanie',name:'آيس كاب',price:600},
 {id:'fez',name:'طربوش',price:900},{id:'viking',name:'خوذة فايكنج',price:1400},{id:'crown',name:'تاج',price:3000},
];
const GLASSES=[
 {id:'none',name:'من غير',price:0},{id:'shades',name:'نضارة شمس',price:500},{id:'nerd',name:'نضارة نظر',price:400},
 {id:'star',name:'نضارة نجوم',price:900},{id:'goggles',name:'نضارة تزلج',price:1100},
];

/* ---------------- SVG builders ---------------- */
const svg=(defs,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs>${defs}</defs>${body}</svg>`;
const st=(w=6)=>`stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
function circlesPath(cx,cy,R,a0,a1,n,r){let s='';for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/(n-1);const x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`}return s}
function rngFrom(seed){return()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646}}
const BACK_MASS='M96 268 C70 190 98 104 178 70 C220 52 290 50 330 70 C300 72 270 84 256 96 C220 110 170 150 150 210 C140 240 132 262 124 286 Z';

function backHair(c,hat){
  switch(c.style){
    case 'spiky':case 'swoop':return `<path d="${BACK_MASS}" fill="url(#hair)" ${st()}/>`;
    case 'hood':return `<path d="M250 26 C384 24 462 120 462 242 C462 330 434 402 384 444 L118 444 C66 402 42 330 42 242 C42 120 118 28 250 26 Z" fill="url(#hair)" ${st(7)}/>
      <path d="M250 50 C360 48 430 130 432 236 C434 300 418 356 380 400" stroke="#c9a0ff" stroke-width="8" fill="none" opacity=".45" stroke-linecap="round"/>`;
    case 'afro':{const C=circlesPath(240,214,142,Math.PI*.62,Math.PI*2.12,15,58);return `<g fill="${INK}" stroke="${INK}" stroke-width="14">${C}</g><g fill="url(#hair)">${C}</g><circle cx="240" cy="214" r="150" fill="url(#hair)"/>`}
    case 'ponytail':return `<path d="M162 112 C110 96 54 124 32 182 C18 222 26 272 48 306 C56 262 76 236 104 224 C86 262 92 304 118 336 C118 286 130 246 160 206 Z" fill="url(#hair)" ${st()}/>
      <path d="M58 200 C70 170 96 150 130 140 M44 250 C56 220 80 200 110 190" stroke="#8a5a40" stroke-width="5" fill="none" opacity=".7"/>
      <ellipse cx="156" cy="118" rx="22" ry="28" fill="#ff8a3d" ${st(5)}/>`;
    case 'bald':return `<path d="M102 304 C88 256 94 214 112 188 C118 232 130 266 152 304 Z" fill="url(#hair)" ${st(5)}/>`;
    default:return '';
  }
}
function topHair(c,hat){
  const hl=(d,w=6)=>`<path d="${d}" stroke="${c.hair[0]}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".75"/>`;
  switch(c.style){
    case 'spiky':
      if(hat)return `<path d="M120 206 C112 150 150 104 214 90 C280 80 360 92 412 150 C380 132 340 128 300 132 C250 136 190 150 146 200 C138 214 128 222 120 206 Z" fill="url(#hair)" ${st()}/>`;
      return `<path d="M120 206 C110 140 150 86 214 66 L236 22 L254 62 L292 18 L304 64 L352 34 L346 82 C384 84 412 116 420 164 C398 136 362 124 330 128 C340 112 336 100 324 96 C300 118 262 126 226 128 C190 132 160 160 146 200 C140 214 132 226 120 206 Z" fill="url(#hair)" ${st()}/>`
        +hl('M236 40 C244 58 246 72 244 86')+hl('M290 36 C292 56 290 70 284 84')+hl('M342 52 C336 68 330 80 320 90')+hl('M180 96 C200 86 220 82 240 84');
    case 'swoop':
      return `<path d="M116 222 C100 146 150 84 226 66 C304 50 382 72 414 124 C428 146 432 170 426 194 C408 164 378 146 338 142 C300 138 262 146 236 162 C208 180 170 190 146 218 C134 234 122 238 116 222 Z" fill="url(#hair)" ${st()}/>`
        +(hat?'':`<path d="M318 140 C356 108 422 110 452 160 C426 150 400 152 378 162 C394 140 360 132 318 140 Z" fill="url(#hair)" ${st()}/>`)
        +hl('M160 150 C200 110 260 92 320 96')+hl('M200 170 C240 140 290 128 340 130',5);
    case 'mohawk':{
      let s=`<path d="M100 262 C84 188 112 104 192 74 C244 56 304 60 346 80 C306 84 270 96 246 110 C206 126 166 166 146 224 L128 284 Z" fill="${INK}" opacity=".22"/>
        <path d="M170 196 l22 -16 l-4 22 l24 -18" stroke="${c.skin[0]}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`;
      if(!hat)s+=`<path d="M146 126 L132 70 L184 94 L188 32 L232 80 L254 14 L282 76 L320 26 L324 88 L372 62 L356 112 C300 92 210 92 146 126 Z" fill="url(#mohawk)" ${st()}/>`+hl('M196 50 L204 84',5)+hl('M256 34 L262 74',5);
      return s}
    case 'hood':
      return `<path d="M150 154 C190 118 246 112 290 120 C262 138 232 160 222 192 C206 170 180 160 150 176 Z" fill="#2a1640" ${st(4)}/>
        <path d="M92 262 C80 156 150 70 252 66 C352 62 422 130 432 218 C412 156 350 108 254 108 C170 108 116 164 108 262 Z" fill="url(#hood2)" ${st()}/>`;
    case 'afro':{if(hat)return '';const C=circlesPath(250,132,62,Math.PI*1.05,Math.PI*1.95,6,40);
      return `<g fill="${INK}" stroke="${INK}" stroke-width="12">${C}</g><g fill="url(#hair)">${C}<circle cx="140" cy="160" r="40"/></g>`;}
    case 'ponytail':
      return `<path d="M116 236 C98 152 150 80 232 68 C322 56 402 102 422 172 C402 152 372 144 342 148 C362 178 362 202 352 216 C332 182 292 162 252 160 C212 158 172 182 152 222 C142 240 124 252 116 236 Z" fill="url(#hair)" ${st()}/>`
        +hl('M170 110 C220 84 290 80 350 100')+hl('M300 150 C320 166 334 184 340 204',5);
    case 'bald':
      return `<ellipse cx="292" cy="118" rx="62" ry="24" transform="rotate(-14 292 118)" fill="#fff" opacity=".38"/>
        <path d="M268 178 C296 170 330 170 356 178 M274 196 C300 190 326 190 348 196" stroke="${c.skin[3]}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`;
    case 'buzz':{const r=rngFrom(5);let dots='';for(let i=0;i<70;i++){const x=110+r()*300,y=80+r()*140;dots+=`<circle cx="${x|0}" cy="${y|0}" r="3"/>`}
      return `<clipPath id="buzzc"><path d="M104 252 C92 160 150 84 250 76 C350 72 414 130 422 210 C404 170 360 150 300 148 C240 146 190 156 160 190 C140 212 122 240 104 252 Z"/></clipPath>
        <path d="M104 252 C92 160 150 84 250 76 C350 72 414 130 422 210 C404 170 360 150 300 148 C240 146 190 156 160 190 C140 212 122 240 104 252 Z" fill="url(#hair)" ${st()}/>
        <g clip-path="url(#buzzc)" fill="${c.hair[0]}" opacity=".55">${dots}</g>`;}
  }return '';
}
const NOSES={
  normal:'M384 268 C398 284 432 300 424 322 C418 336 398 336 386 328',
  small:'M390 278 C402 290 418 300 414 314 C410 324 396 324 388 318',
  big:'M378 262 C396 276 444 290 440 322 C436 346 404 350 384 334',
  wide:'M380 270 C398 282 436 294 430 320 C426 340 396 342 382 330',
};
function headSVG(c,hat){
  const s=c.skin,h=c.hair;
  const defs=`<radialGradient id="skin" cx="62%" cy="38%" r="70%"><stop offset="0" stop-color="${s[0]}"/><stop offset=".45" stop-color="${s[1]}"/><stop offset=".85" stop-color="${s[2]}"/><stop offset="1" stop-color="${s[3]}"/></radialGradient>
   <linearGradient id="hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${h[0]}"/><stop offset=".5" stop-color="${h[1]}"/><stop offset="1" stop-color="${h[2]}"/></linearGradient>
   <linearGradient id="mohawk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${h[0]}"/><stop offset=".45" stop-color="${h[0]}"/><stop offset=".55" stop-color="${h[1]}"/><stop offset="1" stop-color="${h[2]}"/></linearGradient>
   <linearGradient id="hood2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${h[1]}"/><stop offset="1" stop-color="${h[2]}"/></linearGradient>
   <linearGradient id="band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe36b"/><stop offset="1" stop-color="#f2a900"/></linearGradient>
   <clipPath id="hc"><path d="${HEAD}"/></clipPath>`;
  let b=backHair(c,hat);
  b+=`<ellipse cx="142" cy="268" rx="34" ry="44" fill="${s[1]}" ${st()}/><path d="M150 246 C132 250 130 284 150 292" stroke="${s[3]}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if(c.earring)b+=`<circle cx="138" cy="318" r="9" fill="#ffd23f" ${st(4)}/>`;
  b+=`<path d="${HEAD}" fill="url(#skin)"/><g clip-path="url(#hc)">
    <path d="M60 280 C110 380 220 440 330 420 L330 520 L40 520 Z" fill="${s[3]}" opacity=".3"/>
    <ellipse cx="150" cy="250" rx="70" ry="150" fill="${s[3]}" opacity=".24"/>
    <ellipse cx="300" cy="322" rx="42" ry="24" fill="#ff7a6b" opacity="${c.freckles?.34:.24}"/><ellipse cx="404" cy="310" rx="22" ry="18" fill="#ff7a6b" opacity=".22"/>
    ${c.stubble?`<path d="M150 340 C200 400 280 430 360 404 C380 380 396 360 400 340 C360 380 300 390 250 376 C210 366 180 352 150 340 Z" fill="${c.hair[2]}" opacity=".22"/>`:''}
    <path d="M410 180 C426 236 424 300 396 352" stroke="#fff6ea" stroke-width="10" fill="none" stroke-linecap="round" opacity=".5"/></g>
    <path d="${HEAD}" fill="none" ${st(7)}/><path d="M122 240 C110 262 116 300 140 310" ${st(6)} fill="none"/>`;
  if(c.beard)b+=`<path d="M116 300 C124 362 172 416 242 430 C304 440 364 420 396 378 C400 358 390 340 372 338 C352 372 302 382 270 370 C238 358 200 350 168 330 C148 318 134 302 116 300 Z" fill="url(#hair)" ${st()}/>
    <path d="M180 380 C210 400 250 410 290 408" stroke="${c.hair[0]}" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>`;
  b+=topHair(c,hat);
  if(c.acc==='band')b+=`<path d="M118 196 C190 150 330 132 416 170 L418 204 C330 168 196 182 124 232 Z" fill="url(#band)" ${st()}/>
    <path d="M120 218 C96 214 78 222 66 240 C86 238 98 244 106 256 C108 240 114 228 124 228 Z" fill="url(#band)" ${st(5)}/>
    <path d="M118 222 C100 230 90 248 92 272 C104 258 116 250 128 248 Z" fill="#f2a900" ${st(5)}/>
    <path d="M150 194 C220 160 320 152 400 174" stroke="#fff6c0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`;
  if(c.freckles)for(const [x,y] of [[290,300],[304,310],[318,298],[392,296],[404,306]])b+=`<circle cx="${x}" cy="${y}" r="3.2" fill="${s[3]}" opacity=".75"/>`;
  if(c.scar)b+=`<path d="M310 288 L344 312" stroke="#c46a5a" stroke-width="6" stroke-linecap="round"/><path d="M318 286 l-8 12 M330 294 l-8 12 M342 302 l-8 12" stroke="#c46a5a" stroke-width="3.5" stroke-linecap="round"/>`;
  b+=`<path d="${NOSES[c.nose]}" fill="${s[1]}" ${st()}/><path d="M398 314 C404 320 412 320 416 316" stroke="${s[3]}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if(!c.beard)b+=`<path d="M330 404 C340 410 352 408 358 402" stroke="${s[3]}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`;
  return svg(defs,b);
}
const SHOE_BODY='M170 410 C176 388 214 380 240 392 L262 404 C300 410 352 414 382 432 C398 442 398 466 380 470 L176 472 C158 472 160 430 170 410 Z';
function shoeSVG(c,skinId){
  const sk=SHOES.find(s=>s.id===skinId)||SHOES[0];const col=sk.c||c.shoe,pat=sk.pat||'stripes';
  const defs=`<linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col[0]}"/><stop offset="1" stop-color="${col[1]}"/></linearGradient>
   <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#ffd23f"/><stop offset=".6" stop-color="#c99400"/><stop offset="1" stop-color="#ffe27a"/></linearGradient>
   <clipPath id="sc"><path d="${SHOE_BODY}"/></clipPath>`;
  let p='';const a=col[2];
  if(pat==='stripes')p=`<g stroke="${a}" stroke-width="8" stroke-linecap="round"><path d="M262 420 l18 -18"/><path d="M288 424 l18 -18"/><path d="M314 428 l18 -18"/></g>`;
  if(pat==='flame')p=`<path d="M176 470 C190 440 200 452 210 420 C220 446 232 436 236 410 C250 440 262 430 270 414 C284 446 300 436 306 420 C320 450 340 440 350 432 C364 452 380 450 392 456 L392 472 Z" fill="${a}"/><path d="M190 470 C200 452 210 460 218 440 C226 458 240 452 246 436 C256 458 270 452 278 440 C290 462 306 456 316 448 C330 466 350 462 370 466 Z" fill="#ffd23f"/>`;
  if(pat==='bolt')p=`<path d="M220 396 L290 396 L262 424 L322 424 L232 470 L258 436 L206 436 Z" fill="${a}" ${st(4)}/>`;
  if(pat==='stars')for(const [x,y,r] of [[214,420,12],[270,440,9],[330,438,11],[360,452,7],[240,456,7]]){let d='';for(let i=0;i<10;i++){const t=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;d+=(i?'L':'M')+(x+Math.cos(t)*rr).toFixed(1)+' '+(y+Math.sin(t)*rr).toFixed(1)}p+=`<path d="${d}Z" fill="${a}"/>`}
  if(pat==='gold')p=`<path d="${SHOE_BODY}" fill="url(#gold)"/><path d="M190 404 C240 396 330 420 380 440" stroke="#fff" stroke-width="7" fill="none" opacity=".7" stroke-linecap="round"/>`;
  const body=`<path d="${SHOE_BODY}" fill="url(#sh)" ${st()}/><g clip-path="url(#sc)">${p}<path d="M150 440 L420 440 L420 480 L150 480 Z" fill="#000" opacity=".12"/></g><path d="${SHOE_BODY}" fill="none" ${st()}/>
   <path d="M196 396 C210 392 228 394 238 400" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>
   <path d="M214 404 l14 8 M226 398 l14 8" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>
   <path d="M168 462 L384 462 C392 462 394 476 382 478 L172 480 C160 480 158 464 168 462 Z" fill="#f4f1f0" ${st()}/>
   <g fill="${INK}"><rect x="190" y="478" width="16" height="10" rx="3"/><rect x="250" y="478" width="16" height="10" rx="3"/><rect x="320" y="478" width="16" height="10" rx="3"/></g>`;
  return svg(defs,body);
}
function hatSVG(id,teamColor){
  const defs=`<linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".4" stop-color="#ffd23f"/><stop offset="1" stop-color="#c99400"/></linearGradient>
   <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6edf3"/><stop offset="1" stop-color="#8a98a6"/></linearGradient>
   <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4b55"/><stop offset="1" stop-color="#a3121c"/></linearGradient>
   <linearGradient id="tc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${teamColor}"/><stop offset="1" stop-color="${teamColor}" stop-opacity=".75"/></linearGradient>`;
  let b='';
  if(id==='cap')b=`<path d="M112 204 C100 112 170 52 256 50 C346 48 414 106 420 188 C330 162 200 166 112 204 Z" fill="url(#tc)" ${st()}/>
    <path d="M256 52 C240 100 236 150 240 176 M180 70 C170 110 168 150 172 186" stroke="${INK}" stroke-width="4" fill="none" opacity=".45"/>
    <path d="M404 178 C442 168 490 176 508 198 C482 212 440 214 408 206 Z" fill="${INK}" opacity=".85" ${st(5)}/>
    <circle cx="256" cy="52" r="12" fill="url(#tc)" ${st(4)}/><circle cx="320" cy="128" r="26" fill="#fff" ${st(4)}/><path d="M306 128 l10 10 l18 -20" stroke="${teamColor}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if(id==='beanie')b=`<circle cx="252" cy="40" r="32" fill="#fff" ${st(5)}/><path d="M104 216 C96 120 168 58 256 56 C346 54 418 118 422 202 Z" fill="url(#tc)" ${st()}/>
    <g stroke="${INK}" stroke-width="4" opacity=".3">${[150,190,230,270,310,350,390].map(x=>`<path d="M${x} ${x<250?110:90} L${x} 200"/>`).join('')}</g>
    <path d="M98 208 C190 178 330 174 426 198 L428 240 C330 214 190 218 100 252 Z" fill="#fff" ${st()}/>`;
  if(id==='fez')b=`<path d="M186 120 L208 24 C242 16 290 16 322 24 L340 114 C292 132 230 132 186 120 Z" fill="url(#g3)" ${st()}/>
    <ellipse cx="265" cy="22" rx="57" ry="10" fill="#8a0f18" ${st(5)}/><path d="M262 22 C220 30 190 50 176 100" stroke="${INK}" stroke-width="6" fill="none"/>
    <path d="M166 96 L186 96 L192 134 L160 134 Z" fill="${INK}"/><path d="M208 60 C250 52 300 54 330 62" stroke="#ff9aa0" stroke-width="6" fill="none" opacity=".6" stroke-linecap="round"/>`;
  if(id==='viking')b=`<path d="M134 152 C92 140 58 98 66 34 C92 78 124 98 160 110 Z" fill="#f3ead2" ${st()}/><path d="M374 140 C418 120 450 80 444 22 C424 68 394 90 356 102 Z" fill="#f3ead2" ${st()}/>
    <path d="M118 204 C108 112 178 60 256 58 C336 56 406 110 414 196 C330 174 200 176 118 204 Z" fill="url(#g2)" ${st()}/>
    <path d="M114 196 C200 166 330 164 418 188 L418 216 C330 194 200 196 116 226 Z" fill="#7a5a3a" ${st(5)}/>
    ${[150,200,250,300,350,395].map(x=>`<circle cx="${x}" cy="${x<250?200-((x-150)/10):192}" r="6" fill="#d8dee4" ${st(3)}/>`).join('')}
    <path d="M256 60 L256 176" stroke="${INK}" stroke-width="5"/><path d="M200 90 C230 76 280 74 320 84" stroke="#fff" stroke-width="7" fill="none" opacity=".6" stroke-linecap="round"/>`;
  if(id==='crown')b=`<path d="M150 124 L156 40 L204 88 L252 22 L300 88 L348 40 L354 124 C292 138 212 138 150 124 Z" fill="url(#g1)" ${st()}/>
    <circle cx="156" cy="40" r="10" fill="url(#g1)" ${st(4)}/><circle cx="252" cy="22" r="11" fill="url(#g1)" ${st(4)}/><circle cx="348" cy="40" r="10" fill="url(#g1)" ${st(4)}/>
    <ellipse cx="252" cy="104" rx="16" ry="18" fill="#e63946" ${st(4)}/><circle cx="196" cy="112" r="10" fill="#36b6e8" ${st(4)}/><circle cx="308" cy="112" r="10" fill="#3ad06a" ${st(4)}/>`;
  return svg(defs,b);
}

/* ---------------- raster cache ---------------- */
const RES=512,cache=new Map(),pending=new Map(),HEAD_LIFT=34;
function layer(key,make){
  if(cache.has(key))return cache.get(key);
  if(!pending.has(key)){
    const img=new Image();const p=new Promise(res=>{img.onload=()=>{const cv=document.createElement('canvas');cv.width=cv.height=RES;cv.getContext('2d').drawImage(img,0,0,RES,RES);cache.set(key,cv);res(cv)};img.onerror=()=>res(null)});
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(make());pending.set(key,p);
  }return null;
}
function ensure(keys){return Promise.all(keys.map(([k,f])=>{layer(k,f);return pending.get(k)}))}
const headKey=(c,hat)=>['head:'+c.id+':'+(hat?1:0),()=>headSVG(c,hat)];
const shoeKey=(c,sk)=>['shoe:'+c.id+':'+sk,()=>shoeSVG(c,sk)];
const hatKey=(h,c)=>['hat:'+h+':'+c.id,()=>hatSVG(h,c.team)];
function preload(c,look){const L=[headKey(c,false),headKey(c,true),shoeKey(c,look.shoe||'default')];if(look.hat&&look.hat!=='none')L.push(hatKey(look.hat,c));return ensure(L)}

/* ---------------- live face ---------------- */
const P=d=>new Path2D(d);
const BROW_L=P('M220 222 C244 206 276 204 300 214 L298 230 C274 222 248 226 226 238 Z'),BROW_R=P('M330 214 C352 204 374 206 392 218 L388 232 C372 224 354 224 336 230 Z');
const MOUTH={
  grin:{fill:P('M296 352 C324 376 362 376 388 350 C378 388 314 392 296 352 Z'),teeth:P('M304 358 C330 372 362 372 382 356 L380 364 C360 376 326 376 306 364 Z')},
  open:{fill:P('M290 342 C322 352 364 350 394 338 C390 410 300 414 290 342 Z'),teeth:P('M298 346 C326 356 362 354 388 344 L386 356 C360 366 326 368 300 358 Z'),tongue:P('M318 392 C330 376 362 374 374 388 C362 404 330 404 318 392 Z')},
  o:{ell:[342,364,15,19]},grit:{rect:[298,344,92,28]},
  frown:{line:P('M300 376 C322 354 362 352 386 372')},wavy:{line:P('M298 366 q11 -12 22 0 t22 0 t22 0 t22 0')},
};
const MUST=P('M292 336 C306 318 336 316 346 330 C356 316 388 318 402 336 C394 350 372 352 346 342 C320 352 298 350 292 336 Z');
const EXPR={
  normal:{brow:0,dy:0,eyes:'open',mouth:'grin'},happy:{brow:-.08,dy:-8,eyes:'smile',mouth:'open'},
  angry:{brow:.32,dy:6,eyes:'open',mouth:'grit',squint:.25},shock:{brow:-.18,dy:-14,eyes:'wide',mouth:'o'},
  sad:{brow:-.3,dy:-2,eyes:'half',mouth:'frown'},dizzy:{brow:-.2,dy:0,eyes:'x',mouth:'wavy'},
  effort:{brow:.25,dy:4,eyes:'shut',mouth:'grit'},frozen:{brow:-.1,dy:-6,eyes:'wide',mouth:'grit'},
};
function brow(ctx,c,path,cx,cy,rot,dy){ctx.save();ctx.translate(cx,cy+dy);ctx.rotate(rot);const w=c.browW||1;ctx.scale(1,w);ctx.translate(-cx,-cy);ctx.fillStyle=c.brow;ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.lineJoin='round';ctx.fill(path);ctx.stroke(path);ctx.restore()}
function eye(ctx,c,cx,cy,rx,ry,look,e,blink){
  const TAU=Math.PI*2;ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.lineCap='round';
  if(c.eyeShade){ctx.fillStyle=c.eyeShade;ctx.globalAlpha=.45;ctx.beginPath();ctx.ellipse(cx,cy+6,rx*1.28,ry*1.22,0,0,TAU);ctx.fill();ctx.globalAlpha=1}
  if(e.eyes==='smile'){ctx.lineWidth=9;ctx.beginPath();ctx.ellipse(cx,cy+10,rx*.9,ry*.6,0,Math.PI*1.08,Math.PI*1.92);ctx.stroke();return}
  if(e.eyes==='shut'||blink){ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(cx-rx*.9,cy+4);ctx.quadraticCurveTo(cx,cy+(e.eyes==='shut'?-8:10),cx+rx*.9,cy+4);ctx.stroke();return}
  if(e.eyes==='x'){ctx.lineWidth=8;const k=rx*.6;ctx.beginPath();ctx.moveTo(cx-k,cy-k);ctx.lineTo(cx+k,cy+k);ctx.moveTo(cx+k,cy-k);ctx.lineTo(cx-k,cy+k);ctx.stroke();return}
  const sc=e.eyes==='wide'?1.14:1;rx*=sc;ry*=sc;
  const g=ctx.createLinearGradient(0,cy-ry,0,cy+ry);g.addColorStop(0,'#e6e0e3');g.addColorStop(.35,'#fff');ctx.fillStyle=g;
  ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,TAU);ctx.fill();ctx.save();ctx.clip();
  const ir=rx*(e.eyes==='wide'?.45:.56),ix=cx+look.x*rx*.42,iy=cy+look.y*ry*.32;
  const ig=ctx.createRadialGradient(ix-ir*.2,iy-ir*.3,1,ix,iy,ir);ig.addColorStop(0,c.eye[0]);ig.addColorStop(.7,c.eye[1]);ig.addColorStop(1,c.eye[2]);
  ctx.fillStyle=ig;ctx.beginPath();ctx.arc(ix,iy,ir,0,TAU);ctx.fill();ctx.fillStyle='#120804';ctx.beginPath();ctx.arc(ix,iy,ir*.48,0,TAU);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ix+ir*.4,iy-ir*.4,ir*.28,0,TAU);ctx.fill();
  const lid=e.eyes==='half'?.5:(e.squint||0);
  if(lid>0){ctx.fillStyle=c.skin[1];ctx.fillRect(cx-rx-2,cy-ry-2,rx*2+4,ry*2*lid+2)}
  ctx.restore();ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,TAU);ctx.stroke();
  const ly=cy-ry+ry*2*lid;ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(cx-rx*1.05,lid?ly:cy-ry*.15);ctx.quadraticCurveTo(cx,lid?ly-6:cy-ry*1.25,cx+rx*1.02,lid?ly:cy-ry*.25);ctx.stroke();
  if(c.lashes&&!lid){ctx.lineWidth=5;ctx.beginPath();const ex=cx+rx*1.02,ey=cy-ry*.25;ctx.moveTo(ex,ey);ctx.lineTo(ex+12,ey-10);ctx.moveTo(ex-6,ey-10);ctx.lineTo(ex+2,ey-22);ctx.stroke()}
}
function glasses(ctx,id){
  const TAU=Math.PI*2;ctx.strokeStyle=INK;ctx.lineJoin='round';ctx.lineCap='round';
  if(id==='shades'){ctx.fillStyle='#111318';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(150,246);ctx.lineTo(222,250);ctx.stroke();
    for(const [x,y,rx,ry] of [[264,268,46,34],[364,264,34,31]]){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();ctx.stroke()}
    ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(308,262);ctx.quadraticCurveTo(318,254,330,260);ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(244,252);ctx.lineTo(262,244);ctx.moveTo(350,248);ctx.lineTo(364,242);ctx.stroke()}
  else if(id==='nerd'){ctx.lineWidth=9;ctx.strokeStyle='#5a2e12';ctx.fillStyle='rgba(180,220,255,.18)';ctx.beginPath();ctx.moveTo(150,250);ctx.lineTo(222,256);ctx.stroke();
    for(const [x,y,r] of [[264,268,44],[364,264,34]]){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.stroke()}ctx.beginPath();ctx.moveTo(308,262);ctx.lineTo(330,262);ctx.stroke()}
  else if(id==='star'){ctx.lineWidth=6;ctx.fillStyle='rgba(255,90,170,.35)';ctx.strokeStyle='#ff3fa0';
    for(const [x,y,r] of [[264,268,52],[364,264,40]]){ctx.beginPath();for(let i=0;i<10;i++){const t=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.55:r;ctx.lineTo(x+Math.cos(t)*rr,y+Math.sin(t)*rr)}ctx.closePath();ctx.fill();ctx.stroke()}}
  else if(id==='goggles'){ctx.fillStyle='#2b2b33';ctx.beginPath();ctx.moveTo(90,230);ctx.quadraticCurveTo(250,200,420,232);ctx.lineTo(420,256);ctx.quadraticCurveTo(250,226,92,258);ctx.closePath();ctx.fill();
    const g=ctx.createLinearGradient(0,230,0,310);g.addColorStop(0,'#ffe14d');g.addColorStop(.5,'#ff7a1a');g.addColorStop(1,'#c2185b');ctx.fillStyle=g;ctx.lineWidth=7;
    ctx.beginPath();ctx.roundRect(214,228,198,80,34);ctx.fill();ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(238,248);ctx.lineTo(290,240);ctx.stroke()}
}
function face(ctx,c,expr,look,blink,gl){
  const e=EXPR[expr]||EXPR.normal;
  if(!(gl==='shades'||gl==='goggles')||e.brow){brow(ctx,c,BROW_L,260,220,e.brow,e.dy);brow(ctx,c,BROW_R,360,218,-e.brow,e.dy)}
  if(gl!=='shades'&&gl!=='goggles'){eye(ctx,c,262,268,34,36,look,e,blink);eye(ctx,c,362,264,26,33,look,e,blink)}
  const m=MOUTH[e.mouth];ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.lineJoin='round';ctx.lineCap='round';const TAU=Math.PI*2;
  if(m.fill){ctx.fillStyle='#7a1a1a';ctx.fill(m.fill);if(m.tongue){ctx.save();ctx.clip(m.fill);ctx.fillStyle='#e0566a';ctx.fill(m.tongue);ctx.restore()}ctx.fillStyle='#fff';ctx.fill(m.teeth);ctx.stroke(m.fill)}
  else if(m.ell){ctx.fillStyle='#5a1010';ctx.beginPath();ctx.ellipse(m.ell[0],m.ell[1],m.ell[2],m.ell[3],0,0,TAU);ctx.fill();ctx.stroke()}
  else if(m.rect){const[x,y,w,h]=m.rect;ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.fillStyle='#fff';ctx.fill();ctx.stroke();ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y+h/2);ctx.lineTo(x+w,y+h/2);for(let i=1;i<5;i++){ctx.moveTo(x+w*i/5,y);ctx.lineTo(x+w*i/5,y+h)}ctx.stroke()}
  else{ctx.lineWidth=7;ctx.stroke(m.line)}
  if(c.mustache){ctx.fillStyle=c.mustache;ctx.lineWidth=4;ctx.fill(MUST);ctx.stroke(MUST)}
  if(gl&&gl!=='none')glasses(ctx,gl);
}

/* Draw a whole character in source space. pose: {lean,sx,sy,hx,hy,shoeX,shoeY,shoeRot,expr,look,blink} */
function drawChar(ctx,c,look,pose){
  const shoe=layer(...shoeKey(c,look.shoe||'default')),hatOn=look.hat&&look.hat!=='none';
  const head=layer(...headKey(c,hatOn)),hat=hatOn?layer(...hatKey(look.hat,c)):null;
  ctx.save();ctx.translate(pose.shoeX||0,pose.shoeY||0);ctx.translate(262,402);ctx.rotate(pose.shoeRot||0);ctx.translate(-262,-402);
  if(shoe)ctx.drawImage(shoe,0,0,512,512);ctx.restore();
  ctx.save();ctx.translate(256+(pose.hx||0),430-HEAD_LIFT+(pose.hy||0));ctx.rotate(pose.lean||0);ctx.scale(pose.sx||1,pose.sy||1);ctx.translate(-256,-430);
  if(head)ctx.drawImage(head,0,0,512,512);
  face(ctx,c,pose.expr||'normal',pose.look||{x:1,y:0},pose.blink,look.glasses);
  if(hat)ctx.drawImage(hat,0,0,512,512);
  ctx.restore();
}
/* Static portrait for menus: draws into a 2D context at (x,y) feet, scale s, facing dir */
function portrait(ctx,c,look,x,y,s,dir=1,expr='normal'){
  ctx.save();ctx.translate(x,y);ctx.scale(dir*s,s);ctx.translate(-270,-480);drawChar(ctx,c,look,{expr,look:{x:.6,y:.1}});ctx.restore();
}
return{HEAD_LIFT:34,CHARS,SHOES,HATS,GLASSES,INK,preload,ensure,drawChar,portrait,layer,headKey,shoeKey,hatKey};
})();
