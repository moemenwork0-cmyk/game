'use strict';
/* =====================================================================
   Ras b Ras — match engine: stadium, physics, animation rig, powers, AI.
   World is 1280x720; the view letterboxes and extends scenery to the edges.
   ===================================================================== */
const GAME=(()=>{
let W=1280;const H=720,GROUND=612,CROSS_Y=380,GOAL_W=132,BR=21,S=.31,TAU=Math.PI*2,STEP=1/120,INK='#2a1610';
const HEAD_DY=(480-216)*S,HEAD_R=52,BALL_G=1950;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
const PCOL={fire:'#ff7a1a',ice:'#8fe3ff',bolt:'#ffe14d',ghost:'#c98bff',meteor:'#ff5a3d',quake:'#d9a066',tornado:'#9effe0',wall:'#c8734a'};
const ITEMS=[
  {id:'big',label:'راس كبيرة',color:'#ffd23f',icon:'+'},{id:'small',label:'صغّر الخصم',color:'#ff8fab',icon:'−'},
  {id:'speed',label:'سرعة',color:'#7dffcf',icon:'»'},{id:'freeze',label:'جمّد الخصم',color:'#8fe3ff',icon:'✱'},
  {id:'bouncy',label:'كورة نطاطة',color:'#c3f73a',icon:'◎'},{id:'meter',label:'قوة كاملة',color:'#ff9f1c',icon:'ϟ'},
];
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- audio ---------------- */
const AU={ctx:null,master:null,noise:null,crowdG:null,crowdF:null,on:true};
function auInit(){if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}
  try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C();AU.ctx=c;AU.master=c.createGain();AU.master.gain.value=AU.on?.9:0;AU.master.connect(c.destination);
    const len=c.sampleRate*2,buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;AU.noise=buf;
    const src=c.createBufferSource();src.buffer=buf;src.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=650;f.Q.value=.6;const g=c.createGain();g.gain.value=0;src.connect(f).connect(g).connect(AU.master);src.start();AU.crowdG=g;AU.crowdF=f}catch(e){AU.ctx=null}}
function envG(g,t,a,p,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
function tone(f0,f1,d,type,p,dl=0){const c=AU.ctx,t=c.currentTime+dl,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+d);envG(g,t,.006,p,d);o.connect(g).connect(AU.master);o.start(t);o.stop(t+d+.05)}
function nz(d,type,f0,f1,p,q=1,dl=0){const c=AU.ctx,t=c.currentTime+dl,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.noise;fl.type=type;fl.frequency.setValueAtTime(f0,t);if(f1)fl.frequency.exponentialRampToValueAtTime(f1,t+d);fl.Q.value=q;envG(g,t,.006,p,d);s.connect(fl).connect(g).connect(AU.master);s.start(t,Math.random()*1.5);s.stop(t+d+.05)}
function whistle(dl,d){const c=AU.ctx,t=c.currentTime+dl,o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),g=c.createGain();o.frequency.value=2750;l.frequency.value=36;lg.gain.value=170;l.connect(lg).connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.15,t+.02);g.gain.setValueAtTime(.15,t+d-.05);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AU.master);o.start(t);l.start(t);o.stop(t+d+.05);l.stop(t+d+.05)}
function sfx(n,v=1){if(!AU.ctx||!AU.on||!M)return;try{switch(n){
  case 'kick':tone(130,45,.14,'sine',.7*v);nz(.07,'lowpass',2200,400,.45*v);break;
  case 'head':tone(220,100,.11,'triangle',.5*v);nz(.05,'bandpass',1400,700,.25*v,1.2);break;
  case 'bounce':tone(95,55,.09,'sine',Math.min(.4,v));break;
  case 'post':tone(820,780,.5,'triangle',.22);tone(1310,1290,.4,'sine',.1);nz(.05,'highpass',3000,0,.15);break;
  case 'swing':nz(.09,'bandpass',600,1800,.06,2);break;
  case 'jump':tone(240,420,.09,'sine',.08);break;
  case 'land':nz(.06,'lowpass',500,200,.12);break;
  case 'whistle':whistle(0,.35);break;
  case 'whistle3':whistle(0,.25);whistle(.35,.25);whistle(.7,.7);break;
  case 'goal':[220,277,330,440].forEach((f,i)=>tone(f,f,1.1,'sawtooth',.06,i*.03));nz(1.4,'bandpass',500,1400,.35,.5);break;
  case 'power':tone(300,1300,.45,'sine',.25);nz(.4,'bandpass',500,3000,.15,3);break;
  case 'whoosh':nz(.5,'bandpass',300,2600,.4,2);tone(90,40,.4,'sawtooth',.15);break;
  case 'freeze':[1800,2400,3100].forEach((f,i)=>tone(f,f*.9,.35,'sine',.08,i*.05));nz(.3,'highpass',4000,0,.12);break;
  case 'zap':for(let i=0;i<5;i++)tone(rnd(200,900),rnd(80,300),.06,'square',.08,i*.04);break;
  case 'boom':tone(80,28,.7,'sine',.8);nz(.6,'lowpass',900,80,.6);break;
  case 'pickup':tone(660,660,.09,'square',.08);tone(990,990,.14,'square',.08,.08);break;
  case 'block':tone(300,120,.18,'square',.15);nz(.12,'bandpass',1200,400,.3);break;
  case 'ready':tone(660,660,.08,'triangle',.12);tone(880,880,.08,'triangle',.12,.08);tone(1320,1320,.18,'triangle',.12,.16);break;
  case 'tick':tone(1200,1200,.05,'sine',.08);break;
  case 'stun':tone(700,300,.25,'triangle',.18);break;
  case 'brick':nz(.25,'lowpass',1200,200,.5);tone(140,90,.2,'square',.12);break;
}}catch(e){}}
function uiSound(){auInit();if(AU.ctx&&AU.on)try{tone(520,760,.06,'sine',.09)}catch(e){}}
function coinSound(){auInit();if(AU.ctx&&AU.on)try{tone(1320,1320,.06,'square',.06);tone(1760,1760,.12,'square',.06,.06)}catch(e){}}
function setSound(on){AU.on=on;if(AU.master)AU.master.gain.value=on?.9:0}

/* ---------------- view ---------------- */
let cv,ctx,dpr=1;const view={s:1,ox:0,oy:0,k:1,L:0,R:W,T:0,B:H};
let bg=null,crowd=null,crowdMeta=null,teamCols=['#e63946','#36b6e8'];
function init(canvas){cv=canvas;ctx=cv.getContext('2d');window.__ctxMain=ctx;addEventListener('resize',resize);resize();requestAnimationFrame(t=>{last=t;requestAnimationFrame(frame)})}
let deck=0;const hud={s:1,ox:0};
function setDeck(h){if(deck!==h){deck=h;resize()}}
function fitW(cw,ch){const s=deck>0?(ch-deck)/610:ch/H;return clamp(Math.round(cw/s),1280,1900)}
function resize(){const app=cv.parentElement;const cw=app.clientWidth||innerWidth,ch=app.clientHeight||innerHeight;if(!M)W=fitW(cw,ch);
  dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(2600000/(cw*ch)));cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);cv.style.width=cw+'px';cv.style.height=ch+'px';
  let s,ox,oy;const avail=ch-deck;
  if(deck>0){s=Math.min(cw/W,avail/610);ox=(cw-W*s)/2;oy=avail-650*s}
  else{s=Math.min(cw/W,ch/H);ox=(cw-W*s)/2;oy=(ch-H*s)/2}
  view.s=s;view.ox=ox;view.oy=oy;view.k=s*dpr;view.L=-ox/s;view.R=(cw-ox)/s;view.T=-oy/s;view.B=(ch-oy)/s;view.avail=avail;
  hud.s=Math.min(cw/1280,ch/560);hud.ox=(cw-1280*hud.s)/2;
  buildBackground();buildCrowd()}
