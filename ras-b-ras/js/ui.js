'use strict';
/* =====================================================================
   Ras b Ras — screens, economy (100-coin stakes), upgrades, skins, controls.
   ===================================================================== */
(()=>{
const $=s=>document.querySelector(s),C=ART.CHARS,byId=id=>C.find(c=>c.id===id);
const isTouch=matchMedia('(pointer: coarse)').matches||('ontouchstart' in window);
const ENTRY=100,TRAIN_WIN=25,DAILY=300,UP_MAX=5;
const fmt=n=>n.toLocaleString('en-US');

/* ---------------- save ---------------- */
const DEF={coins:1000,owned:{chars:['burkan','saqee'],shoes:['default'],hats:['none'],glasses:['none']},sel:'burkan',looks:{},up:{},rating:.12,stats:{p:0,w:0,d:0},daily:'',sound:true,v:2};
let S;
function load(){try{const v=JSON.parse(localStorage.getItem('rbr2')||'null');S=v&&v.v===2?Object.assign(structuredClone(DEF),v):structuredClone(DEF)}catch(e){S=structuredClone(DEF)}}
function save(){try{localStorage.setItem('rbr2',JSON.stringify(S))}catch(e){}}
load();
const lookOf=id=>S.looks[id]||(S.looks[id]={shoe:'default',hat:'none',glasses:'none'});
const upOf=id=>S.up[id]||(S.up[id]=[0,0,0,0]);
const statsOf=id=>byId(id).stats.map((v,i)=>v+upOf(id)[i]);
const upCost=l=>250*(l+1);
function addCoins(n){S.coins=Math.max(0,S.coins+n);save();refreshCoins()}
function refreshCoins(){for(const el of [$('#coinsHome'),$('#coinsChars')])el.textContent=fmt(S.coins)}
function toast(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;$('#app').appendChild(t);setTimeout(()=>t.remove(),1800)}

/* ---------------- screens ---------------- */
const SCR=['home','chars','vs','pause','result','popup'];
let current='home';
function show(name){current=name;for(const s of SCR)$('#'+s).hidden=s!==name;const inMatch=name===null;$('#pauseBtn').hidden=!inMatch;$('#touch').hidden=!(inMatch&&isTouch)}

/* ---------------- canvases that animate on menus ---------------- */
const anim={t:0};
function drawLive(canvas,c,look,dir=1,expr='normal',scale=1){
  const x=canvas.getContext('2d'),w=canvas.width;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,w);
  const t=performance.now()/1000,br=Math.sin(t*2.4)*.012,blink=(t%3.7)<.1;
  x.save();x.translate(w/2,w*.92);x.scale(dir*w/600*1.05*scale,w/600*1.05*scale);x.translate(-270,-480);
  ART.drawChar(x,c,look,{sx:1-br*.6,sy:1+br,hy:Math.sin(t*2.4)*4,expr,look:{x:.7+Math.sin(t*.7)*.3,y:Math.sin(t*.9)*.3},blink});x.restore();
}
GAME.onFrame=()=>{
  if(current==='home'){const c=byId(S.sel);drawLive($('#heroCv'),c,lookOf(S.sel))}
  else if(current==='chars'){drawLive($('#prevCv'),byId(view.char),previewLook())}
  else if(current==='vs'&&vsData){drawLive($('#vsA'),vsData.a.char,vsData.a.look,1,'angry');drawLive($('#vsB'),vsData.b.char,vsData.b.look,-1,'angry')}
  updPowerBtns();
};

/* ---------------- home ---------------- */
function refreshHome(){const c=byId(S.sel);$('#heroName').textContent=c.name;$('#heroPw').innerHTML=`القوة: <b style="color:${GAME.PCOL[c.power]}">${c.powerName}</b>`;
  ART.preload(c,lookOf(S.sel));refreshCoins();
  const st=S.stats;$('#statLine').textContent=st.p?`لعبت ${st.p} ماتش • كسبت ${st.w} • تعادل ${st.d}`:'أول ماتش ليك؟ يلا!'}
function goHome(){GAME.stop();refreshHome();show('home')}
function startAttract(){const a=(Math.random()*C.length)|0;let b=(Math.random()*(C.length-1))|0;if(b>=a)b++;
  GAME.start({attract:true,duration:9999,p:[{char:C[a],look:{},ai:GAME.DIFFS.mid},{char:C[b],look:{},ai:GAME.DIFFS.mid}]})}

/* ---------------- characters & skins ---------------- */
const TABS=[['chars','اللعيبة'],['shoes','جزم'],['hats','طواقي'],['glasses','نضارات']];
const LIST={shoes:ART.SHOES,hats:ART.HATS,glasses:ART.GLASSES},SLOT={shoes:'shoe',hats:'hat',glasses:'glasses'};
const view={tab:'chars',char:S.sel,item:null};
function previewLook(){const l={...lookOf(view.char)};if(view.tab!=='chars'&&view.item)l[SLOT[view.tab]]=view.item;return l}
function openChars(){view.tab='chars';view.char=S.sel;view.item=null;buildTabs();buildStrip();refreshCharPanel();show('chars')}
function buildTabs(){const t=$('#tabs');t.innerHTML='';for(const [id,name] of TABS){const b=document.createElement('button');b.className='tab'+(view.tab===id?' on':'');b.role='tab';b.id='tab-'+id;
  b.setAttribute('aria-selected',view.tab===id);b.textContent=name;b.onclick=()=>{GAME.uiSound();view.tab=id;view.item=id==='chars'?null:lookOf(view.char)[SLOT[id]];buildTabs();buildStrip();refreshCharPanel()};t.appendChild(b)}}
function cardCanvas(c,look,dir=1){const cv=document.createElement('canvas');cv.width=cv.height=200;ART.preload(c,look).then(()=>{const x=cv.getContext('2d');x.clearRect(0,0,200,200);ART.portrait(x,c,look,100,190,.37,dir,'normal')});return cv}
function buildStrip(){
  const s=$('#strip');s.innerHTML='';
  if(view.tab==='chars'){for(const c of C){const own=S.owned.chars.includes(c.id),b=document.createElement('button');b.className='card'+(view.char===c.id?' sel':'')+(own?'':' locked');b.id='card-'+c.id;
      b.appendChild(cardCanvas(c,own?lookOf(c.id):{}));b.insertAdjacentHTML('beforeend',`<span class="nm">${c.name}</span>`+(S.sel===c.id?'<span class="tag eq">مختار</span>':own?'<span class="tag own">ملكك</span>':`<span class="tag price"><span class="coin"></span>${fmt(c.price)}</span>`));
      b.onclick=()=>{GAME.uiSound();view.char=c.id;buildStrip();refreshCharPanel()};s.appendChild(b)}}
  else{const c=byId(view.char),slot=SLOT[view.tab];for(const it of LIST[view.tab]){const own=S.owned[view.tab].includes(it.id),eq=lookOf(view.char)[slot]===it.id;
      const b=document.createElement('button');b.className='card'+(view.item===it.id?' sel':'');b.id='item-'+it.id;b.appendChild(cardCanvas(c,{...lookOf(view.char),[slot]:it.id}));
      b.insertAdjacentHTML('beforeend',`<span class="nm">${it.name}</span>`+(eq?'<span class="tag eq">لابسها</span>':own?'<span class="tag own">ملكك</span>':`<span class="tag price"><span class="coin"></span>${fmt(it.price)}</span>`));
      b.onclick=()=>{GAME.uiSound();view.item=it.id;ART.preload(c,previewLook());buildStrip();refreshCharPanel()};s.appendChild(b)}}
  const sel=s.querySelector('.sel');if(sel)sel.scrollIntoView({block:'nearest',inline:'center'});
}
const STAT_NAMES=['السرعة','النط','الشوطة','القوة الخارقة'];
function refreshCharPanel(){
  const c=byId(view.char),own=S.owned.chars.includes(c.id);ART.preload(c,previewLook());
  $('#prevName').innerHTML=`${c.name} <small style="font-size:.6em;color:${GAME.PCOL[c.power]}">${c.powerName}</small>`;$('#prevDesc').style.setProperty('--pc',GAME.PCOL[c.power]);$('#prevDesc').innerHTML=`<b>${c.powerName}:</b> ${c.desc}`;
  const up=upOf(c.id),total=c.stats.reduce((a,v,i)=>a+v+up[i],0);
  let h=`<h3><span>القوة الكلية</span><span>${total}</span></h3>`;
  c.stats.forEach((v,i)=>{const l=up[i],cost=upCost(l),can=own&&l<UP_MAX&&S.coins>=cost;
    h+=`<div class="srow"><span class="lbl">${STAT_NAMES[i]}</span><span class="bar"><i style="width:${v/15*100}%"></i><i class="up2" style="width:${l/15*100}%"></i></span><span class="val">${v+l}</span>`+
      (own?(l<UP_MAX?`<button class="up" data-i="${i}" ${can?'':'disabled'} aria-label="طوّر ${STAT_NAMES[i]}">+ <span class="coin"></span>${fmt(cost)}</button>`:'<span class="up" style="background:#555;border-color:#333">ماكس</span>'):'<span></span>')+`</div>`});
  if(!own)h+=`<p style="margin:0;color:var(--mute);font-size:13px">اشتري اللاعب عشان تقدر تطوّره</p>`;
  $('#statbox').innerHTML=h;
  $('#statbox').querySelectorAll('button.up').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,l=up[i],cost=upCost(l);if(S.coins<cost||l>=UP_MAX)return;addCoins(-cost);up[i]++;save();GAME.coinSound();toast(`${STAT_NAMES[i]} بقت ${c.stats[i]+up[i]}`);refreshCharPanel()});
  // actions
  const a=$('#chActions');a.innerHTML='';
  const btn=(cls,html,fn,dis)=>{const b=document.createElement('button');b.className='btn '+cls;b.innerHTML=html;b.disabled=!!dis;b.onclick=fn;a.appendChild(b);return b};
  if(view.tab==='chars'){
    if(!own)btn('green',`اشتري <span class="fee"><span class="coin"></span>${fmt(c.price)}</span>`,()=>{if(S.coins<c.price)return toast('العملات مش كفاية');addCoins(-c.price);S.owned.chars.push(c.id);S.sel=c.id;save();GAME.coinSound();toast(`${c.name} بقى بتاعك!`);buildStrip();refreshCharPanel()},S.coins<c.price);
    else if(S.sel!==c.id)btn('green','اختار اللاعب ده',()=>{S.sel=c.id;save();GAME.uiSound();buildStrip();refreshCharPanel()});
    else btn('blue','ده لاعبك دلوقتي',()=>{},true);
  }else{
    const it=LIST[view.tab].find(x=>x.id===view.item);if(!it)return;const owned=S.owned[view.tab].includes(it.id),slot=SLOT[view.tab],eq=lookOf(c.id)[slot]===it.id;
    if(!own){btn('blue','اشتري اللاعب الأول عشان تلبّسه',()=>{},true);return}
    if(!owned)btn('green',`اشتري <span class="fee"><span class="coin"></span>${fmt(it.price)}</span>`,()=>{if(S.coins<it.price)return toast('العملات مش كفاية');addCoins(-it.price);S.owned[view.tab].push(it.id);lookOf(c.id)[slot]=it.id;save();GAME.coinSound();toast('اتلبست!');buildStrip();refreshCharPanel()},S.coins<it.price);
    else if(!eq)btn('green','البس',()=>{lookOf(c.id)[slot]=it.id;save();GAME.uiSound();buildStrip();refreshCharPanel()});
    else btn('blue','لابسها',()=>{},true);
  }
}

