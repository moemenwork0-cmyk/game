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
const DEF={coins:1000,owned:{chars:['burkan','saqee'],shoes:['default'],hats:['none'],glasses:['none']},sel:'burkan',name:'كابتن',looks:{},up:{},rating:.12,stats:{p:0,w:0,d:0},daily:'',sound:true,v:2};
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
function toast(msg){document.querySelectorAll('.toast').forEach(x=>x.remove());const t=document.createElement('div');t.className='toast';t.textContent=msg;$('#app').appendChild(t);setTimeout(()=>t.remove(),1800)}

/* ---------------- screens ---------------- */
const SCR=['home','chars','vs','pause','result','popup'];
let current='home';
const deckH=()=>Math.round(Math.max(72,Math.min(innerHeight*.22,112)));
function show(name){current=name;for(const s of SCR)$('#'+s).hidden=s!==name;const inMatch=name===null,deckOn=inMatch&&isTouch;$('#pauseBtn').hidden=!inMatch;
  $('#deck').hidden=!deckOn;$('#powers').hidden=!inMatch;const h=deckOn?deckH():0;document.documentElement.style.setProperty('--deck',h+'px');GAME.setDeck(h)}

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
const LEAGUES=[{n:'البرونز',min:0,c:'#d58a4a'},{n:'الفضة',min:5,c:'#cfd8e8'},{n:'الدهب',min:15,c:'#ffcf3a'},{n:'البلاتين',min:30,c:'#7fe6ff'},{n:'الماس',min:60,c:'#c39bff'}];
function league(){const w=S.stats.w;let i=0;while(i<LEAGUES.length-1&&w>=LEAGUES[i+1].min)i++;return{...LEAGUES[i],i,next:LEAGUES[i+1]}}
const shield=c=>`<svg class="badge" viewBox="0 0 32 36"><path d="M16 1 30 6v11c0 9-6 15-14 18C8 32 2 26 2 17V6z" fill="${c}" stroke="#fff" stroke-width="2"/><path d="M16 5 26 9v8c0 6.5-4.3 11-10 13.4C10.3 28 6 23.5 6 17V9z" fill="rgba(0,0,0,.18)"/><path d="m16 10 2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#fff"/></svg>`;
function refreshHome(){const c=byId(S.sel);$('#heroName').textContent=S.name;
  $('#heroPw').innerHTML=`${c.name} • <b style="color:${GAME.PCOL[c.power]}">${c.powerName}</b>`;$('#pName').textContent=S.name;
  const p=S.stats.p;$('#pLvl').textContent=1+Math.floor(p/3);$('#pXp').style.width=((p%3)/3*100+4)+'%';$('#cupsHome').textContent=S.stats.w;
  const L=league(),w=S.stats.w;
  $('#leagueBox').innerHTML=`<span class="tagc">الدوري</span>`+shield(L.c)+`<span class="et"><b>دوري ${L.n}</b>`+(L.next?`<span class="bar"><i style="width:${Math.max(4,(w-L.min)/(L.next.min-L.min)*100)}%"></i></span><span>${w} من ${L.next.min} كاس • اطلع دوري ${L.next.n} وخد 500 عملة</span>`:`<span>${w} كاس • انت في أعلى دوري</span>`)+'</span>';
  refreshCoins();$('#giftDot').hidden=!canDaily();$('#giftBang').hidden=!canDaily()}
function editName(){popup(`<h2>اسمك إيه؟</h2><input class="name-in" id="nameIn" maxlength="14" value="${S.name.replace(/"/g,'')}" aria-label="اسمك">`,[['green','حفظ',()=>{const v=($('#nameIn').value||'').trim().slice(0,14);if(v)S.name=v;save();hidePopup()}],['','رجوع',()=>hidePopup()]]);
  setTimeout(()=>{const i=$('#nameIn');if(i){i.focus();i.select()}},50)}
function goHome(){GAME.stop();refreshHome();show('home')}
function startAttract(){const a=(Math.random()*C.length)|0;let b=(Math.random()*(C.length-1))|0;if(b>=a)b++;
  GAME.start({attract:true,duration:9999,p:[{char:C[a],look:{},ai:GAME.DIFFS.mid},{char:C[b],look:{},ai:GAME.DIFFS.mid}]})}