function hudTf(c){c.setTransform(dpr*hud.s,0,0,dpr*hud.s,dpr*hud.ox,0)}
function worldTf(c,sx=0,sy=0){c.setTransform(view.k,0,0,view.k,(view.ox+sx*view.s)*dpr,(view.oy+sy*view.s)*dpr)}
function seeded(seed){return()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646}}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
const FAR_Y=528,NEAR_Y=712;
function fp(u,v){const hw=lerp(W/2-30,W/2+160,v);return[W/2+u*hw,lerp(FAR_Y,NEAR_Y,v)]}
function buildBackground(){
  bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const c=bg.getContext('2d');worldTf(c);
  const L=view.L-2,R=view.R+2,T=view.T-2,B=view.B+2,Wd=R-L;
  let g=c.createLinearGradient(0,T,0,140);g.addColorStop(0,'#071230');g.addColorStop(1,'#16306a');c.fillStyle=g;c.fillRect(L,T,Wd,160-T);
  // roof truss
  c.fillStyle='#0a1430';c.fillRect(L,T,Wd,62-T);c.strokeStyle='#1b2b5c';c.lineWidth=3;
  c.beginPath();for(let x=Math.floor(L/60)*60;x<R;x+=60){c.moveTo(x,10);c.lineTo(x+30,58);c.lineTo(x+60,10)}c.stroke();c.fillStyle='#22356b';c.fillRect(L,56,Wd,8);c.fillRect(L,6,Wd,5);
  // stands
  g=c.createLinearGradient(0,64,0,470);g.addColorStop(0,'#142352');g.addColorStop(1,'#2a417e');c.fillStyle=g;c.fillRect(L,64,Wd,410);
  c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=2;for(let y=92;y<470;y+=26){c.beginPath();c.moveTo(L,y);c.lineTo(R,y);c.stroke()}
  c.fillStyle='rgba(255,255,255,.06)';for(let x=Math.floor(L/320)*320+150;x<R;x+=320)c.fillRect(x,64,22,406);
  // floodlight banks
  for(const fx of [170,W-170]){c.fillStyle='#0c1530';rr(c,fx-86,14,172,40,8);c.fill();
    for(let i=0;i<5;i++){const lx=fx-68+i*34,ly=34;const lg=c.createRadialGradient(lx,ly,0,lx,ly,16);lg.addColorStop(0,'#ffffff');lg.addColorStop(.45,'#fff6d6');lg.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=lg;c.fillRect(lx-16,ly-16,32,32)}
    const gl=c.createRadialGradient(fx,34,10,fx,34,420);gl.addColorStop(0,'rgba(255,246,214,.4)');gl.addColorStop(.3,'rgba(255,240,200,.1)');gl.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=gl;c.fillRect(fx-440,T,880,520)}
  // ad boards
  c.fillStyle='#0b1020';c.fillRect(L,472,Wd,58);
  const ads=[['راس براس','#ffd23f','#c0262d'],['كورة ٢٠٢٦','#ffffff','#1d4fd8'],['جوووول!','#1a1a1a','#ffd23f'],['الروس الكبيرة','#ffffff','#0f8a6a'],['العب واكسب','#ffffff','#7b2cbf']];
  c.textAlign='center';c.textBaseline='middle';c.font='30px Lalezar, Cairo, sans-serif';
  let k=0;for(let x=Math.floor(L/220)*220;x<R;x+=220,k++){const a=ads[((k%5)+5)%5];const lg=c.createLinearGradient(0,476,0,526);lg.addColorStop(0,a[2]);lg.addColorStop(1,'rgba(0,0,0,.35)');
    c.fillStyle=a[2];c.fillRect(x+3,476,214,50);c.fillStyle=lg;c.fillRect(x+3,476,214,50);c.fillStyle=a[1];c.fillText(a[0],x+110,502);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x+3,476,214,6)}
  // pitch
  g=c.createLinearGradient(0,FAR_Y,0,B);g.addColorStop(0,'#2f9a45');g.addColorStop(1,'#226f31');c.fillStyle=g;c.fillRect(L,530,Wd,B-530);
  for(let i=-12;i<12;i++){if((i&1)!==0)continue;const u0=i/6,u1=(i+1)/6;const a=fp(u0,0),b=fp(u1,0),cc=fp(u1,1.6),d=fp(u0,1.6);
    c.beginPath();c.moveTo(a[0],530);c.lineTo(b[0],530);c.lineTo(cc[0],cc[1]);c.lineTo(d[0],d[1]);c.closePath();c.fillStyle='rgba(255,255,255,.06)';c.fill()}
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=3.5;c.lineJoin='round';
  const line=(pts)=>{c.beginPath();pts.forEach((p,i)=>{const q=fp(p[0],p[1]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke()};
  line([[-.96,.02],[.96,.02]]);line([[-.96,.98],[.96,.98]]);line([[0,.02],[0,.98]]);line([[-.96,.02],[-.96,.98]]);line([[.96,.02],[.96,.98]]);
  for(const sgn of [-1,1]){line([[sgn*.96,.16],[sgn*.7,.16],[sgn*.7,.84],[sgn*.96,.84]]);line([[sgn*.96,.32],[sgn*.86,.32],[sgn*.86,.68],[sgn*.96,.68]]);
    c.beginPath();for(let i=0;i<=20;i++){const a=-Math.PI/2+i*Math.PI/20,u=sgn*(.7-Math.cos(a)*.0)-sgn*Math.cos(a)*.07,v=.5+Math.sin(a)*.2;const q=fp(u,v);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])}c.stroke()}
  c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,q=fp(Math.cos(a)*.16,.5+Math.sin(a)*.3);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])}c.stroke();
  c.fillStyle='rgba(255,255,255,.85)';{const q=fp(0,.5);c.beginPath();c.ellipse(q[0],q[1],6,3,0,0,TAU);c.fill()}
  // light beams
  for(const fx of [170,W-170]){const bm=c.createLinearGradient(fx,40,fx,640);bm.addColorStop(0,'rgba(255,248,220,.16)');bm.addColorStop(1,'rgba(255,248,220,0)');c.fillStyle=bm;
    c.beginPath();c.moveTo(fx-60,40);c.lineTo(fx+60,40);c.lineTo(fx+(fx<W/2?420:-60),640);c.lineTo(fx+(fx<W/2?60:-420),640);c.closePath();c.fill()}
  drawGoal(0,false,c);drawGoal(1,false,c);
  g=c.createRadialGradient(W/2,380,320,W/2,380,980);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.42)');c.fillStyle=g;c.fillRect(L,T,Wd,B-T);
}
function buildCrowd(){
  const rows=15,rowH=34,Lx=view.L-30,Wd=view.R-view.L+60;
  crowd=document.createElement('canvas');crowd.width=Math.ceil(Wd*view.k);crowd.height=Math.ceil(rows*rowH*view.k);
  const c=crowd.getContext('2d');c.setTransform(view.k,0,0,view.k,-Lx*view.k,0);
  const r=seeded(42),skins=['#f6d2b0','#e8b48a','#c68642','#8d5a3b','#5e3a24'],hairs=['#2a1a10','#4a3020','#111','#c0702a','#e8d070','#6a4a3a'],extra=['#f3f6ff','#ffd23f','#1c1c22','#ff8fab','#57cc99'];
  for(let i=0;i<rows;i++){const sc=.72+i*.026,y0=i*rowH;
    for(let x=Lx+r()*8;x<Lx+Wd;x+=17*sc+r()*4){
      if(r()<.04)continue;const col=r()<.75?teamCols[x<W/2?0:1]:extra[(r()*5)|0],sk=skins[(r()*5)|0],hy=y0+rowH-18*sc;
      const up=r()<.14;
      if(up){c.strokeStyle=sk;c.lineWidth=3*sc;c.lineCap='round';c.beginPath();c.moveTo(x-6*sc,y0+rowH-10*sc);c.lineTo(x-10*sc,hy-12*sc);c.moveTo(x+6*sc,y0+rowH-10*sc);c.lineTo(x+10*sc,hy-12*sc);c.stroke()}
      c.fillStyle=col;c.beginPath();c.ellipse(x,y0+rowH+1,9*sc,12*sc,0,Math.PI,0);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.stroke();
      c.fillStyle=sk;c.beginPath();c.arc(x,hy,5.8*sc,0,TAU);c.fill();c.stroke();
      c.fillStyle=hairs[(r()*6)|0];c.beginPath();c.arc(x,hy-1.5*sc,5.9*sc,Math.PI*1.05,Math.PI*1.95);c.fill();
      c.fillStyle='#1a1a1a';c.fillRect(x-2.4*sc,hy-.5*sc,1.3*sc,1.5*sc);c.fillRect(x+1.2*sc,hy-.5*sc,1.3*sc,1.5*sc);
      if(r()<.06){c.fillStyle=teamCols[x<W/2?0:1];c.save();c.translate(x+4,y0+4);c.rotate(-.2);c.fillRect(0,0,26*sc,15*sc);c.restore();c.fillStyle='#ddd';c.fillRect(x+3,y0+3,2,rowH-8)}
      if(r()<.05){c.strokeStyle=teamCols[x<W/2?0:1];c.lineWidth=4*sc;c.beginPath();c.moveTo(x-12*sc,hy+4*sc);c.lineTo(x+12*sc,hy+3*sc);c.stroke()}
    }}
  try{const t=document.createElement('canvas');t.width=crowd.width;t.height=crowd.height;const tc=t.getContext('2d');tc.filter='blur('+(0.9*view.k).toFixed(2)+'px) saturate(.85)';if(tc.filter&&tc.filter!=='none'){tc.drawImage(crowd,0,0);crowd=t}}catch(e){}
  {const cc=crowd.getContext('2d');cc.setTransform(1,0,0,1,0,0);cc.globalCompositeOperation='source-atop';for(let i=0;i<rows;i++){cc.fillStyle=`rgba(6,12,40,${(.6-i/rows*.38).toFixed(3)})`;cc.fillRect(0,i*rowH*view.k,crowd.width,rowH*view.k)}cc.globalCompositeOperation='source-over'}
  crowdMeta={rows,rowH,Lx,Wd};
}
const FLASH=(()=>{const c=document.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d'),g=x.createRadialGradient(20,20,0,20,20,20);g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,40,40);return c})();
function drawCrowd(t,ex,wave){
  if(!crowd)return;const {rows,rowH,Lx,Wd}=crowdMeta,chunks=10,cw=Wd/chunks,k=view.k;
  for(let i=0;i<rows;i++){const by=62+i*26;for(let j=0;j<chunks;j++){const x0=Lx+j*cw;let bob=Math.sin(t*2.2+i*.7+j*.9)*1.2;
    if(ex>0)bob-=ex*Math.abs(Math.sin(t*9+j*1.7+i*.6))*11;if(wave!=null){const d=(x0+cw/2-wave)/130;bob-=15*Math.exp(-d*d)}
    ctx.drawImage(crowd,j*cw*k,i*rowH*k,cw*k,rowH*k,x0,by+bob,cw+.6,rowH)}}
  // camera flashes
  const n=6+(ex>0?14:0),seed=Math.floor(t*6);for(let i=0;i<n;i++){const h=Math.sin((seed+i*7.13)*12.9898)*43758.5453,r=h-Math.floor(h),h2=Math.sin((seed+i*3.7)*78.233)*12345.678,r2=h2-Math.floor(h2);
    const x=view.L+r*(view.R-view.L),y=80+r2*370,a=.5+.5*Math.sin(t*40+i);ctx.globalAlpha=.9*a;ctx.drawImage(FLASH,x-10,y-10,20,20)}ctx.globalAlpha=1;
  ctx.fillStyle='#0b1228';ctx.fillRect(view.L,462,view.R-view.L,12);ctx.fillStyle='rgba(160,200,255,.3)';ctx.fillRect(view.L,462,view.R-view.L,2);
}
let M=null;        // current match or null
let P=[];          // players
function stat(v){return clamp(v,1,15)}
function mkPlayer(side,cfg){
  const st=cfg.stats||cfg.char.stats;
  return{side,c:cfg.char,look:cfg.look||{},name:cfg.name||cfg.char.name,dir:side?-1:1,x:side?W-330:330,y:GROUND,vx:0,vy:0,onGround:true,
    spd:470+stat(st[0])*16,jmp:1040+stat(st[1])*20,sht:880+stat(st[2])*30,pwr:46-stat(st[3])*1.8,
    k:1,kickT:-1,headT:-1,hitDone:false,meter:0,charged:false,frozen:0,stunned:0,bigT:0,smallT:0,speedT:0,
    expr:'normal',exprT:0,blink:0,blinkT:2,walk:0,squash:0,sqv:0,hold:{l:false,r:false},jumpBuf:0,actBuf:0,ai:null,score:0,lunge:0}}
function start(cfg){
  M=null;resize();
  P=[mkPlayer(0,cfg.p[0]),mkPlayer(1,cfg.p[1])];
  P.forEach((p,i)=>{if(cfg.p[i].ai)setAI(p,cfg.p[i].ai)});
  teamCols=[P[0].c.team,P[1].c.team];buildCrowd();
  M={cfg,time:cfg.duration||90,golden:false,state:'play',goalT:0,endT:0,ended:false,items:[],itemT:rnd(8,12),parts:[],floats:[],banners:[],
     ball:null,lastTouch:-1,excite:0,waveT:0,wavePos:0,bouncyT:0,walls:[0,0],shake:0,slowT:0,t:0,tick:-1,pendingEnd:false,paused:false,attract:!!cfg.attract};
  kickoff(true);
  return Promise.all(P.map(p=>ART.preload(p.c,p.look)));
}
function stop(){M=null;P=[]}
function setAI(p,d){p.ai={d,t:0,tx:p.x,hop:false,jl:0,kl:0}}
function kickoff(first){
  M.ball={x:W/2,y:220,vx:rnd(-80,80),vy:0,rot:0,sp:null,trail:[]};
  P.forEach((p,i)=>{p.x=i?W-330:330;p.y=GROUND;p.vx=p.vy=0;p.kickT=p.headT=-1;p.frozen=p.stunned=0;p.jumpBuf=p.actBuf=0});
  M.lastTouch=-1;M.state='play';M.goalT=0;M.walls=[0,0];
  if(first)banner('يلا بينا!','',1.1,'#fff');sfx('whistle');
}
function banner(text,sub,dur,color,big){M.banners.push({text,sub,t:0,dur,color:color||'#ffd23f',big:!!big})}
function floatText(x,y,text,color){M.floats.push({x,y,text,color,t:0})}
function press(side,k){const p=P[side];if(!p||!M||M.paused)return;if(k==='jump')p.jumpBuf=.13;else if(k==='act')p.actBuf=.1;else if(k==='power')tryPower(p)}
function hold(side,l,r){const p=P[side];if(p){p.hold.l=l;p.hold.r=r}}

/* ---------------- geometry helpers ---------------- */
const headC=p=>({x:p.x+p.dir*(-14*S*p.k+p.lunge*S*p.k),y:p.y-(HEAD_DY+(p.headT>=0?-headAnim(p).hy*S:0))*p.k});
const headR=p=>HEAD_R*p.k;
function kickAnim(p){const t=p.kickT;if(t<0)return{x:0,y:0,r:0};
  if(t<.06){const k=t/.06;return{x:-40*k,y:0,r:.35*k}}
  if(t<.16){const k=(t-.06)/.1;return{x:lerp(-40,95,k),y:lerp(0,-34,k),r:lerp(.35,-.6,k)}}
  const k=Math.min(1,(t-.16)/.2);return{x:lerp(95,0,k),y:lerp(-34,0,k),r:lerp(-.6,0,k)}}
function headAnim(p){const t=p.headT;if(t<0)return{hx:0,hy:0,lean:0};
  if(t<.08){const k=t/.08;return{hx:75*k,hy:18*k,lean:.32*k}}
  const k=Math.min(1,(t-.08)/.2);return{hx:lerp(75,0,k),hy:lerp(18,0,k),lean:lerp(.32,0,k)}}
function srcToWorld(p,sx,sy){return{x:p.x+p.dir*(sx-270)*S*p.k,y:p.y+(sy-480)*S*p.k}}
function shoePts(p){const a=kickAnim(p);const rot=(x,y)=>{const dx=x-262,dy=y-402,c=Math.cos(a.r),s=Math.sin(a.r);return[262+dx*c-dy*s+a.x,402+dx*s+dy*c+a.y]};
  const toe=rot(392,452),mid=rot(300,440);return{toe:srcToWorld(p,toe[0],toe[1]),mid:srcToWorld(p,mid[0],mid[1])}}

/* ---------------- powers ---------------- */
function tryPower(p){
  if(!M||M.state!=='play'||p.meter<1||p.charged||p.frozen>0||p.stunned>0)return;
  p.meter=0;sfx('power');const h=headC(p);burst(h.x,h.y,PCOL[p.c.power],24,380);floatText(h.x,h.y-headR(p)-34,p.c.powerName+'!',PCOL[p.c.power]);
  const o=P[1-p.side];setExpr(p,'angry',1);
  if(p.c.power==='ice'){o.frozen=3;o.vx=0;sfx('freeze');const oh=headC(o);burst(oh.x,oh.y+30,'#bfefff',30,420,'ice');M.shake=Math.max(M.shake,6)}
  else if(p.c.power==='quake'){p.vy=-700;p.onGround=false;p.quake=true}
  else if(p.c.power==='wall'){M.walls[p.side]=5;sfx('brick');M.shake=Math.max(M.shake,6);burst(p.side?W-GOAL_W-14:GOAL_W+14,GROUND-120,'#c8734a',26,300)}
  else p.charged=true;
}
function quakeLand(p){p.quake=false;M.shake=22;sfx('boom');ring(p.x,GROUND-6,'#ffd28a');burst(p.x,GROUND-6,'#c9a070',36,520,'dust');
  const o=P[1-p.side];if(o.y>GROUND-80)stun(o,1.7,Math.sign(o.x-p.x)||1);const b=M.ball;if(b.y>GROUND-200){b.vy=-900;b.vx+=p.dir*120}}
function launchSpecial(p){
  const b=M.ball,dir=p.dir,t=p.c.power;p.charged=false;b.sp={type:t,owner:p.side,dir,t:0,phase:0,y0:b.y,x0:b.x,hit:false};M.lastTouch=p.side;
  M.shake=Math.max(M.shake,10);M.slowT=Math.max(M.slowT,.22);sfx('whoosh');
  if(t==='fire'){b.vx=dir*1650;b.vy=0}else if(t==='bolt'){b.vx=dir*1350;sfx('zap')}else if(t==='ghost'){b.vx=dir*1450;b.vy=0}
  else if(t==='meteor'){b.vx=dir*260;b.vy=-1700}else if(t==='tornado'){b.sp.cx=b.x;b.sp.cy=495}
}
function endSpecial(){const b=M.ball;if(!b.sp)return;b.sp=null;const s=Math.hypot(b.vx,b.vy);if(s>1300){b.vx*=1300/s;b.vy*=1300/s}}
function updateSpecial(b,dt){
  const s=b.sp;s.t+=dt;
  if(s.type==='fire'){b.vx=s.dir*1650;b.vy+=((470-b.y)*7-b.vy)*Math.min(1,10*dt);if(Math.random()<.9)M.parts.push(mkP(b.x,b.y,rnd(-60,60)-s.dir*200,rnd(-120,20),.45,Math.random()<.5?'#ffb02e':'#ff4d1a',rnd(6,12),'flame'))}
  else if(s.type==='bolt'){b.vx=s.dir*1350;const base=lerp(s.y0,485,Math.min(1,s.t/.25)),ty=base+Math.sin(s.t*16)*70*Math.min(1,s.t/.2);b.vy=(ty-b.y)/dt;if(Math.random()<.6)M.parts.push(mkP(b.x,b.y,rnd(-200,200),rnd(-200,200),.25,'#fff59a',rnd(2,4),'spark'))}
  else if(s.type==='ghost'){b.vx=s.dir*1450;b.vy+=((440-b.y)*5-b.vy)*Math.min(1,8*dt);if(Math.random()<.5)M.parts.push(mkP(b.x,b.y,rnd(-40,40),rnd(-60,0),.6,'rgba(201,139,255,.8)',rnd(6,12),'wisp'))}
  else if(s.type==='tornado'){s.cx+=s.dir*900*dt;const a=s.t*14,R=58*Math.min(1,s.t/.2);const tx=s.cx+Math.cos(a)*R*s.dir,ty=s.cy+Math.sin(a)*R;b.vx=(tx-b.x)/dt;b.vy=(ty-b.y)/dt;
    if(Math.random()<.7)M.parts.push(mkP(b.x,b.y,rnd(-80,80),rnd(-80,80),.5,'rgba(158,255,224,.8)',rnd(4,8),'wisp'))}
  else if(s.type==='meteor'){
    if(s.phase===0){b.vy=-1700;b.vx=s.dir*260;if(b.y<BR+40||s.t>.45){s.phase=1;const gx=s.dir>0?W-36:36,gy=GROUND-40,dx=gx-b.x,dy=gy-b.y,d=Math.hypot(dx,dy);b.vx=dx/d*2300;b.vy=dy/d*2300;M.slowT=Math.max(M.slowT,.25)}}
    M.parts.push(mkP(b.x,b.y,rnd(-50,50),rnd(-50,50),.5,Math.random()<.5?'#ff7a3d':'#ffd23f',rnd(6,13),'flame'));if(Math.random()<.4)M.parts.push(mkP(b.x,b.y,rnd(-30,30),rnd(-30,30),.9,'rgba(60,50,60,.6)',rnd(8,14),'smoke'))}
  if(s.t>2.3)endSpecial();
}
function specialHit(kind){const b=M.ball,s=b.sp;if(!s)return;
  if(s.type==='meteor'){if(s.phase===1&&(kind==='ground'||kind==='wall'||kind==='bar')){M.shake=20;sfx('boom');burst(b.x,GROUND-6,'#ff9a3d',40,600);ring(b.x,GROUND-10,'#ffd23f');
    for(const p of P){if(p.side===s.owner)continue;if(Math.abs(p.x-b.x)<240&&p.y>GROUND-60)stun(p,1.1,Math.sign(p.x-b.x)||1)}endSpecial()}return}
  if(kind==='wall'||kind==='bar'||kind==='brick')endSpecial()}
function stun(p,t,dir){p.stunned=Math.max(p.stunned,t);p.vx=dir*600;p.vy=-520;p.onGround=false;p.kickT=p.headT=-1;sfx('stun');const h=headC(p);burst(h.x,h.y,'#fff',12,300,'star')}

/* ---------------- particles ---------------- */
function mkP(x,y,vx,vy,life,color,size,type){return{x,y,vx,vy,life,max:life,color,size,type,rot:Math.random()*TAU,vr:rnd(-8,8)}}
function burst(x,y,color,n,sp,type='spark'){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=Math.random()*sp;M.parts.push(mkP(x,y,Math.cos(a)*s,Math.sin(a)*s-sp*.2,rnd(.35,.8),color,rnd(3,7),type))}}
function ring(x,y,color){M.parts.push({x,y,vx:0,vy:0,life:.5,max:.5,color,size:10,type:'ring'})}
function confetti(x,cols){for(let i=0;i<100;i++)M.parts.push(mkP(x+rnd(-80,80),rnd(340,540),rnd(-520,520),rnd(-1150,-400),rnd(1.4,2.6),cols[i%cols.length],rnd(6,11),'conf'))}
function updParts(dt){const A=M.parts;for(let i=A.length-1;i>=0;i--){const p=A[i];p.life-=dt;if(p.life<=0){A.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
  if(p.type==='conf'){p.vy+=900*dt;p.vx*=1-1.5*dt;if(p.y>GROUND+50)p.y=GROUND+50}else if(p.type==='spark'||p.type==='ice'||p.type==='star'||p.type==='dust'){p.vy+=(p.type==='dust'?300:900)*dt}
  else if(p.type==='flame'||p.type==='smoke'||p.type==='wisp'){p.vy-=200*dt;p.vx*=1-2*dt}}if(A.length>700)A.splice(0,A.length-700)}
function star(c,x,y,r,rot){c.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()}
function drawParts(){for(const p of M.parts){const a=clamp(p.life/p.max,0,1);ctx.globalAlpha=a;
  if(p.type==='ring'){ctx.strokeStyle=p.color;ctx.lineWidth=6*a;ctx.beginPath();const R=(1-a)*260+20;ctx.ellipse(p.x,p.y,R,R*.22,0,0,TAU);ctx.stroke()}
  else if(p.type==='conf'){ctx.fillStyle=p.color;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);ctx.restore()}
  else if(p.type==='star'){ctx.fillStyle=p.color;star(ctx,p.x,p.y,p.size*1.3,p.rot)}
  else if(p.type==='ice'){ctx.fillStyle=p.color;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillRect(-p.size/2,-p.size,p.size,p.size*2);ctx.restore()}
  else{ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size*(p.type==='flame'?a:1),0,TAU);ctx.fill()}}ctx.globalAlpha=1}