/* ---------------- matches ---------------- */
const NAMES=['شيكو الجامد','حمادة توربو','كوكي ستار','زيكا_٧','نونو الصاروخ','تيتو برو','ميدو ١٢','سيسكو','بندق','الواد سوستة','كابتن فلفل','عم توتا'];
let vsData=null,mode=null;
function randomLook(){const p=a=>a[(Math.random()*a.length)|0].id;return{shoe:Math.random()<.5?'default':p(ART.SHOES),hat:Math.random()<.6?'none':p(ART.HATS),glasses:Math.random()<.7?'none':p(ART.GLASSES)}}
function opponent(level){const pool=C.filter(c=>c.id!==S.sel),c=pool[(Math.random()*pool.length)|0];
  const myUp=upOf(S.sel).reduce((a,b)=>a+b,0)/4,lv=Math.round(Math.max(0,Math.min(UP_MAX,myUp+(Math.random()*2-1))));
  return{char:c,look:randomLook(),stats:c.stats.map(v=>v+lv),name:NAMES[(Math.random()*NAMES.length)|0],ai:GAME.diffAt(level)}}
function me(){return{char:byId(S.sel),look:lookOf(S.sel),stats:statsOf(S.sel),name:'انت'}}
function playMatch(){
  if(S.coins<ENTRY)return broke();
  mode='coins';const o=opponent(S.rating);vsData={a:me(),b:o};
  Promise.all([ART.preload(vsData.a.char,vsData.a.look),ART.preload(o.char,o.look)]);
  $('#vsAName').textContent='انت';$('#vsBName').textContent=o.name;
  $('#pot').innerHTML=`<span class="coin"></span> 100 + 100 = الجايزة <b>200</b>`;show('vs');GAME.uiSound();
  addCoins(-ENTRY);S.stats.p++;save();
  setTimeout(()=>{if(current!=='vs')return;startMatch({p:[vsData.a,vsData.b],duration:90,allowDraw:true})},2400);
}
function playTrain(){mode='train';const o=opponent(Math.min(S.rating,.18));o.name='تدريب';startMatch({p:[me(),o],duration:60,allowDraw:false})}
function playPvp(){mode='pvp';const pool=C.filter(c=>c.id!==S.sel),c=pool[(Math.random()*pool.length)|0];
  startMatch({p:[{...me(),name:'اللاعب الأول'},{char:c,look:randomLook(),stats:c.stats,name:'اللاعب التاني'}],duration:90,allowDraw:false})}