/* ---------------- characters & skins ---------------- */
const TABS=[['chars','اللعيبة','<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="6" fill="#fff"/><path d="M5 23c.6-4.2 3.6-6.3 7-6.3s6.4 2.1 7 6.3z" fill="#fff"/></svg>'],
  ['shoes','جزم','<svg viewBox="0 0 32 24"><path d="M2 8h7l2 4 7.5 2c2.3.6 3.5 1.8 3.5 3.8V21H2z" fill="#fff"/></svg>'],
  ['hats','طواقي','<svg viewBox="0 0 24 24"><path d="M3 16c0-7 4-11 9-11s9 4 9 11z" fill="#fff"/><path d="M1 16h22v3H1z" fill="#fff"/></svg>'],
  ['glasses','نضارات','<svg viewBox="0 0 24 24"><circle cx="6.5" cy="13" r="4.5" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="17.5" cy="13" r="4.5" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M11 13h2" stroke="#fff" stroke-width="2.4"/></svg>']];
const rarity=p=>p<=0?['عادي','var(--r-common)']:p<=1000?['نادر','var(--r-rare)']:p<=2500?['ملحمي','var(--r-epic)']:['أسطوري','var(--r-legend)'];
const LOCK='<svg class="lock" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3" fill="#ffcf3a" stroke="#3a1d00" stroke-width="1.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#ffcf3a" stroke-width="3"/></svg>';
const LIST={shoes:ART.SHOES,hats:ART.HATS,glasses:ART.GLASSES},SLOT={shoes:'shoe',hats:'hat',glasses:'glasses'};
const view={tab:'chars',char:S.sel,item:null};
function previewLook(){const l={...lookOf(view.char)};if(view.tab!=='chars'&&view.item)l[SLOT[view.tab]]=view.item;return l}
function openChars(){view.tab='chars';view.char=S.sel;view.item=null;buildTabs();buildStrip();refreshCharPanel();show('chars')}
function buildTabs(){const t=$('#tabs');t.innerHTML='';for(const [id,name,ic] of TABS){const b=document.createElement('button');b.className='tab'+(view.tab===id?' on':'');b.role='tab';b.id='tab-'+id;
  b.setAttribute('aria-selected',view.tab===id);b.innerHTML=ic+'<span>'+name+'</span>';b.onclick=()=>{GAME.uiSound();view.tab=id;view.item=id==='chars'?null:lookOf(view.char)[SLOT[id]];buildTabs();buildStrip();refreshCharPanel()};t.appendChild(b)}}
function cardCanvas(c,look,dir=1){const cv=document.createElement('canvas');cv.width=cv.height=200;ART.preload(c,look).then(()=>{const x=cv.getContext('2d');x.clearRect(0,0,200,200);ART.portrait(x,c,look,100,190,.37,dir,'normal')});return cv}
function buildStrip(){
  const s=$('#strip');s.innerHTML='';
  if(view.tab==='chars'){for(const c of C){const own=S.owned.chars.includes(c.id),b=document.createElement('button');b.className='card'+(view.char===c.id?' sel':'')+(own?'':' locked');b.id='card-'+c.id;b.style.setProperty('--rc',rarity(c.price)[1]);
      b.appendChild(cardCanvas(c,own?lookOf(c.id):{}));if(!own)b.insertAdjacentHTML('beforeend',LOCK);b.insertAdjacentHTML('beforeend',`<span class="nm">${c.name}</span>`+(S.sel===c.id?'<span class="tag eq">مختار</span>':own?'<span class="tag own">ملكك</span>':`<span class="tag price"><span class="coinic"></span>${fmt(c.price)}</span>`));
      b.onclick=()=>{GAME.uiSound();view.char=c.id;buildStrip();refreshCharPanel()};s.appendChild(b)}}
  else{const c=byId(view.char),slot=SLOT[view.tab];for(const it of LIST[view.tab]){const own=S.owned[view.tab].includes(it.id),eq=lookOf(view.char)[slot]===it.id;
      const b=document.createElement('button');b.className='card'+(view.item===it.id?' sel':'');b.id='item-'+it.id;b.style.setProperty('--rc',rarity(it.price)[1]);b.appendChild(cardCanvas(c,{...lookOf(view.char),[slot]:it.id}));
      b.insertAdjacentHTML('beforeend',`<span class="nm">${it.name}</span>`+(eq?'<span class="tag eq">لابسها</span>':own?'<span class="tag own">ملكك</span>':`<span class="tag price"><span class="coinic"></span>${fmt(it.price)}</span>`));
      b.onclick=()=>{GAME.uiSound();view.item=it.id;ART.preload(c,previewLook());buildStrip();refreshCharPanel()};s.appendChild(b)}}
  const sel=s.querySelector('.sel');if(sel)sel.scrollIntoView({block:'nearest',inline:'center'});
}
const STAT_NAMES=['السرعة','النط','الشوطة','القوة الخارقة'],STAT_COL=['linear-gradient(#6fd0ff,#1f8fe0)','linear-gradient(#a8ff5a,#2aa318)','linear-gradient(#ffb36b,#f0641a)','linear-gradient(#d2a6ff,#8a3fe4)'];
const STAT_IC=['<svg viewBox="0 0 24 24"><path d="M3 8h9M1 12h8M3 16h7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M11 9h4l1.4 3 4 1c1.4.4 2.1 1.1 2.1 2.3V17H11z" fill="#fff"/></svg>',
 '<svg viewBox="0 0 24 24"><path d="M12 2 4 11h5v10h6V11h5z" fill="#fff"/></svg>',
 '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#fff"/><path d="M12 7l3.8 2.8-1.5 4.4H9.7L8.2 9.8z" fill="#f0641a"/></svg>',
 '<svg viewBox="0 0 24 24"><path d="M14 1 4 14h7l-1.5 9L20 10h-7z" fill="#fff"/></svg>'];