/* ---------------- physics ---------------- */
function setExpr(p,e,t){p.expr=e;p.exprT=t}
function updPlayer(p,dt){
  const play=M.state==='play',can=play&&p.frozen<=0&&p.stunned<=0;
  p.jumpBuf=Math.max(0,p.jumpBuf-dt);p.actBuf=Math.max(0,p.actBuf-dt);
  for(const k of ['frozen','stunned','speedT','bigT','smallT','exprT'])p[k]=Math.max(0,p[k]-dt);
  const mv=can?(p.hold.r?1:0)-(p.hold.l?1:0):0,spd=p.spd*(p.speedT>0?1.35:1)*(p.ai?p.ai.d.speed:1);
  p.vx+=(mv*spd-p.vx)*Math.min(1,(p.onGround?28:12)*dt);if(p.frozen>0)p.vx=0;
  if(can&&p.jumpBuf>0&&p.onGround){p.vy=-p.jmp*(p.speedT>0?1.1:1);p.onGround=false;p.jumpBuf=0;p.sqv=-7;sfx('jump')}
  if(can&&p.actBuf>0&&p.kickT<0&&p.headT<0){p.actBuf=0;const b=M.ball,h=headC(p),fwd=(b.x-p.x)*p.dir,hr=headR(p);
    if(b.y<h.y+hr*.75&&fwd>-hr*.6&&fwd<hr+BR+80&&Math.abs(b.y-h.y)<hr+100){p.headT=0}else p.kickT=0;p.hitDone=false;setExpr(p,'effort',.28);sfx('swing')}
  if(p.kickT>=0){p.kickT+=dt;if(p.kickT>.36)p.kickT=-1}
  if(p.headT>=0){p.headT+=dt;if(p.headT>.28)p.headT=-1}
  p.lunge=headAnim(p).hx;
  if(M.state==='goal'&&p.expr==='happy'&&p.onGround&&M.goalT>.25){p.vy=-760;p.onGround=false}
  p.vy+=3100*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const wasAir=!p.onGround;p.onGround=false;
  if(p.y>=GROUND){if(wasAir){p.sqv=Math.min(-4,-p.vy/150);if(p.vy>600){sfx('land');for(let i=0;i<6;i++)M.parts.push(mkP(p.x+rnd(-24,24),GROUND-2,rnd(-120,120),rnd(-160,-40),.4,'rgba(200,235,170,.85)',rnd(2,4),'dust'))}if(p.quake)quakeLand(p)}
    p.y=GROUND;p.vy=0;p.onGround=true}
  const half=38*p.k;if(p.x<half){p.x=half;p.vx=Math.max(0,p.vx)}if(p.x>W-half){p.x=W-half;p.vx=Math.min(0,p.vx)}
  for(const bx of [[0,GOAL_W],[W-GOAL_W,W]]){const h=headC(p),cx=clamp(h.x,bx[0],bx[1]);let nx=h.x-cx,ny=h.y-CROSS_Y;const d=Math.hypot(nx,ny),min=headR(p)+8;
    if(d<min){if(d<1e-3){nx=0;ny=-1}else{nx/=d;ny/=d}const pen=min-d;p.x+=nx*pen;p.y+=ny*pen;if(ny<-.5){p.vy=Math.min(p.vy,0);p.onGround=true}else if(ny>.5)p.vy=Math.max(p.vy,0)}}
  for(const s of [0,1])if(M.walls[s]>0){const wx=s?W-GOAL_W-16:GOAL_W+16;if(Math.abs(p.x-wx)<40&&p.y>GROUND-250){p.x=wx+(p.x<wx?-40:40)}}
  p.k+=((p.bigT>0?1.32:p.smallT>0?.7:1)-p.k)*Math.min(1,7*dt);
  if(play&&!p.charged){const was=p.meter;p.meter=Math.min(1,p.meter+dt/p.pwr);if(was<1&&p.meter>=1&&!p.ai&&!M.attract){sfx('ready');const h=headC(p);floatText(h.x,h.y-headR(p)-36,'القوة جاهزة!',PCOL[p.c.power])}}
  p.walk+=dt*Math.abs(p.vx)*.03;
  const tgt=p.onGround?0:clamp(-p.vy/2400,-.12,.12);p.sqv+=((tgt-p.squash)*260-p.sqv*16)*dt;p.squash+=p.sqv*dt;
  if(p.exprT<=0&&M.state!=='end')p.expr=p.charged?'angry':'normal';
  p.blinkT-=dt;if(p.blinkT<=0){p.blink=.11;p.blinkT=2+Math.random()*3.5}p.blink=Math.max(0,p.blink-dt);
}
function playersCollide(){const a=P[0],b=P[1],ha=headC(a),hb=headC(b);let nx=hb.x-ha.x,ny=hb.y-ha.y,d=Math.hypot(nx,ny);const min=headR(a)+headR(b);
  if(d<min){if(d<1e-3){nx=1;ny=0;d=1}else{nx/=d;ny/=d}const pen=min-d;
    if(Math.abs(ny)>.6){const up=ny>0?a:b;up.y-=pen;if(up.vy>0)up.vy=0;up.onGround=true}else{a.x-=nx*pen/2;b.x+=nx*pen/2}}
  const dx=b.x-a.x,mw=56*(a.k+b.k)/2;if(Math.abs(dx)<mw&&Math.abs(a.y-b.y)<60){const pen=mw-Math.abs(dx),s=Math.sign(dx)||1;a.x-=s*pen/2;b.x+=s*pen/2}}