function startMatch(cfg){GAME.auInit();GAME.start(cfg).then(()=>{});buildTouch();show(null);refreshHolds();
  try{if(isTouch&&document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{})}catch(_){}}
GAME.onEnd=({score})=>{
  const [a,b]=score,res=a>b?'win':a<b?'lose':'draw';let reward=0,title;
  if(mode==='coins'){reward=res==='win'?200:res==='draw'?100:0;if(res==='win'){S.stats.w++;S.rating=Math.min(1,S.rating+.06)}else if(res==='draw')S.stats.d++;else S.rating=Math.max(0,S.rating-.05)}
  if(mode==='train'&&res==='win')reward=TRAIN_WIN;
  if(mode==='pvp')title=a>b?'اللاعب الأول كسب!':'اللاعب التاني كسب!';else title=res==='win'?'كسبت!':res==='draw'?'تعادل':'خسرت';
  save();$('#resTitle').textContent=title;$('#resTitle').className='result'+(res==='lose'&&mode!=='pvp'?' lose':'');$('#resScore').textContent=a+' - '+b;
  const rw=$('#resReward');rw.hidden=mode==='pvp';rw.innerHTML=`<span class="coin"></span><span id="rwN">+0</span>`;
  $('#btnAgain').innerHTML=mode==='coins'?'ماتش تاني <span class="fee"><span class="coin"></span>100</span>':'العب تاني';
  show('result');
  if(reward>0){let n=0;const step=Math.max(1,Math.ceil(reward/25)),iv=setInterval(()=>{n=Math.min(reward,n+step);$('#rwN').textContent='+'+n;if(n%50===0||n===reward)GAME.coinSound();if(n>=reward){clearInterval(iv);addCoins(reward)}},40)}
  else $('#rwN').textContent=mode==='coins'?(res==='lose'?'راحت الـ100':'+0'):'+0';
};
function broke(){popup(`<h2>العملات مش كفاية</h2><p>محتاج ${ENTRY} عملة عشان تدخل ماتش. العب تدريب ببلاش واكسب ${TRAIN_WIN} عملة كل مرة تكسب${canDaily()?'، أو خد هديتك النهارده':''}.</p>`,
  [['blue','تدريب ببلاش',()=>{hidePopup();playTrain()}],...(canDaily()?[['green',`خد ${DAILY} عملة`,()=>{claimDaily()}]]:[]),['','رجوع',()=>{hidePopup()}]])}