function refreshCharPanel(){
  const c=byId(view.char),own=S.owned.chars.includes(c.id);ART.preload(c,previewLook());
  $('#prevName').textContent=c.name;const rr=rarity(c.price);
  $('#prevMeta').innerHTML=`<span class="rar" style="--rc:${rr[1]}">${rr[0]}</span><span class="chip" style="--pc:${GAME.PCOL[c.power]}"><svg viewBox="0 0 24 24">${PICON[c.power]}</svg>${c.powerName}</span>`;
  const up=upOf(c.id),total=c.stats.reduce((a,v,i)=>a+v+up[i],0);
  let h=`<h3><span>القوة الكلية</span><span class="tot">${total}</span></h3>`;
  c.stats.forEach((v,i)=>{const l=up[i],cost=upCost(l),can=own&&l<UP_MAX&&S.coins>=cost;let segs='';for(let k=0;k<15;k++)segs+=`<i class="${k<v?'b':k<v+l?'u':''}"></i>`;
    h+=`<div class="srow"><span class="sic" style="--sc:${STAT_COL[i]}">${STAT_IC[i]}</span><span class="lbl">${STAT_NAMES[i]}</span><span class="segs">${segs}</span><span class="val">${v+l}</span>`+
      (own?(l<UP_MAX?`<button class="upb" data-i="${i}" ${can?'':'disabled'} aria-label="طوّر ${STAT_NAMES[i]}">+ <span class="coinic"></span>${fmt(cost)}</button>`:'<span class="upb max">ماكس</span>'):'<span></span>')+`</div>`});
  h+=`<p style="margin:0;color:var(--mute);font-size:12px;line-height:1.45;text-align:center">${c.desc}${own?'':' • اشتريه عشان تطوّره'}</p>`;
  $('#statbox').innerHTML=h;
  $('#statbox').querySelectorAll('button.upb').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,l=up[i],cost=upCost(l);if(S.coins<cost||l>=UP_MAX)return;addCoins(-cost);up[i]++;save();GAME.coinSound();toast(`${STAT_NAMES[i]} بقت ${c.stats[i]+up[i]}`);refreshCharPanel()});
  // actions
  const a=$('#chActions');a.innerHTML='';
  const btn=(cls,html,fn,dis)=>{const b=document.createElement('button');b.className='b3d '+cls;b.innerHTML=html;b.disabled=!!dis;b.onclick=fn;a.appendChild(b);return b};
  if(view.tab==='chars'){
    if(!own)btn('green',`اشتري <span class="fee"><span class="coinic"></span>${fmt(c.price)}</span>`,()=>{if(S.coins<c.price)return toast('العملات مش كفاية');addCoins(-c.price);S.owned.chars.push(c.id);S.sel=c.id;save();GAME.coinSound();toast(`${c.name} بقى بتاعك!`);buildStrip();refreshCharPanel()},S.coins<c.price);
    else if(S.sel!==c.id)btn('green','اختار اللاعب ده',()=>{S.sel=c.id;save();GAME.uiSound();buildStrip();refreshCharPanel()});
    else btn('blue','ده لاعبك دلوقتي',()=>{},true);
  }else{
    const it=LIST[view.tab].find(x=>x.id===view.item);if(!it)return;const owned=S.owned[view.tab].includes(it.id),slot=SLOT[view.tab],eq=lookOf(c.id)[slot]===it.id;
    if(!own){btn('blue','اشتري اللاعب الأول عشان تلبّسه',()=>{},true);return}
    if(!owned)btn('green',`اشتري <span class="fee"><span class="coinic"></span>${fmt(it.price)}</span>`,()=>{if(S.coins<it.price)return toast('العملات مش كفاية');addCoins(-it.price);S.owned[view.tab].push(it.id);lookOf(c.id)[slot]=it.id;save();GAME.coinSound();toast('اتلبست!');buildStrip();refreshCharPanel()},S.coins<it.price);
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
function me(){return{char:byId(S.sel),look:lookOf(S.sel),stats:statsOf(S.sel),name:S.name}}
function playMatch(){
  if(S.coins<ENTRY)return broke();
  mode='coins';const o=opponent(S.rating);vsData={a:me(),b:o};
  Promise.all([ART.preload(vsData.a.char,vsData.a.look),ART.preload(o.char,o.look)]);
  $('#vsAName').textContent=S.name;$('#vsBName').textContent=o.name;$('#vsHalfA').style.setProperty('--tc',vsData.a.char.team);$('#vsHalfB').style.setProperty('--tc',o.char.team);
  $('#pot').innerHTML=`الجايزة <span class="coinic"></span><b style="color:var(--gold)">200</b><small style="font:800 13px var(--body);color:var(--mute)">(100 منك + 100 منه)</small>`;show('vs');GAME.uiSound();
  addCoins(-ENTRY);S.stats.p++;save();
  setTimeout(()=>{if(current!=='vs')return;startMatch({p:[vsData.a,vsData.b],duration:90,allowDraw:true})},2400);
}
function playTrain(){mode='train';const o=opponent(Math.min(S.rating,.18));o.name='تدريب';startMatch({p:[me(),o],duration:60,allowDraw:false})}
function playPvp(){mode='pvp';const pool=C.filter(c=>c.id!==S.sel),c=pool[(Math.random()*pool.length)|0];
  startMatch({p:[{...me(),name:'اللاعب الأول'},{char:c,look:randomLook(),stats:c.stats,name:'اللاعب التاني'}],duration:90,allowDraw:false})}
function startMatch(cfg){GAME.auInit();{const h=isTouch?deckH():0;document.documentElement.style.setProperty('--deck',h+'px');GAME.setDeck(h)}GAME.start(cfg).then(()=>{});buildTouch();
  if(mode!=='pvp'&&(S.hints||0)<4){S.hints=(S.hints||0)+1;save();const c=cfg.p[0].char;setTimeout(()=>toast(`قدرتك «${c.powerName}» بتتشحن في الزرار اللي فوق. لما ينوّر اضغطه`),900)}show(null);refreshHolds();
  try{if(isTouch&&document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{})}catch(_){}}
GAME.onEnd=({score})=>{
  const [a,b]=score,res=a>b?'win':a<b?'lose':'draw';let reward=0,title;
  let promo=null;if(mode==='coins'){reward=res==='win'?200:res==='draw'?100:0;if(res==='win'){const before=league().i;S.stats.w++;S.rating=Math.min(1,S.rating+.06);const L=league();if(L.i>before){promo=L;reward+=500}}else if(res==='draw')S.stats.d++;else S.rating=Math.max(0,S.rating-.05)}
  if(mode==='train'&&res==='win')reward=TRAIN_WIN;
  if(mode==='pvp')title=a>b?'اللاعب الأول كسب!':'اللاعب التاني كسب!';else title=res==='win'?'كسبت!':res==='draw'?'تعادل':'خسرت';
  save();const t=$('#resTitle');t.textContent=title;t.className='restitle'+(mode==='pvp'?'':res==='lose'?' lose':res==='draw'?' draw':'');$('#resScore').textContent=a+' - '+b;
  const P=GAME.players,wIdx=a>b?0:a<b?1:-1;
  [['#resA','#resAName','#resMe',0],['#resB','#resBName','#resOpp',1]].forEach(([cv,nm,box,i])=>{const p=P[i];if(!p)return;$(nm).textContent=p.name;const bx=$(box);bx.classList.toggle('win',wIdx===i);
    bx.querySelector('.stars')?.remove();if(wIdx===i){const s=document.createElement('span');s.className='stars';s.innerHTML=[[4,8],[78,2],[90,60],[0,70],[60,90]].map(([x,y],k)=>`<i style="left:${x}%;top:${y}%;animation-delay:${k*.2}s"></i>`).join('');bx.appendChild(s)}
    const x=$(cv).getContext('2d');x.clearRect(0,0,200,200);x.fillStyle=p.c.team;x.fillRect(0,0,200,200);const gg=x.createRadialGradient(100,70,10,100,100,140);gg.addColorStop(0,'rgba(255,255,255,.35)');gg.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=gg;x.fillRect(0,0,200,200);
    ART.portrait(x,p.c,p.look,104,236,.62,i?-1:1,wIdx===-1?'normal':wIdx===i?'happy':'sad')});
  const rw=$('#resReward');rw.innerHTML=mode==='pvp'?'<div class="rw" style="justify-content:center">ماتش ودّي</div>':`<div class="rw"><span class="coinic"></span><span id="rwN">+0</span></div>`+(mode==='coins'?`<div class="rw"><span class="cupic"></span><span>+${res==='win'?1:0}</span></div>`:'');
  $('#btnAgain').innerHTML=mode==='coins'?'العب <span class="fee"><span class="coinic"></span>100</span>':'العب تاني';
  if(promo)setTimeout(()=>toast(`مبروك! طلعت دوري ${promo.n} وخدت 500 عملة`),900);
  show('result');
  if(reward>0){let n=0;const step=Math.max(1,Math.ceil(reward/25)),iv=setInterval(()=>{n=Math.min(reward,n+step);$('#rwN').textContent='+'+n;if(n%50===0||n===reward)GAME.coinSound();if(n>=reward){clearInterval(iv);addCoins(reward)}},40)}
  else if($('#rwN'))$('#rwN').textContent=mode==='coins'?(res==='lose'?'-100':'+0'):'+0';
};
function broke(){popup(`<h2>العملات مش كفاية</h2><p>محتاج ${ENTRY} عملة عشان تدخل ماتش. العب تدريب ببلاش واكسب ${TRAIN_WIN} عملة كل مرة تكسب${canDaily()?'، أو خد هديتك النهارده':''}.</p>`,
  [['blue','تدريب ببلاش',()=>{hidePopup();playTrain()}],...(canDaily()?[['green',`خد ${DAILY} عملة`,()=>{claimDaily()}]]:[]),['','رجوع',()=>{hidePopup()}]])}
const today=()=>new Date().toISOString().slice(0,10);
const canDaily=()=>S.daily!==today();
function claimDaily(){S.daily=today();save();addCoins(DAILY);GAME.coinSound();hidePopup();toast(`+${DAILY} عملة`)}
function popup(html,btns){const p=$('#popupPanel');p.innerHTML=html.replace(/<h2>(.*?)<\/h2>/,'<span class="ribbon">$1</span>')+'<div class="row-btns"></div>';const r=p.querySelector('.row-btns');
  for(const [cls,label,fn] of btns){const b=document.createElement('button');b.className='b3d '+cls;b.textContent=label;b.onclick=()=>{GAME.uiSound();fn()};r.appendChild(b)}show('popup')}
function hidePopup(){refreshHome();show('home')}

/* ---------------- touch & keyboard ---------------- */
const ICON={
  l:'<svg viewBox="0 0 24 24"><path d="M15.5 3.5 6 12l9.5 8.5z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>',
  r:'<svg viewBox="0 0 24 24"><path d="M8.5 3.5 18 12l-9.5 8.5z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>',
  act:'<svg viewBox="0 0 32 24"><path d="M2 9h7l2 4 7.5 2c2.3.6 3.5 1.8 3.5 3.8V21H2z" fill="#fff"/><path d="M22 6h7m-3-3 3 3-3 3" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  jump:'<svg viewBox="0 0 32 24"><path d="M2 11h7l2 4 7.5 2c2.3.6 3.5 1.8 3.5 3.8V23H2z" fill="#fff"/><path d="M26 12V2m-4 4 4-4 4 4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  power:'<svg viewBox="0 0 32 24"><path d="M2 11h7l2 4 7.5 2c2.3.6 3.5 1.8 3.5 3.8V23H2z" fill="#fff"/><path d="M25 1c1 3 4 4.5 4 8.5a4.5 4.5 0 0 1-9 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-7.5z" fill="#fff"/></svg>'};
const touchEl=$('#deck'),holders=new Map(),keys={};
const PICON={
  fire:'<path d="M12 1.5c1.2 4.2 6.5 6.4 6.5 12.4a6.5 6.5 0 0 1-13 0c0-3.2 2-5.3 3.2-6.4 0 3.2 1.6 4.4 3.1 4.4 0-4.3-2.2-6.4.2-10.4z" fill="#fff"/>',
  ice:'<g stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2M4 11.5l1-3.4M20 12.5l-1 3.4M4 12.5l1 3.4M20 11.5l-1-3.4"/></g>',
  bolt:'<path d="M14 1 4 14h7l-1.5 9L20 10h-7z" fill="#fff"/>',
  ghost:'<path d="M4.5 22V10.5a7.5 7.5 0 0 1 15 0V22l-2.5-2-2.5 2-2.5-2-2.5 2-2.5-2z" fill="#fff"/><circle cx="9.5" cy="10.5" r="1.6" fill="#7b2cbf"/><circle cx="14.5" cy="10.5" r="1.6" fill="#7b2cbf"/>',
  meteor:'<circle cx="15.5" cy="15.5" r="5.5" fill="#fff"/><g stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M2 2l9 9M7 2l5 5M2 7l5 5"/></g>',
  quake:'<g stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M2 21h20"/><path d="M12 3 9 9l4 2-3 6 2 4"/><path d="M5 14l2 2-2 3M19 14l-2 2 2 3"/></g>',
  tornado:'<g stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M3 4h18M5 8.5h14M7.5 13h9M10 17.5h5M11.5 22h2"/></g>',
  wall:'<g fill="#fff"><rect x="2" y="3" width="9" height="5" rx="1"/><rect x="13" y="3" width="9" height="5" rx="1"/><rect x="2" y="10" width="4" height="5" rx="1"/><rect x="8" y="10" width="9" height="5" rx="1"/><rect x="19" y="10" width="3" height="5" rx="1"/><rect x="2" y="17" width="9" height="5" rx="1"/><rect x="13" y="17" width="9" height="5" rx="1"/></g>'};
const powersEl=$('#powers');
function buildTouch(){touchEl.innerHTML='';powersEl.innerHTML='';const pvp=mode==='pvp';touchEl.classList.toggle('pvp',pvp);
  const grp=()=>{const g=document.createElement('div');g.className='grp';touchEl.appendChild(g);return g};
  const add=(g,s,k)=>{const b=document.createElement('button');b.className='ob';b.dataset.act=s+':'+k;b.innerHTML=ICON[k];b.setAttribute('aria-label',{l:'شمال',r:'يمين',act:'شوطة أو راسية',jump:'نط'}[k]);g.appendChild(b)};
  const g1=grp(),g2=grp();
  if(!pvp){add(g1,0,'l');add(g1,0,'r');add(g2,0,'act');add(g2,0,'jump')}
  else{for(const k of ['l','r','act','jump'])add(g1,0,k);for(const k of ['jump','act','l','r'])add(g2,1,k)}
  for(const s of pvp?[0,1]:[0]){const p=GAME.players[s];if(!p)continue;const w=document.createElement('div');w.className='pwbox';w.dataset.side=s;
    w.innerHTML=`<button class="pwbtn" aria-label="القدرة الخارقة: ${p.c.powerName}"><svg viewBox="0 0 24 24">${PICON[p.c.power]}</svg></button><span class="pwname">${p.c.powerName}</span><span class="pwlbl"></span>`;
    w.style.setProperty('--pc',GAME.PCOL[p.c.power]);w.querySelector('button').addEventListener('pointerdown',e=>{e.preventDefault();GAME.auInit();GAME.press(s,'power')});powersEl.appendChild(w)}
  $('#pauseBtn').classList.toggle('mid',pvp);layoutTouch()}
function layoutTouch(){const pvp=mode==='pvp',side=Math.max(12,innerWidth*.02);
  for(const b of powersEl.children){const s=+b.dataset.side,left=pvp&&s===0;b.style.left=left?side+'px':'';b.style.right=left?'':side+'px'}
  if(current===null&&isTouch){const h=deckH();document.documentElement.style.setProperty('--deck',h+'px');GAME.setDeck(h)}}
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
function updPowerBtns(){if(powersEl.hidden)return;for(const w of powersEl.children){const p=GAME.players[+w.dataset.side];if(!p)continue;
  const m=p.charged?1:p.meter,ready=p.meter>=1&&!p.charged,blocked=p.frozen>0||p.stunned>0;w.style.setProperty('--m',m.toFixed(3));
  w.classList.toggle('ready',ready&&!blocked);w.classList.toggle('armed',p.charged);w.classList.toggle('charging',!ready&&!p.charged);
  const lbl=p.charged?'الشوطة الجاية!':ready?(blocked?'استنى...':'اضغط!'):'بتتشحن \u2066'+Math.floor(m*100)+'%\u2069';const el=w.querySelector('.pwlbl');if(el.textContent!==lbl)el.textContent=lbl}}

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
$('#btnSkins').onclick=()=>{GAME.uiSound();openChars();$('#tab-shoes').click()};
$('#btnShop').onclick=()=>$('#btnSkins').click();$('#btnPowers').onclick=()=>$('#btnChars').click();
$('#btnTrain2').onclick=()=>$('#btnTrain').click();$('#btnPvp2').onclick=()=>$('#btnPvp').click();$('#btnGiftTop').onclick=()=>$('#btnGift').click();
$('#btnName').onclick=()=>{GAME.uiSound();editName()};
const leaguePopup=()=>{GAME.uiSound();const w=S.stats.w;popup(`<h2>الدوريات</h2><div style="display:flex;flex-direction:column;gap:6px;width:min(70vw,360px)">${LEAGUES.map((L,i)=>`<div class="rw" style="direction:rtl;justify-content:flex-start;font-size:18px;${league().i===i?'border-color:var(--gold)':''}">${shield(L.c).replace('class="badge"','style="width:26px;height:26px"')}<span>دوري ${L.n}</span><small style="margin-inline-start:auto;font:800 12px var(--body);color:var(--mute)">${L.min} كاس</small></div>`).join('')}</div><p>كل ماتش تكسبه = كاس. لما تطلع دوري جديد بتاخد 500 عملة. معاك ${w} كاس.</p>`,[['green','تمام',()=>hidePopup()]])};
$('#btnRank').onclick=leaguePopup;$('#leagueBox').onclick=leaguePopup;
$('#btnStats').onclick=()=>{GAME.uiSound();const s=S.stats,l=s.p-s.w-s.d;popup(`<h2>أرقامك</h2><p style="font-size:17px;color:#fff">لعبت <b>${s.p}</b> ماتش<br>كسبت <b style="color:#8cf04a">${s.w}</b> • تعادل <b style="color:#ffd84a">${s.d}</b> • خسرت <b style="color:#ff7a7a">${Math.max(0,l)}</b></p>`,[['green','تمام',()=>hidePopup()]])};
$('#btnGift').onclick=()=>{GAME.uiSound();if(canDaily())popup(`<h2>هدية النهارده</h2><p>خد ${DAILY} عملة ببلاش. ارجع كل يوم وخد هدية جديدة.</p>`,[['green',`خد ${DAILY} عملة`,()=>claimDaily()]]);else popup(`<h2>خدت هديتك النهارده</h2><p>ارجع بكرة وخد ${DAILY} عملة تانيين.</p>`,[['blue','تمام',()=>hidePopup()]])};
$('#profileBtn').onclick=()=>{GAME.uiSound();editName()};
$('#coinPlus').onclick=()=>$('#btnGift').click();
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
window.__onBack=()=>{if(current===null){openPause();return true}if(current==='pause'){GAME.pause(false);show(null);return true}if(current==='home')return false;if(current==='vs')return true;goHome();return true};
window.__UI={S,save,load:()=>{load()},show,playMatch,playTrain,playPvp,openChars,get mode(){return mode}};
})();