function ballVsSeg(p,ax,ay,bx,by,r,e){const b=M.ball,dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1,t=clamp(((b.x-ax)*dx+(b.y-ay)*dy)/L,0,1);return ballVsCircle(p,ax+dx*t,ay+dy*t,r,e)}
function ballVsCircle(p,cx,cy,cr,e){
  const b=M.ball;let nx=b.x-cx,ny=b.y-cy,d=Math.hypot(nx,ny);const min=BR+cr;if(d>=min)return null;if(d<1e-4){nx=0;ny=-1;d=0}else{nx/=d;ny/=d}const pen=min-d;
  const onG=b.y>=GROUND-BR-1;
  if(onG&&ny>.2){nx=Math.abs(nx)<.15?p.dir:Math.sign(nx);ny=0}
  const wb=(nx<-.35&&b.x<=BR+1)||(nx>.35&&b.x>=W-BR-1);
  if(wb){p.x-=nx*pen;p.y=Math.min(GROUND,p.y-ny*pen)}else{b.x+=nx*pen;b.y=Math.min(GROUND-BR,b.y+ny*pen)}
  const pvx=clamp(p.vx,-600,600),pvy=clamp(p.vy,-1000,250),vn=(b.vx-pvx)*nx+(b.vy-pvy)*ny;if(vn<0){b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny}
  if(nx*p.dir<-.3){const s=Math.hypot(b.vx,b.vy);if(s>620){b.vx*=620/s;b.vy*=620/s}}return{nx,ny,vn}}