const today=()=>new Date().toISOString().slice(0,10);
const canDaily=()=>S.daily!==today();
function claimDaily(){S.daily=today();save();addCoins(DAILY);GAME.coinSound();hidePopup();toast(`+${DAILY} عملة`)}
function popup(html,btns){const p=$('#popupPanel');p.innerHTML=html+'<div class="row-btns"></div>';const r=p.querySelector('.row-btns');
  for(const [cls,label,fn] of btns){const b=document.createElement('button');b.className='btn '+cls;b.textContent=label;b.onclick=()=>{GAME.uiSound();fn()};r.appendChild(b)}show('popup')}
function hidePopup(){refreshHome();show('home')}

/* ---------------- touch & keyboard ---------------- */
const ICON={
  l:'<svg viewBox="0 0 24 24"><path d="M15.5 3.5 6 12l9.5 8.5z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>',
  r:'<svg viewBox="0 0 24 24"><path d="M8.5 3.5 18 12l-9.5 8.5z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>',
  act:'<svg viewBox="0 0 32 24"><path d="M2 9h7l2 4 7.5 2c2.3.6 3.5 1.8 3.5 3.8V21H2z" fill="#fff"/><path d="M22 6h7m-3-3 3 3-3 3" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  jump:'<svg viewBox="0 0 32 24"><path d="M2 11h7l2 4 7.5 2c2.3.6 3.5 1.8 3.5 3.8V23H2z" fill="#fff"/><path d="M26 12V2m-4 4 4-4 4 4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  power:'<svg viewBox="0 0 32 24"><path d="M2 11h7l2 4 7.5 2c2.3.6 3.5 1.8 3.5 3.8V23H2z" fill="#fff"/><path d="M25 1c1 3 4 4.5 4 8.5a4.5 4.5 0 0 1-9 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-7.5z" fill="#fff"/></svg>'};
const touchEl=$('#touch'),holders=new Map(),keys={};
function buildTouch(){touchEl.innerHTML='';const pvp=mode==='pvp';
  const add=(s,k)=>{const b=document.createElement('button');b.className='ob'+(k==='power'?' pw':'');b.dataset.act=s+':'+k;b.innerHTML=ICON[k];b.setAttribute('aria-label',{l:'شمال',r:'يمين',act:'شوطة أو راسية',jump:'نط',power:'القوة الخارقة'}[k]);touchEl.appendChild(b)};
  for(const k of ['l','r','act','jump','power'])add(0,k);if(pvp)for(const k of ['l','r','act','jump','power'])add(1,k);layoutTouch()}
function layoutTouch(){if(!touchEl.children.length)return;const vw=innerWidth,vh=innerHeight,pvp=mode==='pvp';
  const H=Math.round(Math.max(48,Math.min(vh*.16,82)))*(pvp?.86:1),Wd=Math.round(H*1.28),g=Math.round(H*.16),bot=Math.max(10,vh*.03),side=Math.max(12,vw*.02);
  const put=(a,x,y,w=Wd,h=H)=>{const b=touchEl.querySelector(`[data-act="${a}"]`);if(!b)return;b.style.setProperty('--w',w+'px');b.style.setProperty('--h',h+'px');b.style.left=x+'px';b.style.top=y+'px'};
  const Y=vh-bot-H;
  if(!pvp){put('0:l',side,Y);put('0:r',side+Wd+g,Y);put('0:power',vw-side-Wd,Y);put('0:jump',vw-side-2*Wd-g,Y);put('0:act',vw-side-3*Wd-2*g,Y)}
  else{const w=Math.round(Wd*.82);put('0:l',side,Y,w);put('0:r',side+w+g,Y,w);put('0:act',side+2*(w+g),Y,w);put('0:jump',side+3*(w+g),Y,w);put('0:power',side,Y-H-g,w);
    put('1:r',vw-side-w,Y,w);put('1:l',vw-side-2*w-g,Y,w);put('1:act',vw-side-3*w-2*g,Y,w);put('1:jump',vw-side-4*w-3*g,Y,w);put('1:power',vw-side-w,Y-H-g,w)}}
addEventListener('resize',()=>{layoutTouch();checkOrientation()});
function actAt(x,y){const el=document.elementFromPoint(x,y);const b=el&&el.closest?el.closest('[data-act]'):null;return b?b.dataset.act:null}
function onAct(a){const[s,k]=a.split(':');if(k==='act'||k==='jump'||k==='power')GAME.press(+s,k)}
touchEl.addEventListener('pointerdown',e=>{const a=actAt(e.clientX,e.clientY);if(!a)return;e.preventDefault();GAME.auInit();try{e.target.releasePointerCapture(e.pointerId)}catch(_){}holders.set(e.pointerId,a);onAct(a);refreshHolds()});
addEventListener('pointermove',e=>{if(!holders.has(e.pointerId))return;const a=actAt(e.clientX,e.clientY),p=holders.get(e.pointerId);if(a!==p){holders.set(e.pointerId,a);if(a)onAct(a);refreshHolds()}});
const rel=e=>{if(holders.delete(e.pointerId))refreshHolds()};addEventListener('pointerup',rel);addEventListener('pointercancel',rel);
const KB={one:{0:{l:['ArrowLeft','KeyA'],r:['ArrowRight','KeyD'],jump:['ArrowUp','KeyW'],act:['Space','KeyS','ArrowDown','KeyK'],power:['ShiftLeft','ShiftRight','KeyE','KeyQ','KeyL']}},
  two:{0:{l:['KeyA'],r:['KeyD'],jump:['KeyW'],act:['KeyS','Space'],power:['KeyQ','KeyE']},1:{l:['ArrowLeft'],r:['ArrowRight'],jump:['ArrowUp'],act:['ArrowDown'],power:['Enter','ShiftRight','Slash','Period']}}};
const km=()=>mode==='pvp'?KB.two:KB.one;
addEventListener('keydown',e=>{if(current!==null)return;if(e.code==='Escape'||e.code==='KeyP'){openPause();return}const m=km();let used=false;
  for(const s in m){for(const k of ['jump','act','power'])if(m[s][k].includes(e.code)){used=true;if(!e.repeat)GAME.press(+s,k)}if(m[s].l.includes(e.code)||m[s].r.includes(e.code))used=true}
  keys[e.code]=true;if(used)e.preventDefault();refreshHolds()});
addEventListener('keyup',e=>{keys[e.code]=false;refreshHolds()});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;holders.clear();refreshHolds()});
function refreshHolds(){const held=new Set(holders.values()),m=km();const P=GAME.players;
  for(const p of P){if(!p||p.ai)continue;const k=m[p.side]||{l:[],r:[]};GAME.hold(p.side,held.has(p.side+':l')||k.l.some(c=>keys[c]),held.has(p.side+':r')||k.r.some(c=>keys[c]))}
  touchEl.querySelectorAll('.ob').forEach(b=>b.classList.toggle('on',held.has(b.dataset.act)))}