function touch(p,kind,str){M.lastTouch=p.side;if(!p.charged&&p.meter<1){p.meter=Math.min(.999,p.meter+.02)}
  if(p.charged&&(kind==='kick'||kind==='head')){launchSpecial(p);return}
  if(kind==='kick'){sfx('kick',clamp(str,.4,1.2));burst(M.ball.x,M.ball.y,'#fff',8,260)}else if(kind==='head'&&str>200)sfx('head',clamp(str/900,.3,1))}
function ballVsPlayer(p){
  const b=M.ball,s=b.sp,opp=s&&s.owner!==p.side,own=s&&s.owner===p.side;
  // active kick
  if(p.kickT>=.05&&p.kickT<=.2&&!p.hitDone){const sp=shoePts(p),dt=Math.min(Math.hypot(b.x-sp.toe.x,b.y-sp.toe.y),Math.hypot(b.x-sp.mid.x,b.y-sp.mid.y));
    if(dt<BR+38*p.k){p.hitDone=true;if(opp){endSpecial();sfx('block');floatText(p.x,p.y-220,'صدّها!','#fff');M.shake=Math.max(M.shake,8)}
      const prog=clamp((p.kickT-.06)/.1,0,1);let ang=.32+prog*.72;if(b.y<p.y-70*p.k)ang=.1+prog*.3;
      b.vx=p.dir*Math.cos(ang)*p.sht+p.vx*.3;b.vy=-Math.sin(ang)*p.sht+Math.min(0,p.vy)*.2;setExpr(p,'happy',.6);if(!own)touch(p,'kick',1);return}}
  // active header
  if(p.headT>=0&&p.headT<.2&&!p.hitDone){const h=headC(p);if(Math.hypot(b.x-h.x,b.y-h.y)<headR(p)+BR+24){p.hitDone=true;if(opp){endSpecial();sfx('block');floatText(p.x,p.y-220,'صدّها!','#fff')}
      b.vx=p.dir*p.sht*.78;b.vy=-(260+(b.y<h.y-20?260:0))+Math.min(0,p.vy)*.3;b.x=h.x+p.dir*(headR(p)+BR+2)*.8;setExpr(p,'happy',.6);if(!own)touch(p,'head',900);else sfx('head');return}}
  if(own&&s.t<.3)return;
  if(opp){if(s.type==='ghost')return;const h=headC(p),sp=shoePts(p),hit=Math.hypot(b.x-h.x,b.y-h.y)<BR+headR(p)||Math.hypot(b.x-sp.mid.x,b.y-sp.mid.y)<BR+26*p.k;
    if(['fire','bolt','tornado'].includes(s.type)||(s.type==='meteor'&&s.phase===1)){if(hit&&!s.hit){s.hit=true;stun(p,s.type==='bolt'?1.5:1.2,s.dir);M.shake=Math.max(M.shake,12);
        if(s.type==='bolt'){sfx('zap');burst(h.x,h.y,'#fff59a',26,500)}else{sfx('boom');burst(h.x,h.y,PCOL[s.type],26,500)}}if(hit)return}}
  const h=headC(p),r1=ballVsCircle(p,h.x,h.y,headR(p),.55);
  if(r1){if(r1.ny<-.25){const out=b.vx*r1.nx+b.vy*r1.ny,minOut=270+Math.max(0,-p.vy)*.45;if(out<minOut){b.vx+=(minOut-out)*r1.nx;b.vy+=(minOut-out)*r1.ny}if(!p.onGround)b.vx+=p.dir*170}
    if(!b.sp&&b.vx*p.dir<0&&r1.nx*p.dir>-.5)b.vx=p.dir*Math.max(Math.abs(b.vx)*.45,220);
    {const s1=Math.hypot(b.vx,b.vy);if(s1>1300){b.vx*=1300/s1;b.vy*=1300/s1}}
    if(s&&!own)endSpecial();touch(p,'head',-r1.vn)}
  let r2=null;if(p.kickT>=0){const sp=shoePts(p);r2=ballVsCircle(p,sp.mid.x,sp.mid.y,20*p.k,.35)}
  else r2=ballVsSeg(p,p.x-26*p.k,p.y-14*p.k,p.x+30*p.k,p.y-14*p.k,15*p.k,.35);
  const r3=ballVsSeg(p,p.x,p.y-24*p.k,p.x,headC(p).y,28*p.k,.3);
  if(r2||r3){const rr=r3||r2;if(!b.sp&&b.vx*p.dir<0&&rr.nx*p.dir>-.5)b.vx=p.dir*Math.max(Math.abs(b.vx)*.35,160);M.lastTouch=p.side;if(s&&!own)endSpecial();const cap=Math.abs(p.vx)+(b.vx*p.dir<0?120:260),sp2=Math.hypot(b.vx,b.vy);if(!b.sp&&sp2>cap&&b.y>GROUND-120){b.vx*=cap/sp2;b.vy*=cap/sp2}}
}
function ballStep(dt){
  const b=M.ball;if(b.sp)updateSpecial(b,dt);else{b.vy+=(M.bouncyT>0?1300:BALL_G)*dt;b.vx*=1-.18*dt}
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.vx*dt/BR;const rest=M.bouncyT>0?.94:.64;
  if(b.y>GROUND-BR){b.y=GROUND-BR;if(b.vy>0){if(b.vy>160){sfx('bounce',b.vy/2400);if(b.vy>700)for(let i=0;i<5;i++)M.parts.push(mkP(b.x,GROUND-2,rnd(-150,150),rnd(-200,-60),.4,'rgba(190,235,160,.85)',rnd(2,4),'dust'))}b.vy=-b.vy*rest;if(b.vy>-55)b.vy=0}
    b.vx*=1-(M.bouncyT>0?1.2:3.4)*dt;if(b.sp)specialHit('ground')}
  if(b.y<BR){b.y=BR;if(b.vy<0)b.vy=-b.vy*.8}
  const inNet=b.y>CROSS_Y;
  if(b.x<BR){b.x=BR;if(b.vx<0)b.vx=-b.vx*(inNet?.22:.75);if(b.sp)specialHit('wall')}
  if(b.x>W-BR){b.x=W-BR;if(b.vx>0)b.vx=-b.vx*(inNet?.22:.75);if(b.sp)specialHit('wall')}
  for(const bx of [[0,GOAL_W],[W-GOAL_W,W]]){const cx=clamp(b.x,bx[0],bx[1]);let nx=b.x-cx,ny=b.y-CROSS_Y;const d=Math.hypot(nx,ny),min=BR+8;
    if(d<min){if(d<1e-4){nx=0;ny=-1}else{nx/=d;ny/=d}b.x=cx+nx*min;b.y=CROSS_Y+ny*min;const vn=b.vx*nx+b.vy*ny;
      if(vn<0){b.vx-=1.65*vn*nx;b.vy-=1.65*vn*ny;if(-vn>380){sfx('post');M.shake=Math.max(M.shake,5);floatText(b.x,CROSS_Y-40,'العارضة!','#fff')}}
      if(b.sp)specialHit('bar');if(ny<-.6&&Math.abs(b.vy)<120)b.vx+=(bx[0]===0?1:-1)*500*dt}}
  for(const s of [0,1])if(M.walls[s]>0){const wx=s?W-GOAL_W-16:GOAL_W+16;if(b.y>GROUND-250-BR&&Math.abs(b.x-wx)<16+BR){const side=b.x<wx?-1:1;b.x=wx+side*(16+BR);if(Math.sign(b.vx)!==side){b.vx=-b.vx*.6;sfx('brick');if(b.sp)specialHit('brick')}}}
  for(const p of P)ballVsPlayer(p);
  const sp=Math.hypot(b.vx,b.vy);if(sp>2600){b.vx*=2600/sp;b.vy*=2600/sp}
}
function checkGoal(){const b=M.ball;if(M.state!=='play')return;if(b.x<GOAL_W-32&&b.y>CROSS_Y+6)goal(1);else if(b.x>W-GOAL_W+32&&b.y>CROSS_Y+6)goal(0)}
function goal(side){const p=P[side],o=P[1-side];p.score++;M.state='goal';M.goalT=0;M.slowT=.8;M.excite=1;setExpr(p,'happy',3.2);setExpr(o,'sad',3.2);endSpecial();
  banner('جووووول!',p.name,2.4,'#ffd23f',true);confetti(side?60:W-60,[p.c.team,'#ffd23f','#fff']);M.shake=Math.max(M.shake,14);sfx('goal');if(M.golden)M.pendingEnd=true;
  if(GAME.onGoal)GAME.onGoal(side)}