function updPowerBtns(){if(touchEl.hidden)return;for(const b of touchEl.querySelectorAll('.ob.pw')){const p=GAME.players[+b.dataset.act[0]];if(!p)continue;const m=p.charged?1:Math.round(p.meter*40)/40;
  b.style.setProperty('--m',m);b.style.setProperty('--pc',GAME.PCOL[p.c.power]);b.classList.toggle('ready',p.meter>=1&&!p.charged);b.classList.toggle('dead',p.meter<1&&!p.charged)}}

/* ---------------- pause ---------------- */
function openPause(){if(!GAME.match||GAME.match.attract)return;GAME.pause(true);holders.clear();for(const k in keys)keys[k]=false;refreshHolds();
  $('#quitNote').textContent=mode==='coins'?'لو خرجت هتخسر الـ100 عملة بتاعة الماتش.':'';show('pause')}
$('#pauseBtn').onclick=()=>{GAME.uiSound();openPause()};
$('#btnResume').onclick=()=>{GAME.uiSound();GAME.pause(false);show(null)};
$('#btnQuit').onclick=()=>{GAME.uiSound();if(mode==='coins')S.rating=Math.max(0,S.rating-.05),save();goHome()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&current===null)openPause()});

/* ---------------- wiring ---------------- */
$('#btnPlay').onclick=()=>{GAME.auInit();playMatch()};
$('#btnTrain').onclick=()=>{GAME.uiSound();playTrain()};
$('#btnPvp').onclick=()=>{GAME.uiSound();playPvp()};
$('#btnChars').onclick=()=>{GAME.uiSound();openChars()};
$('#btnCharsBack').onclick=()=>{GAME.uiSound();refreshHome();show('home')};
$('#btnAgain').onclick=()=>{GAME.uiSound();if(mode==='coins')playMatch();else if(mode==='train')playTrain();else playPvp()};
$('#btnHome').onclick=()=>{GAME.uiSound();goHome()};
const SND_ON='<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  SND_OFF='<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff"/><path d="m16 9 6 6m0-6-6 6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
function setSnd(on){S.sound=on;save();GAME.setSound(on);$('#soundBtn').innerHTML=on?SND_ON:SND_OFF}
$('#soundBtn').onclick=()=>{GAME.auInit();setSnd(!S.sound);GAME.uiSound()};
let portraitOk=false;function checkOrientation(){$('#rotate').hidden=!(innerHeight>innerWidth*1.05)||portraitOk}
$('#btnPortrait').onclick=()=>{portraitOk=true;checkOrientation()};
document.addEventListener('pointerdown',()=>GAME.auInit(),{once:true});

/* ---------------- boot ---------------- */
GAME.init($('#cv'));setSnd(S.sound);refreshHome();show('home');checkOrientation();
for(const c of C)ART.preload(c,lookOf(c.id));
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>{const m=GAME.match;dispatchEvent(new Event('resize'))});
if(canDaily())setTimeout(()=>{if(current==='home')popup(`<h2>هدية النهارده</h2><p>خد ${DAILY} عملة ببلاش. ارجع كل يوم وخد هدية جديدة.</p>`,[['green',`خد ${DAILY} عملة`,()=>claimDaily()]])},700);
window.__UI={S,save,load:()=>{load()},show,playMatch,playTrain,playPvp,openChars,get mode(){return mode}};
})();