function endMatch(){M.state='end';M.endT=0;sfx('whistle3');const[a,b]=P;if(a.score!==b.score){const w=a.score>b.score?a:b,l=w===a?b:a;setExpr(w,'happy',99);setExpr(l,'sad',99)}banner('صفّارة النهاية','',1.6,'#fff')}

/* ---------------- items ---------------- */
function updItems(dt){
  if(M.state==='play'){M.itemT-=dt;if(M.itemT<=0&&M.items.length<1){const it=ITEMS[(Math.random()*ITEMS.length)|0];M.items.push({...it,x:rnd(W/2-220,W/2+220),y:rnd(250,360),t:0});M.itemT=rnd(10,16)}}
  const b=M.ball;for(let i=M.items.length-1;i>=0;i--){const it=M.items[i];it.t+=dt;if(it.t>13){M.items.splice(i,1);continue}const iy=it.y+Math.sin(it.t*3)*8;
    if(M.state==='play'&&M.lastTouch>=0&&Math.hypot(b.x-it.x,b.y-iy)<BR+28){applyItem(it,P[M.lastTouch]);M.items.splice(i,1)}}}
function applyItem(it,p){const o=P[1-p.side];sfx('pickup');burst(it.x,it.y,it.color,24,360);
  if(it.id==='big'){p.bigT=8;p.smallT=0}else if(it.id==='small'){o.smallT=8;o.bigT=0}else if(it.id==='speed')p.speedT=8;else if(it.id==='freeze'){o.frozen=2.2;sfx('freeze')}else if(it.id==='bouncy')M.bouncyT=8;else if(it.id==='meter')p.meter=1;
  const tg=(it.id==='small'||it.id==='freeze')?o:p,h=headC(tg);floatText(h.x,h.y-headR(tg)-30,it.label,it.color)}

/* ---------------- AI ---------------- */
function predict(T){const b=M.ball;let x=b.x,y=b.y,vx=b.vx,vy=b.vy;if(b.sp)return{x:x+vx*T,y};const st=1/60;for(let t=0;t<T;t+=st){vy+=BALL_G*st;x+=vx*st;y+=vy*st;if(y>GROUND-BR){y=GROUND-BR;vy=-vy*.64}if(x<BR){x=BR;vx=-vx*.6}if(x>W-BR){x=W-BR;vx=-vx*.6}}return{x,y}}
function aiUpd(p,dt){
  const ai=p.ai,d=ai.d,b=M.ball,dir=p.dir;ai.t-=dt;ai.jl-=dt;ai.kl-=dt;if(M.state!=='play'){p.hold.l=p.hold.r=false;return}
  const behind=(b.x-p.x)*dir<-10;
  if(ai.t<=0){ai.t=d.react*(.7+Math.random()*.6);const pr=predict(.18+d.react);let tx;
    const ownX=dir>0?0:W,home=ownX+dir*240,fromGoal=Math.abs(pr.x-ownX),engage=560+d.aggro*260;
    if(behind){const near=Math.abs(b.x-p.x)<190,flee=b.vx*dir<-150;
      if(flee){tx=ownX+dir*60;ai.hop=near&&b.y>GROUND-170}else if(near&&b.y>GROUND-160){tx=b.x-dir*100;ai.hop=true}else{tx=b.x-dir*80;ai.hop=false}
      if(Math.abs(b.x-ownX)<280&&b.y>CROSS_Y){tx=ownX+dir*60;ai.hop=near}}
    else{ai.hop=false;const threat=b.vx*dir<-300;
      if(fromGoal>engage&&Math.hypot(b.vx,b.vy)>220)tx=lerp(home,pr.x,.18+d.aggro*.15);else if(threat&&(pr.x-p.x)*dir<0)tx=lerp(pr.x-dir*50,home,.45);else tx=pr.x-dir*(40+Math.random()*20)}
    tx+=(Math.random()*2-1)*d.err;ai.tx=clamp(tx,50,W-50);
    if(p.meter>=1&&!p.charged){const inst=['ice','quake','wall'].includes(p.c.power);
      if(inst){if(p.c.power==='wall'?(b.x-W/2)*dir<-100&&b.vx*dir<-200:((b.x-W/2)*dir<0||Math.random()<.25))press(p.side,'power')}
      else if(!behind&&Math.abs(b.x-p.x)<260&&Math.random()<.6)press(p.side,'power')}}
  const dx=ai.tx-p.x;p.hold.l=dx<-16;p.hold.r=dx>16;
  const h=headC(p),bdx=b.x-p.x;
  if(p.onGround&&ai.jl<=0){const high=b.y<h.y-10&&b.y>h.y-300,near=Math.abs(bdx+b.vx*.12)<100;if((high&&near&&b.vy>-500)||ai.hop){if(Math.random()<d.jump)press(p.side,'jump');ai.jl=.35}}
  const sp=shoePts(p),fwd=bdx*dir;
  if(ai.kl<=0&&fwd>-14&&fwd<170){const nearShoe=Math.hypot(b.x-sp.mid.x-dir*30,b.y-sp.mid.y)<BR+60,nearHead=Math.abs(b.y-h.y)<headR(p)+50&&fwd<headR(p)+BR+70;
    if(nearShoe||nearHead){if(Math.random()<d.kick)press(p.side,'act');ai.kl=.3}}
  if(b.sp&&b.sp.owner!==p.side&&bdx*dir>0&&Math.abs(bdx)<170&&ai.kl<=0){if(Math.random()<d.block)press(p.side,'act');ai.kl=.4}
}

/* ---------------- step ---------------- */
function step(dt){
  M.t+=dt;for(const p of P)if(p.ai)aiUpd(p,dt);for(const p of P)updPlayer(p,dt);playersCollide();
  if(M.state!=='end'){ballStep(dt/2);ballStep(dt/2)}else ballStep(dt);
  const b=M.ball;if(b.sp||Math.hypot(b.vx,b.vy)>1100){b.trail.push({x:b.x,y:b.y});if(b.trail.length>12)b.trail.shift()}else if(b.trail.length)b.trail.shift();
  checkGoal();updItems(dt);M.bouncyT=Math.max(0,M.bouncyT-dt);M.walls=M.walls.map(w=>Math.max(0,w-dt));M.excite=Math.max(0,M.excite-dt*.35);
  if(M.waveT>0){M.waveT-=dt;M.wavePos+=dt*700}else if(M.state==='play'&&Math.random()<dt/25){M.waveT=3.2;M.wavePos=view.L-150}
  if(M.state==='play'){M.time-=dt;if(M.time<=10&&M.time>0){const s=Math.ceil(M.time);if(s!==M.tick){M.tick=s;sfx('tick')}}
    if(M.time<=0&&!M.golden){M.time=0;if(P[0].score!==P[1].score||M.cfg.allowDraw)endMatch();else{M.golden=true;banner('الهدف الذهبي!','اللي يجيب جون يكسب',2,'#ffd23f');sfx('whistle')}}}
  else if(M.state==='goal'){M.goalT+=dt;if(M.goalT>2.6){if(M.pendingEnd||(M.time<=0&&(P[0].score!==P[1].score||M.cfg.allowDraw)))endMatch();else kickoff(false)}}
  else if(M.state==='end'){M.endT+=dt;if(M.endT>1.7&&!M.ended){M.ended=true;if(GAME.onEnd)GAME.onEnd({score:[P[0].score,P[1].score]})}}
  updParts(dt);for(let i=M.floats.length-1;i>=0;i--){const f=M.floats[i];f.t+=dt;f.y-=40*dt;if(f.t>1.3)M.floats.splice(i,1)}
}

/* ---------------- render ---------------- */
function drawGoal(side,front,cx2){
  const ctx=cx2||window.__ctxMain;const s=side?-1:1,x0=side?W:0,px=x0+s*GOAL_W,bx=x0+s*(GOAL_W-38),by=CROSS_Y-34,gy=GROUND+16;
  if(!front){
    ctx.save();ctx.beginPath();ctx.moveTo(x0,by);ctx.lineTo(bx,by);ctx.lineTo(px,CROSS_Y);ctx.lineTo(px,gy);ctx.lineTo(x0,gy);ctx.closePath();
    const ng=ctx.createLinearGradient(0,by,0,gy);ng.addColorStop(0,'rgba(220,235,255,.16)');ng.addColorStop(1,'rgba(220,235,255,.05)');ctx.fillStyle=ng;ctx.fill();ctx.clip();
    ctx.strokeStyle='rgba(235,245,255,.45)';ctx.lineWidth=1.4;for(let i=-13;i<23;i++){const x=x0+s*i*13;ctx.beginPath();ctx.moveTo(x,by);ctx.lineTo(x+s*160,gy);ctx.moveTo(x,by);ctx.lineTo(x-s*160,gy);ctx.stroke()}
    const sh=ctx.createLinearGradient(x0,0,px,0);sh.addColorStop(0,'rgba(0,0,20,.35)');sh.addColorStop(1,'rgba(0,0,20,0)');ctx.fillStyle=sh;ctx.fillRect(Math.min(x0,px),by,GOAL_W,gy-by);
    ctx.restore();
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x0+s*GOAL_W/2,gy-4,GOAL_W*.6,10,0,0,TAU);ctx.fill();
    ctx.lineCap='round';ctx.strokeStyle='#8f9bb0';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x0,by);ctx.lineTo(bx,by);ctx.lineTo(bx,gy-14);ctx.stroke();
    ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(bx,gy-14);ctx.lineTo(px,gy);ctx.stroke();
  }else{
    ctx.lineCap='round';ctx.lineJoin='round';const path=()=>{ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(px,CROSS_Y);ctx.lineTo(px,gy);ctx.moveTo(px,CROSS_Y);ctx.lineTo(x0-s*4,CROSS_Y)};
    path();ctx.strokeStyle='#1b2030';ctx.lineWidth=19;ctx.stroke();path();ctx.strokeStyle='#d9dee8';ctx.lineWidth=13;ctx.stroke();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(px-s*2.5,CROSS_Y+4);ctx.lineTo(px-s*2.5,gy-2);ctx.moveTo(px-s*4,CROSS_Y-3);ctx.lineTo(x0,CROSS_Y-3);ctx.stroke();
    ctx.fillStyle='#1b2030';ctx.beginPath();ctx.ellipse(px,gy,11,4,0,0,TAU);ctx.fill();ctx.lineCap='butt'}
}
function drawWall(side){const t=M.walls[side];if(t<=0)return;const wx=side?W-GOAL_W-16:GOAL_W+16,top=GROUND-250,rise=Math.min(1,(5-t)*5);
  ctx.save();ctx.globalAlpha=t<.6?t/.6:1;const h=250*rise;ctx.fillStyle='#b65f3a';ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.fillRect(wx-16,GROUND-h,32,h);
  ctx.strokeStyle='rgba(60,25,10,.7)';ctx.lineWidth=2;for(let y=GROUND;y>GROUND-h;y-=20){ctx.beginPath();ctx.moveTo(wx-16,y);ctx.lineTo(wx+16,y);ctx.stroke();const o=((GROUND-y)/20)%2?0:12;ctx.beginPath();ctx.moveTo(wx-4+o-6,y);ctx.lineTo(wx-4+o-6,y-20);ctx.stroke()}
  ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.strokeRect(wx-16,GROUND-h,32,h);ctx.restore()}
function drawPlayer(p){
  const b=M.ball,h=headC(p);
  const k=clamp(1-(GROUND-p.y)/450,.35,1);ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(p.x,GROUND+6,54*k*p.k,10*k,0,0,TAU);ctx.fill();
  if(p.charged){const col=PCOL[p.c.power],pul=.55+Math.sin(M.t*10)*.2,g=ctx.createRadialGradient(h.x,h.y,headR(p)*.6,h.x,h.y,headR(p)*2.2);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.globalAlpha=pul;ctx.fillStyle=g;ctx.fillRect(h.x-headR(p)*2.3,h.y-headR(p)*2.3,headR(p)*4.6,headR(p)*4.6);ctx.globalAlpha=1;if(Math.random()<.3)M.parts.push(mkP(h.x+rnd(-50,50),h.y+rnd(-50,70),0,-120,.5,col,rnd(3,5),'flame'))}
  const moving=p.onGround&&Math.abs(p.vx)>40,ph=p.walk,ka=kickAnim(p),ha=headAnim(p);
  const bob=moving?-Math.abs(Math.sin(ph))*22:Math.sin(M.t*2.4+p.side)*3;
  let lean=(moving?.07*Math.sign(p.vx)*p.dir:0)+ha.lean+(p.kickT>=0?-.08:0);if(p.stunned>0)lean+=Math.sin(M.t*12)*.12;
  let expr=p.expr;if(p.stunned>0)expr='dizzy';else if(p.frozen>0)expr='frozen';
  const lx=(b.x-h.x)*p.dir,ly=b.y-h.y,ll=Math.hypot(lx,ly)||1;
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.dir*S*p.k,S*p.k);ctx.translate(-270,-480);
  ART.drawChar(ctx,p.c,p.look,{lean,sx:1-p.squash*.9,sy:1+p.squash,hx:ha.hx,hy:bob+ha.hy,
    shoeX:ka.x+(moving?Math.sin(ph)*34:(p.onGround?0:16)),shoeY:ka.y+(moving?-Math.max(0,Math.cos(ph))*16:(p.onGround?0:-10)),shoeRot:ka.r+(moving?Math.sin(ph)*.12:(p.onGround?0:-.25)),
    expr,look:{x:lx/ll,y:ly/ll},blink:p.blink>0});
  ctx.restore();
  if(p.frozen>0){const top=h.y-headR(p)-12;ctx.fillStyle='rgba(170,225,255,.42)';ctx.strokeStyle='rgba(235,250,255,.95)';ctx.lineWidth=3;rr(ctx,p.x-headR(p)-14,top,2*headR(p)+28,p.y-top+6,14);ctx.fill();ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.moveTo(p.x-headR(p),top+18);ctx.lineTo(p.x-headR(p)+26,top+6);ctx.stroke()}
  if(p.stunned>0){ctx.fillStyle='#ffe14d';for(let i=0;i<3;i++){const a=M.t*6+i*TAU/3;star(ctx,h.x+Math.cos(a)*headR(p)*.8,h.y-headR(p)-10+Math.sin(a)*9,9,a)}}
  if(p.speedT>0&&Math.abs(p.vx)>200){ctx.strokeStyle='rgba(125,255,207,.6)';ctx.lineWidth=3;for(let i=0;i<3;i++){const yy=p.y-30-i*40;ctx.beginPath();ctx.moveTo(p.x-Math.sign(p.vx)*50,yy);ctx.lineTo(p.x-Math.sign(p.vx)*(85+i*10),yy);ctx.stroke()}}
}
function pent(x,y,r,a){ctx.beginPath();for(let i=0;i<5;i++){const t=a+i*TAU/5-Math.PI/2;ctx.lineTo(x+Math.cos(t)*r,y+Math.sin(t)*r)}ctx.closePath();ctx.fill()}
function drawBall(){const b=M.ball,s=b.sp,col=s?PCOL[s.type]:null;
  const k=clamp(1-(GROUND-b.y)/500,.25,1);ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(b.x,GROUND+5,22*k,6*k,0,0,TAU);ctx.fill();
  for(let i=0;i<b.trail.length;i++){const t=b.trail[i],a=i/b.trail.length;ctx.globalAlpha=a*.35;ctx.fillStyle=col||'#fff';ctx.beginPath();ctx.arc(t.x,t.y,BR*(.5+a*.5),0,TAU);ctx.fill()}ctx.globalAlpha=1;
  if(s){const g=ctx.createRadialGradient(b.x,b.y,BR*.6,b.x,b.y,BR*3);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=.7;ctx.fillStyle=g;ctx.fillRect(b.x-BR*3,b.y-BR*3,BR*6,BR*6);ctx.globalAlpha=1}
  if(s&&s.type==='ghost')ctx.globalAlpha=.45;
  ctx.save();ctx.translate(b.x,b.y);ctx.beginPath();ctx.arc(0,0,BR,0,TAU);ctx.fillStyle='#fbfbf6';ctx.fill();ctx.save();ctx.clip();ctx.rotate(b.rot);ctx.fillStyle='#1d1b22';pent(0,0,BR*.38,0);
  for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;pent(Math.cos(a)*BR*.95,Math.sin(a)*BR*.95,BR*.34,a+Math.PI/5)}ctx.restore();
  const g=ctx.createRadialGradient(-BR*.35,-BR*.4,2,0,0,BR);g.addColorStop(0,'rgba(255,255,255,.6)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.32)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,BR,0,TAU);ctx.fill();
  if(s&&s.type!=='ghost'){ctx.fillStyle=col;ctx.globalAlpha=.45;ctx.fill();ctx.globalAlpha=1}ctx.lineWidth=2.6;ctx.strokeStyle=INK;ctx.stroke();ctx.restore();ctx.globalAlpha=1}
function drawItems(){for(const it of M.items){const y=it.y+Math.sin(it.t*3)*8;ctx.globalAlpha=it.t>11?(Math.sin(it.t*20)>0?1:.3):1;
  const g=ctx.createRadialGradient(it.x-9,y-9,4,it.x,y,30);g.addColorStop(0,'#fff');g.addColorStop(.35,it.color);g.addColorStop(1,'rgba(0,0,0,.35)');
  ctx.fillStyle=it.color;ctx.beginPath();ctx.arc(it.x,y,28,0,TAU);ctx.fill();ctx.fillStyle=g;ctx.fill();ctx.lineWidth=3.5;ctx.strokeStyle='#fff';ctx.stroke();
  txt(it.icon,it.x,y+2,34,INK);txt(it.label,it.x,y+46,20,'#fff',INK,5);ctx.globalAlpha=1}}
function txt(s,x,y,size,fill,stroke,sw){ctx.font=size+'px Lalezar, Cairo, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=sw||size*.18;ctx.strokeText(s,x,y)}ctx.fillStyle=fill;ctx.fillText(s,x,y)}
let avatars=[null,null];
function makeAvatars(){avatars=P.map(p=>{const c=document.createElement('canvas');c.width=c.height=120;const x=c.getContext('2d');x.save();x.beginPath();x.arc(60,60,58,0,TAU);x.fillStyle=p.c.team;x.fill();x.clip();ART.portrait(x,p.c,p.look,64,150,.38,p.dir,'normal');x.restore();x.lineWidth=5;x.strokeStyle='#fff';x.beginPath();x.arc(60,60,56,0,TAU);x.stroke();return c})}
function para(c,x,y,w,h,sk){c.beginPath();c.moveTo(x+sk,y);c.lineTo(x+w,y);c.lineTo(x+w-sk,y+h);c.lineTo(x,y+h);c.closePath()}
function drawHUD(){
  hudTf(ctx);const cx=640,y=6;
  for(const p of P){const left=p.side===0,col=p.c.team,bw=250,bh=50,bx=left?cx-150-bw:cx+150,by=y+10;
    ctx.save();if(left){para(ctx,bx,by,bw,bh,-24)}else para(ctx,bx,by,bw,bh,24);
    let g=ctx.createLinearGradient(0,by,0,by+bh);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=col;ctx.fill();ctx.fillStyle=g;ctx.fill();
    ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.stroke();ctx.clip();ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(bx-30,by,bw+60,bh*.42);ctx.restore();
    txt(p.name,bx+bw/2+(left?12:-12),by+bh/2+2,30,'#fff','rgba(0,0,0,.55)',6);
    const ax=left?bx-18:bx+bw+18,ay=by+bh/2;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ax,ay,36,0,TAU);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.arc(ax,ay,32,0,TAU);ctx.fill();
    if(!avatars[p.side])makeAvatars();if(avatars[p.side])ctx.drawImage(avatars[p.side],ax-30,ay-30,60,60);
    const mw=200,mx=left?bx+bw-mw-8:bx+8,my=by+bh+8,pc=PCOL[p.c.power],m=p.charged?1:p.meter;
    ctx.fillStyle='rgba(4,8,24,.85)';rr(ctx,mx,my,mw,12,6);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.5;ctx.stroke();
    if(m>.02){const fw=mw*m;ctx.fillStyle=(m>=1&&Math.sin(M.t*10)>0)?'#fff':pc;rr(ctx,left?mx+mw-fw:mx,my,fw,12,6);ctx.fill()}}
  let g=ctx.createLinearGradient(0,y,0,y+78);g.addColorStop(0,'#33406a');g.addColorStop(.45,'#161d38');g.addColorStop(1,'#0a0f22');
  ctx.fillStyle=g;rr(ctx,cx-146,y,292,78,18);ctx.fill();ctx.lineWidth=3.5;ctx.strokeStyle='#ffcf3a';ctx.stroke();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,255,255,.25)';rr(ctx,cx-140,y+5,280,68,14);ctx.stroke();
  for(const [i,sx] of [[0,cx-132],[1,cx+56]]){ctx.fillStyle='#03060e';rr(ctx,sx,y+12,76,54,10);ctx.fill();const lg=ctx.createRadialGradient(sx+38,y+39,4,sx+38,y+39,46);lg.addColorStop(0,'rgba(255,190,40,.28)');lg.addColorStop(1,'rgba(255,190,40,0)');ctx.fillStyle=lg;ctx.fill();
    ctx.font='900 50px Cairo, sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';const mt=ctx.measureText('8'),dy=(mt.actualBoundingBoxAscent-mt.actualBoundingBoxDescent)/2;
    ctx.lineJoin='round';ctx.strokeStyle='rgba(255,170,0,.35)';ctx.lineWidth=8;ctx.strokeText(String(P[i].score),sx+38,y+39+dy);ctx.fillStyle='#ffd84a';ctx.fillText(String(P[i].score),sx+38,y+39+dy)}
  let ts;if(M.golden)ts='ذهبي';else{const t=Math.max(0,Math.ceil(M.time));ts=String(t)}
  const urgent=!M.golden&&M.time<=10&&M.state==='play';txt(ts,cx,y+40,M.golden?26:34,M.golden?'#ffcf3a':urgent?(Math.sin(M.t*12)>0?'#ff4d5a':'#fff'):'#fff');
  if(M.bouncyT>0)txt('كورة نطاطة',cx,y+104,24,'#c3f73a',INK,6);
}
function drawBanners(dt){const cy=Math.max(160,(view.avail*.46)/hud.s);for(let i=M.banners.length-1;i>=0;i--){const bn=M.banners[i];bn.t+=dt;if(bn.t>bn.dur){M.banners.splice(i,1);continue}
  const k=Math.min(1,bn.t/.35),s=1+2.70158*Math.pow(k-1,3)+1.70158*Math.pow(k-1,2),a=Math.min(1,(bn.dur-bn.t)/.3);
  ctx.save();ctx.globalAlpha=a;ctx.translate(640,cy);
  if(bn.big){ctx.save();ctx.rotate(bn.t*.6);for(let r=0;r<14;r++){ctx.rotate(TAU/14);const rg=ctx.createLinearGradient(0,0,0,-520);rg.addColorStop(0,'rgba(255,220,90,.35)');rg.addColorStop(1,'rgba(255,220,90,0)');ctx.fillStyle=rg;ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(14,0);ctx.lineTo(70,-520);ctx.lineTo(-70,-520);ctx.fill()}ctx.restore()}
  ctx.scale(s,s);ctx.rotate(bn.big?Math.sin(bn.t*6)*.03-.04:0);
  if(bn.big){txt(bn.text,0,12,170,'#3a1200','#3a1200',34);const g=ctx.createLinearGradient(0,-80,0,80);g.addColorStop(0,'#fff6b0');g.addColorStop(.45,'#ffc21a');g.addColorStop(1,'#ff6a00');txt(bn.text,0,0,170,'#000','#7a2a00',22);ctx.font='170px Lalezar, Cairo, sans-serif';ctx.fillStyle=g;ctx.fillText(bn.text,0,0)}
  else txt(bn.text,0,0,78,bn.color,INK,14);if(bn.sub)txt(bn.sub,0,bn.big?118:64,bn.big?50:32,'#fff',INK,10);ctx.restore()}}
let last=0,acc=0,T=0;
function frame(now){const rdt=Math.min(.05,(now-last)/1000);last=now;T+=rdt;
  if(M&&!M.paused){M.slowT=Math.max(0,M.slowT-rdt);acc+=rdt*(M.slowT>0?.35:1);let n=0;while(acc>=STEP&&n<12){step(STEP);acc-=STEP;n++}M.shake=Math.max(0,M.shake-rdt*30)}
  render(rdt);crowdAudio();if(GAME.onFrame)GAME.onFrame();requestAnimationFrame(frame)}
function render(rdt){
  ctx.setTransform(1,0,0,1,0,0);if(bg)ctx.drawImage(bg,0,0);
  const sh=M&&!reduceMotion?M.shake:0;worldTf(ctx,rnd(-sh,sh)*.6,rnd(-sh,sh)*.6);
  drawCrowd(T,M?M.excite:0,M&&M.waveT>0?M.wavePos:null);
  if(!M)return;
  drawWall(0);drawWall(1);drawItems();
  const order=P[0].y<P[1].y?[1,0]:[0,1];for(const i of order)drawPlayer(P[i]);
  drawBall();drawGoal(0,true);drawGoal(1,true);drawParts();
  for(const f of M.floats){ctx.globalAlpha=Math.min(1,(1.3-f.t)/.3);txt(f.text,f.x,f.y,32,f.color,INK,7)}ctx.globalAlpha=1;
  if(!M.attract){drawHUD();drawBanners(M.paused?0:rdt)}
}
function crowdAudio(){if(!AU.ctx||!AU.crowdG)return;let lv=0;if(M&&!M.attract&&AU.on&&!M.paused){const b=M.ball,prox=Math.max(0,1-Math.min(b.x,W-b.x)/380);lv=.05+.1*prox+.32*M.excite}
  const t=AU.ctx.currentTime;AU.crowdG.gain.setTargetAtTime(lv,t,.25);AU.crowdF.frequency.setTargetAtTime(600+900*(M?M.excite:0),t,.3)}
function pause(v){if(M)M.paused=v}
const DIFFS={easy:{react:.3,speed:.74,err:70,jump:.42,kick:.45,aggro:.2,block:.12},mid:{react:.13,speed:.93,err:26,jump:.8,kick:.8,aggro:.6,block:.5},hard:{react:.06,speed:1,err:9,jump:.96,kick:.96,aggro:.88,block:.85}};
function diffAt(t){const a=DIFFS.easy,b=t<.5?DIFFS.mid:DIFFS.hard,k=t<.5?t*2:(t-.5)*2,A=t<.5?a:DIFFS.mid,o={};for(const key in a)o[key]=lerp(A[key],b[key],k);return o}
const GAME={W,H,setDeck,init,start,stop,press,hold,pause,auInit,uiSound,coinSound,setSound,DIFFS,diffAt,get match(){return M},get players(){return P},PCOL,_step:step,_STEP:STEP,onEnd:null,onGoal:null,onFrame:null};
return GAME;
})();
