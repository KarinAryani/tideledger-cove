// Tideledger Cove — cast, fight, and ledger the dawn catch.
// Aim + power casting, depth zones, bite timing, a tension fight, baits, a shop,
// quests, weather, a day clock and a ledger that shows what the day was worth.
import { SPECIES, BAITS, UPGRADES, UPGRADE_COST, WEATHERS, QUEST_POOL, ZONES, RARITY_COLOR, ANGLER_QUIPS } from './data.js';
import { drawScene, drawFish, rr, W, H, PANEL_X } from './art.js';
import { Sound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

// seeded RNG (?seed=anything replays a day)
function hashSeed(s){ let h=2166136261; for(const ch of String(s)){ h^=ch.codePointAt(0); h=Math.imul(h,16777619);} return h>>>0; }
let rngState = hashSeed(params.get('seed') ?? 'tideledger');
function rnd(){ rngState|=0; rngState=rngState+0x6D2B79F5|0; let t=Math.imul(rngState^rngState>>>15,1|rngState);
  t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }
const rand=(a,b)=>a+rnd()*(b-a), pick=arr=>arr[Math.floor(rnd()*arr.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;

const sound = new Sound();
const g = {
  t:0, phase:'idle', paused:false, help:!SHOT, muted:false,
  dayNum:1, dayTime:0, dayT:0.05, weather:WEATHERS[0], weatherIn:45,
  aimAngle:-0.62, power:0, powerDir:1, rodBend:0.12, reeling:false, holding:false,
  lure:{x:0,y:0}, castFrom:null, castTo:null, castT:0, castPreview:null,
  bobber:{x:640,y:430}, biteIn:0, biteT:0, nibbleIn:2, zone:1,
  fight:null, caughtCard:null, caughtT:0,
  coins:120, baitIdx:1, bait:BAITS[1], tab:'ledger',
  upgrades:{rod:0,line:0,lure:0,boat:0},
  creel:[], log:[], collection:new Set(), quests:[],
  catchesToday:0, earnedToday:0, streak:0, bestStreak:0, perfects:0,
  rareToday:0, deepToday:0, heaviest:0, totalCatches:0, bestDay:0, questsDoneToday:0,
  particles:[], toasts:[], buttons:[], mouse:{x:640,y:300}, quip:pick(ANGLER_QUIPS),
  daySummary:null, message:'', messageT:0,
};
const dayLen = ()=> 175 + g.upgrades.boat*18;
const creelValue = ()=> g.creel.reduce((s,c)=>s+c.value,0);

function save(){
  if(SHOT) return;
  try{ localStorage.setItem('tideledger-cove-v1', JSON.stringify({
    coins:g.coins, upgrades:g.upgrades, collection:[...g.collection],
    totalCatches:g.totalCatches, bestDay:g.bestDay, dayNum:g.dayNum })); }catch(e){}
}
function load(){
  if(SHOT) return;
  try{ const s=JSON.parse(localStorage.getItem('tideledger-cove-v1')||'null'); if(!s) return;
    g.coins=s.coins??g.coins; Object.assign(g.upgrades,s.upgrades||{});
    g.collection=new Set(s.collection||[]); g.totalCatches=s.totalCatches||0;
    g.bestDay=s.bestDay||0; g.dayNum=s.dayNum||1;
  }catch(e){}
}
function toast(text,col='#ffe9b8'){ g.toasts.push({text,col,t:3.4}); if(g.toasts.length>4) g.toasts.shift(); }
function say(text){ statusEl.textContent=text; }
function burst(x,y,n,col,spread=190,up=-160){
  for(let i=0;i<n;i++) g.particles.push({x,y,vx:rand(-spread,spread),vy:rand(up,up*0.15),
    life:rand(0.4,1.0),max:1,size:rand(1.6,4.2),col,grav:520});
}
function newQuests(){
  const pool=[...QUEST_POOL], qs=[];
  for(let i=0;i<3;i++) qs.push({...pool.splice(Math.floor(rnd()*pool.length),1)[0],done:false});
  g.quests=qs;
}
function metric(id){ return {catches:g.catchesToday,earned:g.earnedToday,rare:g.rareToday,
  heaviest:g.heaviest,bestStreak:g.bestStreak,deep:g.deepToday,perfects:g.perfects}[id]||0; }
function checkQuests(){
  for(const q of g.quests){
    if(!q.done && metric(q.metric)>=q.goal){
      q.done=true; g.questsDoneToday++; g.coins+=q.reward;
      toast(`Quest done: ${q.text}  +${q.reward} coins`,'#9fe8a8'); sound.quest();
    }
  }
}
function startDay(){
  g.dayTime=0; g.dayT=0.02; g.catchesToday=0; g.earnedToday=0; g.streak=0;
  g.perfects=0; g.rareToday=0; g.deepToday=0; g.heaviest=0; g.questsDoneToday=0;
  g.log=[]; g.phase='idle'; g.fight=null; g.daySummary=null;
  g.weather=pick(WEATHERS); g.weatherIn=rand(38,60); g.quip=pick(ANGLER_QUIPS);
  newQuests();
}
function endDay(){
  const sold=creelValue(); g.coins+=sold; g.creel=[];
  g.bestDay=Math.max(g.bestDay,g.earnedToday);
  g.daySummary={day:g.dayNum,catches:g.catchesToday,earned:g.earnedToday,sold,
    heaviest:g.heaviest,quests:g.questsDoneToday,coins:g.coins};
  g.phase='dayEnd'; g.fight=null; save(); sound.fanfare(false);
  say(`Day ${g.dayNum} ledger: ${g.catchesToday} fish worth ${g.earnedToday} coins.`);
}

// ---------- casting ----------
function landingFor(power,aim){
  const x=clamp(405+power*(375+g.upgrades.boat*32)+(-aim-0.55)*130,412,902);
  const y=clamp(338+(x-412)*0.37,342,522);
  return {x,y};
}
function zoneOf(x){ return x<505?0:x<648?1:x<792?2:3; }
function beginCharge(){ if(g.phase!=='idle')return; g.phase='charge'; g.power=0; g.powerDir=1; g.help=false; }
function releaseCast(){
  if(g.phase!=='charge')return;
  const to=landingFor(g.power,g.aimAngle);
  g.castFrom={...(g._dangle||{x:430,y:300})}; g.castTo=to; g.castT=0; g.phase='casting';
  g.zone=zoneOf(to.x); sound.cast();
}
function landLure(){
  g.bobber={...g.castTo}; g.phase='waiting';
  const lureBonus=1+g.upgrades.lure*0.14;
  g.biteIn=rand(2.4,6.8)/(g.bait.bite*lureBonus*g.weather.bite);
  g.nibbleIn=rand(0.8,1.8);
  burst(g.bobber.x,g.bobber.y,16,'#dff4ff',90,-130); sound.splash(false);
  toast(`Cast into the ${ZONES[g.zone]} — watch the bobber…`);
}
function rollSpecies(){
  const rareBoost=g.bait.rare*g.weather.rare*(1+g.upgrades.lure*0.22);
  const weights=SPECIES.map(sp=>{
    let w=1;
    const dz=Math.abs(sp.zone-g.zone);
    w*= dz===0?3.2:dz===1?0.85:0.16;
    if(sp.rarity==='Common') w*=3.4;
    if(sp.rarity==='Uncommon') w*=1.7;
    if(sp.rarity==='Rare') w*=0.62*rareBoost;
    if(sp.rarity==='Epic') w*=0.22*rareBoost;
    if(sp.rarity==='Legendary') w*=0.045*rareBoost*(g.zone===3?2.2:0.4);
    if(sp.rarity==='Junk') w*=g.zone===0?0.5:0.06;
    if(sp.zone===3 && g.upgrades.boat===0 && g.zone<3) w*=0.3;
    return w;
  });
  let sum=weights.reduce((a,b)=>a+b,0), r=rnd()*sum;
  for(let i=0;i<SPECIES.length;i++){ r-=weights[i]; if(r<=0) return SPECIES[i]; }
  return SPECIES[0];
}
function hook(){
  if(g.phase!=='bite')return;
  const perfect=g.biteT<0.30;
  const sp=rollSpecies();
  const wNorm=Math.pow(rnd(),1.35);
  const weight=+(sp.w[0]+wNorm*(sp.w[1]-sp.w[0])).toFixed(2);
  let value=Math.round(sp.val*(0.65+wNorm*1.15));
  if(perfect) value=Math.round(value*1.25);
  const stamina=sp.fight*(0.75+wNorm*0.85);
  g.fight={sp,weight,wNorm,value,perfect,stamina,progress:perfect?0.30:0.18,tension:0.48,
    x:g.bobber.x,y:g.bobber.y,surfaceY:g.bobber.y,angle:-0.4,
    len:clamp(74+wNorm*105+(sp.rarity==='Legendary'?46:0),70,215),
    surgeIn:rand(1.6,2.8),surging:0,leap:0,zone:g.zone};
  g.phase='fight'; sound.hook();
  burst(g.bobber.x,g.bobber.y,30,'#eaf8ff',150,-230);
  toast(perfect?'PERFECT HOOK! +25% value':'Hooked! Keep tension in the green!',perfect?'#ffd75e':'#bfe8ff');
  say(`Hooked a ${sp.name}. Reel while keeping tension in the green zone.`);
}
function escape(reason){
  const sp=g.fight?.sp; g.fight=null; g.phase='idle'; g.streak=0; g.reeling=false;
  toast(reason,'#ffb0a0'); if(reason.includes('snap')) sound.snap(); else sound.splash(true);
  say(sp?`The ${sp.name} escaped.`:'It escaped.');
}
function landFish(){
  const f=g.fight; g.fight=null; g.reeling=false;
  g.streak++; g.bestStreak=Math.max(g.bestStreak,g.streak);
  let bonus=0;
  if(g.streak>=3){ bonus=Math.round(f.value*0.1*(g.streak-2)); }
  const entry={sp:f.sp,weight:f.weight,value:f.value+bonus,perfect:f.perfect,zone:f.zone,
    when:clockLabel()};
  g.creel.push(entry); g.log.unshift(entry);
  g.catchesToday++; g.totalCatches++; g.earnedToday+=entry.value;
  g.heaviest=Math.max(g.heaviest,f.weight);
  if(['Rare','Epic','Legendary'].includes(f.sp.rarity)) g.rareToday++;
  if(f.zone>=2) g.deepToday++;
  if(f.perfect) g.perfects++;
  const isNew=!g.collection.has(f.sp.id); g.collection.add(f.sp.id);
  g.caughtCard={...entry,bonus,isNew,streak:g.streak}; g.caughtT=0; g.phase='caught';
  burst(464,330,46,f.sp.rarity==='Legendary'?'#ffd75e':'#c8f0ff',240,-260);
  sound.fanfare(['Epic','Legendary'].includes(f.sp.rarity));
  say(`Caught ${f.sp.name}, ${f.weight} kilograms, worth ${entry.value} coins. Catch number ${g.catchesToday} today.`);
  checkQuests(); save();
}
function clockLabel(){
  const mins=5*60+Math.floor(g.dayT*13*60);
  return `${String(Math.floor(mins/60)).padStart(2,'0')}:${String(mins%60).padStart(2,'0')}`;
}
function sellCreel(){
  if(!g.creel.length){ toast('Creel is empty — land a fish first.'); return; }
  const v=creelValue(); g.coins+=v; g.creel=[]; sound.coin();
  toast(`Sold the creel for ${v} coins.`,'#ffd75e'); save();
}
function buyUpgrade(id){
  const lvl=g.upgrades[id];
  if(lvl>=4){ toast('Already the finest in the cove.'); return; }
  const cost=UPGRADE_COST[lvl+1];
  if(g.coins<cost){ toast(`Need ${cost} coins — sell fish or finish quests.`,'#ffb0a0'); return; }
  g.coins-=cost; g.upgrades[id]++; sound.coin();
  const u=UPGRADES.find(u=>u.id===id);
  toast(`${u.name}: ${u.tiers[g.upgrades[id]]} (−${cost})`,'#9fe8a8'); save();
}

// ---------- update ----------
function update(dt){
  g.t+=dt;
  for(const p of g.particles){ p.life-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=(p.grav||0)*dt; }
  g.particles=g.particles.filter(p=>p.life>0);
  for(const t of g.toasts) t.t-=dt;
  g.toasts=g.toasts.filter(t=>t.t>0);
  if(SHOT || g.paused) return;

  if(g.phase!=='dayEnd'){
    g.dayTime+=dt; g.dayT=clamp(g.dayTime/dayLen(),0,1);
    g.weatherIn-=dt;
    if(g.weatherIn<=0){ g.weather=pick(WEATHERS); g.weatherIn=rand(38,62);
      toast(`Weather turns: ${g.weather.name}`,'#bfe8ff'); }
    if(g.dayTime>=dayLen() && g.phase!=='fight' && g.phase!=='caught') endDay();
  }
  // rod bend easing toward phase target
  const bendTarget = g.phase==='fight' ? 0.35+g.fight.tension*0.65
    : g.phase==='charge' ? 0.25+g.power*0.55
    : g.phase==='bite' ? 0.55 : g.phase==='waiting' ? 0.22 : 0.12;
  g.rodBend=lerp(g.rodBend,bendTarget,1-Math.pow(0.001,dt));

  if(g.phase==='charge'){
    g.power+=g.powerDir*dt/0.95;
    if(g.power>=1){g.power=1;g.powerDir=-1;} if(g.power<=0){g.power=0;g.powerDir=1;}
    const to=landingFor(g.power,g.aimAngle), tip=g._tip||{x:440,y:290};
    g.castPreview={x:to.x,y:to.y,cx:(tip.x+to.x)/2,cy:Math.min(tip.y,to.y)-150-g.power*90};
  } else if(g.phase==='casting'){
    g.castT+=dt/0.85; const u=Math.min(1,g.castT);
    const a=g.castFrom,b=g.castTo,cx=(a.x+b.x)/2,cy=Math.min(a.y,b.y)-170;
    g.lure={x:(1-u)*(1-u)*a.x+2*(1-u)*u*cx+u*u*b.x, y:(1-u)*(1-u)*a.y+2*(1-u)*u*cy+u*u*b.y};
    if(u>=1) landLure();
  } else if(g.phase==='waiting'){
    g.biteIn-=dt; g.nibbleIn-=dt;
    if(g.nibbleIn<=0){ g.nibbleIn=rand(0.9,2.0);
      burst(g.bobber.x,g.bobber.y,4,'#dff4ff',40,-60); }
    if(g.biteIn<=0){ g.phase='bite'; g.biteT=0; sound.bite();
      burst(g.bobber.x,g.bobber.y,14,'#fff2c8',80,-140); }
  } else if(g.phase==='bite'){
    g.biteT+=dt;
    if(g.biteT>0.9){ g.phase='idle'; g.streak=0; toast('Too slow — it stole the bait!',' #ffb0a0'.trim()); }
  } else if(g.phase==='fight'){
    const f=g.fight;
    f.surgeIn-=dt;
    if(f.surgeIn<=0 && f.surging<=0){ f.surging=rand(0.8,1.5); f.surgeIn=rand(1.8,3.2);
      toast('It surges — ease off the reel!','#ffb0a0'); sound.creak(); }
    if(f.surging>0) f.surging-=dt;
    const surging=f.surging>0;
    const greenC=0.55, greenHalf=0.19+g.upgrades.rod*0.028;
    const inGreen=Math.abs(f.tension-greenC)<=greenHalf;
    if(g.reeling){
      f.tension+=dt*(surging?0.44:0.23)*(1.18-g.upgrades.line*0.11)*(0.8+f.stamina*0.22);
      f.progress+=dt*(inGreen?0.27:0.11)/f.stamina;
      if(Math.random()<dt*14) sound.reel();
      if(f.tension>0.86 && Math.random()<dt*6) sound.creak();
    } else {
      f.tension-=dt*0.46;
      f.progress-=dt*(surging?0.055:0.016)/f.stamina;
    }
    f.tension=clamp(f.tension,0,1.15);
    // fish position: drawn toward dock as progress grows, leaping in arcs
    f.leap+=dt*(surging?2.6:1.7);
    const leapH=Math.abs(Math.sin(f.leap))*(surging?118:74);
    f.x=lerp(856,486,f.progress)+Math.sin(g.t*2.1)*16;
    f.surfaceY=clamp(338+(f.x-412)*0.37,342,522);
    f.y=f.surfaceY-leapH-6;
    f.angle=clamp(Math.cos(f.leap)*-0.62,-0.85,0.85);
    if(leapH<8 && Math.random()<dt*8) burst(f.x,f.surfaceY,7,'#dff4ff',80,-120);
    if(f.tension>=1) escape('Line snap! Tension ran past the red.');
    else if(f.progress<=0) escape('It shook the hook and vanished.');
    else if(f.progress>=1) landFish();
  } else if(g.phase==='caught'){
    g.caughtT+=dt;
    if(g.caughtT>3.4){ g.phase = g.dayTime>=dayLen() ? 'idle' : 'idle';
      if(g.dayTime>=dayLen()) endDay(); }
  }
}

// ---------- UI drawing ----------
function chip(x,y,w,h,fill='rgba(10,28,44,.72)'){
  ctx.fillStyle=fill; rr(ctx,x,y,w,h,11); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.22)'; ctx.lineWidth=1.4; ctx.stroke();
}
function text(str,x,y,font='600 15px system-ui,sans-serif',col='#fff',align='left'){
  ctx.font=font; ctx.fillStyle=col; ctx.textAlign=align; ctx.fillText(str,x,y);
}
function button(x,y,w,h,label,action,opts={}){
  const hov=g.mouse.x>=x&&g.mouse.x<=x+w&&g.mouse.y>=y&&g.mouse.y<=y+h;
  ctx.fillStyle=opts.disabled?'rgba(70,85,100,.85)':hov?(opts.fill||'#e8a33d'):(opts.fill||'#c97f2a');
  rr(ctx,x,y,w,h,9); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=1.4; ctx.stroke();
  text(label,x+w/2,y+h/2+5,opts.font||'700 14px system-ui,sans-serif',opts.disabled?'#c8d4de':'#fff8ea','center');
  if(!opts.disabled) g.buttons.push({x,y,w,h,action});
}
function drawHUD(){
  // title chip
  chip(16,14,300,58);
  text('TIDELEDGER COVE',30,40,'700 23px Georgia,serif','#ffe9b8');
  text('cast · fight · ledger the dawn catch',30,60,'italic 13px Georgia,serif','#bfe0ea');
  // day clock
  chip(348,14,300,58);
  text(`DAY ${g.dayNum}   ${clockLabel()}`,366,38,'700 16px system-ui,sans-serif','#fff');
  text(g.weather.name,632,38,'600 13px system-ui,sans-serif','#bfe8ff','right');
  ctx.fillStyle='rgba(255,255,255,.18)'; rr(ctx,366,48,264,9,5); ctx.fill();
  const grad=ctx.createLinearGradient(366,0,630,0);
  grad.addColorStop(0,'#ffb37a'); grad.addColorStop(0.5,'#ffe98a'); grad.addColorStop(1,'#e87a9a');
  ctx.fillStyle=grad; rr(ctx,366,48,264*g.dayT,9,5); ctx.fill();
  ctx.fillStyle='#fff3c4'; ctx.beginPath();
  ctx.arc(366+264*g.dayT,52.5,7,0,7); ctx.fill();
  // coins / catches / streak
  chip(664,14,248,58);
  text(`🪙 ${g.coins}`,680,40,'700 19px system-ui,sans-serif','#ffd75e');
  text(`🐟 ${g.catchesToday} caught`,680,62,'600 13.5px system-ui,sans-serif','#dff2ea');
  text(g.streak>=2?`🔥 streak ×${g.streak}`:`creel ${creelValue()}c`,896,62,'700 13.5px system-ui,sans-serif',
    g.streak>=2?'#ffb37a':'#bfe0ea','right');
  // bottom-left bait selector + hints
  chip(16,640,430,64);
  text('BAIT  (Q/E)',30,662,'700 11px system-ui,sans-serif','#9fc8d8');
  BAITS.forEach((b,i)=>{
    const x=30+i*104, sel=i===g.baitIdx;
    ctx.fillStyle=sel?'rgba(255,215,94,.92)':'rgba(255,255,255,.12)';
    rr(ctx,x,668,96,26,8); ctx.fill();
    ctx.fillStyle=b.col; ctx.beginPath(); ctx.ellipse(x+14,681,7,4.4,0,0,7); ctx.fill();
    text(b.name,x+26,686,'700 12px system-ui,sans-serif',sel?'#4a3208':'#eaf4f8');
    g.buttons.push({x,y:668,w:96,h:26,action:()=>setBait(i)});
  });
  text('Mouse aim · hold/release cast · click hook · hold reel    P pause · M mute · H help',
    464,706,'600 12.5px system-ui,sans-serif','rgba(255,255,255,.85)','center');
  // context prompt / meters
  drawPrompt();
  // toasts
  g.toasts.forEach((t,i)=>{
    ctx.globalAlpha=clamp(t.t,0,1);
    chip(464-230,86+i*40,460,34,'rgba(10,28,44,.82)');
    text(t.text,464,108+i*40,'700 15px system-ui,sans-serif',t.col,'center');
    ctx.globalAlpha=1;
  });
}
function drawPrompt(){
  const cx=464;
  if(g.phase==='idle'){
    chip(cx-250,584,500,42,'rgba(10,28,44,.66)');
    text('Aim with the mouse — HOLD to charge, RELEASE to cast far',cx,611,
      '700 16.5px system-ui,sans-serif','#fff3d8','center');
  } else if(g.phase==='charge'){
    chip(cx-210,566,420,58,'rgba(10,28,44,.78)');
    text(`POWER ${Math.round(g.power*100)}%  →  ${ZONES[zoneOf(landingFor(g.power,g.aimAngle).x)]}`,
      cx,590,'700 15px system-ui,sans-serif','#ffe9b8','center');
    ctx.fillStyle='rgba(255,255,255,.18)'; rr(ctx,cx-180,598,360,13,7); ctx.fill();
    const grad=ctx.createLinearGradient(cx-180,0,cx+180,0);
    grad.addColorStop(0,'#7ed8a8'); grad.addColorStop(0.65,'#ffd75e'); grad.addColorStop(1,'#ff7a5e');
    ctx.fillStyle=grad; rr(ctx,cx-180,598,360*g.power,13,7); ctx.fill();
  } else if(g.phase==='waiting'){
    chip(cx-220,584,440,42,'rgba(10,28,44,.6)');
    text(`Waiting in the ${ZONES[g.zone]}…  ${g.bait.name} down, eyes on the bobber`,cx,611,
      '600 15.5px system-ui,sans-serif','#dff2ea','center');
  } else if(g.phase==='bite'){
    const s=1+Math.sin(g.t*18)*0.05;
    ctx.save(); ctx.translate(cx,600); ctx.scale(s,s);
    chip(-190,-26,380,52,'rgba(160,60,20,.88)');
    text('BITE!  CLICK / SPACE TO HOOK!',0,8,'800 21px system-ui,sans-serif','#fff3c4','center');
    ctx.restore();
  } else if(g.phase==='fight'&&g.fight){
    const f=g.fight;
    chip(cx-300,534,600,100,'rgba(10,28,44,.84)');
    text(`${f.sp.name}  ·  ${f.weight.toFixed(2)} kg`,cx-282,560,'700 17px Georgia,serif',
      RARITY_COLOR[f.sp.rarity]);
    text(f.surging>0?'⚠ SURGING — ease off!':g.reeling?'Reeling…':'Hold to reel',
      cx+282,560,'700 14px system-ui,sans-serif',f.surging>0?'#ffb0a0':'#bfe8ff','right');
    // tension meter with green zone
    const mx=cx-282,mw=564,my=584;
    const greenHalf=0.19+g.upgrades.rod*0.028;
    ctx.fillStyle='rgba(110,190,255,.55)'; rr(ctx,mx,my,mw*(0.55-greenHalf),16,8); ctx.fill();
    ctx.fillStyle='rgba(110,230,150,.85)';
    ctx.fillRect(mx+mw*(0.55-greenHalf),my,mw*greenHalf*2,16);
    ctx.fillStyle='rgba(255,190,80,.8)';
    ctx.fillRect(mx+mw*(0.55+greenHalf),my,mw*(0.9-(0.55+greenHalf)),16);
    ctx.fillStyle='rgba(255,90,70,.9)'; rr(ctx,mx+mw*0.9,my,mw*0.1,16,8); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=1.4; rr(ctx,mx,my,mw,16,8); ctx.stroke();
    const tx=mx+mw*clamp(f.tension,0,1);
    ctx.fillStyle='#fff'; ctx.beginPath();
    ctx.moveTo(tx,my-6); ctx.lineTo(tx-7,my-16); ctx.lineTo(tx+7,my-16); ctx.closePath(); ctx.fill();
    ctx.fillRect(tx-2,my-2,4,20);
    text('TENSION',mx,my+32,'700 10.5px system-ui,sans-serif','#9fc8d8');
    text('keep the needle in the green',cx,my+32,'italic 12px Georgia,serif','#cfe4ee','center');
    // progress (fish stamina)
    ctx.fillStyle='rgba(255,255,255,.14)'; rr(ctx,mx,my+38,mw,10,5); ctx.fill();
    const pg=ctx.createLinearGradient(mx,0,mx+mw,0);
    pg.addColorStop(0,'#5ec8e8'); pg.addColorStop(1,'#9fe8a8');
    ctx.fillStyle=pg; rr(ctx,mx,my+38,mw*clamp(f.progress,0,1),10,5); ctx.fill();
    text(`LANDED ${Math.round(clamp(f.progress,0,1)*100)}%`,mx+mw,my+32,'700 10.5px system-ui,sans-serif','#9fe8a8','right');
  }
}
function setBait(i){ g.baitIdx=i; g.bait=BAITS[i]; sound.ui();
  toast(`${g.bait.name}: ${g.bait.desc}`); }

// ---------- side panel ----------
function drawPanel(){
  const x=PANEL_X;
  const grad=ctx.createLinearGradient(x,0,W,0);
  grad.addColorStop(0,'#12314a'); grad.addColorStop(1,'#0b2236');
  ctx.fillStyle=grad; ctx.fillRect(x,0,W-x,H);
  ctx.fillStyle='#c9973f'; ctx.fillRect(x,0,4,H);
  text('⚓ THE LEDGER',x+22,38,'700 19px Georgia,serif','#ffe9b8');
  text(`“${g.quip}”`,x+22,58,'italic 12px Georgia,serif','#9fc8d8');
  const tabs=[['ledger','📖 Ledger'],['shop','🛒 Shop'],['quests','🎯 Quests']];
  tabs.forEach(([id,label],i)=>{
    const tx=x+18+i*108, sel=g.tab===id;
    ctx.fillStyle=sel?'#e8a33d':'rgba(255,255,255,.10)';
    rr(ctx,tx,72,100,34,9); ctx.fill();
    text(label,tx+50,94,'700 14px system-ui,sans-serif',sel?'#3a2606':'#dff2ea','center');
    g.buttons.push({x:tx,y:72,w:100,h:34,action:()=>{g.tab=id;sound.ui();}});
  });
  if(g.tab==='ledger') drawLedgerTab(x);
  else if(g.tab==='shop') drawShopTab(x);
  else drawQuestsTab(x);
}
function summaryStrip(x,y){
  chip(x+18,y,316,64,'rgba(255,255,255,.07)');
  text(`Today: ${g.catchesToday} fish · ${g.earnedToday}c ledgered`,x+34,y+26,
    '700 15px system-ui,sans-serif','#fff');
  text(`Creel ${creelValue()}c  ·  Coins ${g.coins}  ·  Best day ${g.bestDay}c`,
    x+34,y+50,'600 13px system-ui,sans-serif','#bfe0ea');
}
function drawLedgerTab(x){
  summaryStrip(x,118);
  text("TODAY'S CATCH — what the day is worth",x+22,212,'700 12px system-ui,sans-serif','#9fc8d8');
  if(!g.log.length){
    text('No fish yet. The page is blank,',x+34,248,'italic 15px Georgia,serif','#cfe4ee');
    text('the cove is generous. Cast!',x+34,272,'italic 15px Georgia,serif','#cfe4ee');
  }
  g.log.slice(0,7).forEach((e,i)=>{
    const y=226+i*56;
    ctx.fillStyle=i%2?'rgba(255,255,255,.045)':'rgba(255,255,255,.09)';
    rr(ctx,x+18,y,316,50,9); ctx.fill();
    drawFish(ctx,e.sp,x+62,y+25,64,0,g.t*6+i);
    text(e.sp.name,x+104,y+22,'700 14.5px system-ui,sans-serif',RARITY_COLOR[e.sp.rarity]);
    text(`${e.weight.toFixed(2)} kg · ${ZONES[e.zone]} · ${e.when}${e.perfect?' · ★ perfect':''}`,
      x+104,y+41,'600 11.5px system-ui,sans-serif','#a8c8d8');
    text(`${e.value}c`,x+318,y+31,'800 16px system-ui,sans-serif','#ffd75e','right');
  });
  const by=632;
  button(x+18,by,196,42,`Sell creel (${creelValue()}c)`,sellCreel,{disabled:!g.creel.length});
  button(x+224,by,110,42,'End day →',()=>{ if(g.phase!=='fight') endDay(); },
    {fill:'#33506b',disabled:g.phase==='dayEnd'});
  text(`Collection ${g.collection.size}/${SPECIES.length} species · ${g.totalCatches} lifetime catches`,
    x+22,700,'600 12px system-ui,sans-serif','#8fb4c6');
}
function drawShopTab(x){
  summaryStrip(x,118);
  text('HARBOR SHOP — spend the day well',x+22,212,'700 12px system-ui,sans-serif','#9fc8d8');
  UPGRADES.forEach((u,i)=>{
    const y=224+i*86, lvl=g.upgrades[u.id];
    ctx.fillStyle='rgba(255,255,255,.07)'; rr(ctx,x+18,y,316,78,10); ctx.fill();
    text(`${u.icon} ${u.name}`,x+34,y+26,'700 16px system-ui,sans-serif','#fff');
    text(u.tiers[lvl],x+34,y+47,'600 13px system-ui,sans-serif','#ffd75e');
    text(u.desc,x+34,y+66,'600 11.5px system-ui,sans-serif','#a8c8d8');
    for(let p=0;p<5;p++){
      ctx.fillStyle=p<=lvl?'#ffd75e':'rgba(255,255,255,.2)';
      ctx.beginPath(); ctx.arc(x+196+p*16,y+22,5.5,0,7); ctx.fill();
    }
    if(lvl>=4) text('MAX',x+322,y+58,'800 14px system-ui,sans-serif','#9fe8a8','right');
    else {
      const cost=UPGRADE_COST[lvl+1];
      button(x+232,y+38,90,32,`⬆ ${cost}c`,()=>buyUpgrade(u.id),
        {disabled:g.coins<cost,font:'700 13px system-ui,sans-serif'});
      text(u.tiers[lvl+1],x+318,y+34,'italic 10.5px Georgia,serif','#8fb4c6','right');
    }
  });
  button(x+18,578,316,44,`Sell creel for ${creelValue()} coins`,sellCreel,{disabled:!g.creel.length});
  text('Baits (Q/E): '+BAITS.map(b=>b.name).join(' · '),x+22,650,'600 12px system-ui,sans-serif','#8fb4c6');
  text('Rarer bait + deeper water = legendary odds.',x+22,672,'italic 12.5px Georgia,serif','#a8c8d8');
  text(`Coins ${g.coins} · sell before dusk, upgrade before dawn.`,x+22,700,'600 12px system-ui,sans-serif','#8fb4c6');
}
function drawQuestsTab(x){
  summaryStrip(x,118);
  text("TODAY'S QUESTS",x+22,212,'700 12px system-ui,sans-serif','#9fc8d8');
  g.quests.forEach((q,i)=>{
    const y=226+i*82, cur=Math.min(metric(q.metric),q.goal);
    ctx.fillStyle=q.done?'rgba(110,230,150,.14)':'rgba(255,255,255,.07)';
    rr(ctx,x+18,y,316,74,10); ctx.fill();
    text(q.done?'✅':'🎯',x+36,y+32,'16px system-ui,sans-serif','#fff');
    text(q.text,x+62,y+30,'700 14.5px system-ui,sans-serif',q.done?'#9fe8a8':'#fff');
    text(`reward ${q.reward}c`,x+318,y+30,'700 13px system-ui,sans-serif','#ffd75e','right');
    ctx.fillStyle='rgba(255,255,255,.15)'; rr(ctx,x+36,y+44,250,10,5); ctx.fill();
    ctx.fillStyle=q.done?'#6ee696':'#5ec8e8';
    rr(ctx,x+36,y+44,250*clamp(cur/q.goal,0,1),10,5); ctx.fill();
    text(`${q.metric==='heaviest'?cur.toFixed(1):Math.floor(cur)} / ${q.goal}`,x+322,y+54,
      '700 12px system-ui,sans-serif','#bfe0ea','right');
  });
  text(`SPECIES COLLECTION  ${g.collection.size}/${SPECIES.length}`,x+22,502,'700 12px system-ui,sans-serif','#9fc8d8');
  SPECIES.forEach((sp,i)=>{
    const cx=x+34+(i%2)*162, cy=518+Math.floor(i/2)*26, known=g.collection.has(sp.id);
    text(known?'●':'○',cx,cy,'12px system-ui,sans-serif',known?RARITY_COLOR[sp.rarity]:'#5c7484');
    text(known?sp.name:'? ? ?',cx+16,cy,'600 12.5px system-ui,sans-serif',known?'#eaf4f8':'#5c7484');
  });
  text(`Best streak ×${g.bestStreak} · perfect hooks ${g.perfects} · heaviest ${g.heaviest.toFixed(1)} kg`,
    x+22,700,'600 12px system-ui,sans-serif','#8fb4c6');
}

// ---------- overlays ----------
function parchment(x,y,w,h){
  ctx.fillStyle='rgba(8,20,34,.55)'; ctx.fillRect(0,0,PANEL_X,H);
  ctx.save(); ctx.shadowColor='rgba(0,0,0,.5)'; ctx.shadowBlur=34; ctx.shadowOffsetY=10;
  const grad=ctx.createLinearGradient(x,y,x,y+h);
  grad.addColorStop(0,'#fff6e0'); grad.addColorStop(1,'#f0dcb2');
  ctx.fillStyle=grad; rr(ctx,x,y,w,h,16); ctx.fill(); ctx.restore();
  ctx.strokeStyle='#c9973f'; ctx.lineWidth=3; rr(ctx,x,y,w,h,16); ctx.stroke();
  ctx.strokeStyle='rgba(160,110,50,.4)'; ctx.lineWidth=1.4; rr(ctx,x+9,y+9,w-18,h-18,12); ctx.stroke();
}
function drawCaughtCard(){
  const c=g.caughtCard; if(!c) return;
  const pop=clamp(g.caughtT/0.35,0,1), ease=1-Math.pow(1-pop,3);
  ctx.save(); ctx.translate(464,318); ctx.scale(0.8+0.2*ease,0.8+0.2*ease);
  ctx.translate(-464,-318);
  parchment(214,128,500,380);
  text(c.isNew?'✦ NEW SPECIES FOR THE LEDGER ✦':'✦ LANDED & LEDGERED ✦',464,168,
    '700 13px system-ui,sans-serif','#a8762a','center');
  // water disc behind fish
  const wg=ctx.createRadialGradient(464,262,10,464,262,150);
  wg.addColorStop(0,'#bfe8f2'); wg.addColorStop(1,'#5e9eb8');
  ctx.fillStyle=wg; ctx.beginPath(); ctx.ellipse(464,262,196,86,0,0,7); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.ellipse(464,262,196,86,0,0,7); ctx.stroke();
  drawFish(ctx,c.sp,464,262,clamp(180+c.weight*7,190,330),-0.06+Math.sin(g.t*3)*0.05,g.t*10);
  text(c.sp.name,464,392,'700 34px Georgia,serif','#2c3e50','center');
  text(`${c.sp.rarity} · ${c.weight.toFixed(2)} kg · ${ZONES[c.zone]}`,
    464,420,'700 15px system-ui,sans-serif','#7a5a28','center');
  const badges=[];
  if(c.perfect) badges.push('★ PERFECT HOOK +25%');
  if(c.bonus) badges.push(`🔥 STREAK ×${c.streak} +${c.bonus}c`);
  text(badges.join('    ')||'a fine line in the book',464,446,'700 13.5px system-ui,sans-serif','#b85a2e','center');
  text(`+${c.value} coins in the creel   ·   catch #${g.catchesToday} today`,464,478,
    '800 18px system-ui,sans-serif','#2e7d4f','center');
  ctx.restore();
}
function drawDayEnd(){
  const s=g.daySummary; if(!s) return;
  parchment(224,110,480,470);
  text(`— DAY ${s.day} LEDGER —`,464,162,'700 15px system-ui,sans-serif','#a8762a','center');
  text('What the day was worth',464,200,'700 32px Georgia,serif','#2c3e50','center');
  const rows=[
    ['Fish landed',`${s.catches}`],['Ledgered value',`${s.earned} coins`],
    ['Creel sold at dusk',`${s.sold} coins`],['Heaviest catch',`${s.heaviest.toFixed(2)} kg`],
    ['Quests completed',`${s.quests} / 3`],['Coin purse',`${s.coins} coins`],
    ['Best day ever',`${g.bestDay} coins`],
  ];
  rows.forEach(([k,v],i)=>{
    const y=248+i*40;
    text(k,290,y,'600 16px system-ui,sans-serif','#5c4a28');
    ctx.strokeStyle='rgba(160,110,50,.45)'; ctx.setLineDash([2,5]); ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.moveTo(470,y-5); ctx.lineTo(560,y-5); ctx.stroke(); ctx.setLineDash([]);
    text(v,640,y,'800 16px system-ui,sans-serif','#2c3e50','right');
  });
  text('Spend it in the shop, then cast at dawn.',464,540,'italic 14px Georgia,serif','#7a5a28','center');
  button(344,552-44,240,44,`☀ Begin Day ${s.day+1}`,nextDay,{font:'800 16px system-ui,sans-serif'});
}
function nextDay(){ g.dayNum++; startDay(); save(); toast(`Day ${g.dayNum} — ${g.weather.name}. Tight lines!`); }
function drawHelp(){
  parchment(174,96,580,500);
  text('TIDELEDGER COVE',464,150,'700 34px Georgia,serif','#2c3e50','center');
  text('cast, fight, and ledger the dawn catch',464,178,'italic 16px Georgia,serif','#7a5a28','center');
  const lines=[
    ['🎯 Aim & cast','Mouse aims the rod. HOLD mouse/Space to charge power, RELEASE to cast. Farther casts reach the Abyss, where legends sleep.'],
    ['🪝 Hook the bite','Watch the bobber. When “!” flashes, CLICK fast — a perfect hook adds +25% value.'],
    ['🎣 Fight fair','HOLD to reel, RELEASE to ease. Keep the tension needle in the GREEN. Red snaps the line; surges demand slack.'],
    ['📖 Ledger & shop','Every catch is counted in the ledger. Sell the creel, upgrade rod/line/lures/boat, finish quests before dusk.'],
    ['⌨ Keys','Q/E bait · Tab panel · S sell · P pause · M mute · R restart day · H help'],
  ];
  lines.forEach(([h,b],i)=>{
    const y=222+i*66;
    text(h,222,y,'700 16px system-ui,sans-serif','#b85a2e');
    // wrap body manually at ~62 chars
    const words=b.split(' '); let line='',ly=y+22;
    ctx.font='600 13.5px system-ui,sans-serif';
    for(const w of words){
      if(ctx.measureText(line+w).width>484){ text(line,222,ly,'600 13.5px system-ui,sans-serif','#4a3c20'); line=''; ly+=18; }
      line+=w+' ';
    }
    text(line,222,ly,'600 13.5px system-ui,sans-serif','#4a3c20');
  });
  button(364,524,200,44,'Start fishing →',()=>{g.help=false;sound.ensure();},{font:'800 16px system-ui,sans-serif'});
}

// ---------- input ----------
function toGame(e){
  const r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)/r.width*W, y:(e.clientY-r.top)/r.height*H};
}
function pressAction(){
  sound.ensure();
  if(g.paused) return;
  if(g.phase==='idle') beginCharge();
  else if(g.phase==='bite') hook();
  else if(g.phase==='fight') g.reeling=true;
  else if(g.phase==='caught') g.caughtT=Math.max(g.caughtT,3.4);
}
function releaseAction(){
  if(g.phase==='charge') releaseCast();
  g.reeling=false;
}
canvas.addEventListener('pointermove',e=>{
  g.mouse=toGame(e);
  if(g.mouse.x<PANEL_X && (g.phase==='idle'||g.phase==='charge')){
    const hand=g._hand||{x:272,y:360};
    g.aimAngle=clamp(Math.atan2(g.mouse.y-hand.y,g.mouse.x-hand.x),-1.18,-0.14);
  }
});
canvas.addEventListener('pointerdown',e=>{
  g.mouse=toGame(e); sound.ensure();
  const b=[...g.buttons].reverse().find(b=>g.mouse.x>=b.x&&g.mouse.x<=b.x+b.w&&g.mouse.y>=b.y&&g.mouse.y<=b.y+b.h);
  if(b){ b.action(); return; }
  if(g.mouse.x<PANEL_X) pressAction();
});
window.addEventListener('pointerup',releaseAction);
window.addEventListener('keydown',e=>{
  if(e.repeat) return;
  const k=e.key.toLowerCase();
  if(k===' '){ e.preventDefault(); pressAction(); }
  else if(k==='arrowleft'||k==='a') g.aimAngle=clamp(g.aimAngle-0.06,-1.18,-0.14);
  else if(k==='arrowright'||k==='d') g.aimAngle=clamp(g.aimAngle+0.06,-1.18,-0.14);
  else if(k==='q') setBait((g.baitIdx+BAITS.length-1)%BAITS.length);
  else if(k==='e') setBait((g.baitIdx+1)%BAITS.length);
  else if(k==='tab'){ e.preventDefault();
    g.tab=g.tab==='ledger'?'shop':g.tab==='shop'?'quests':'ledger'; }
  else if(k==='s') sellCreel();
  else if(k==='p') g.paused=!g.paused;
  else if(k==='m'){ g.muted=!g.muted; sound.setMuted(g.muted); toast(g.muted?'Sound off':'Sound on'); }
  else if(k==='h') g.help=!g.help;
  else if(k==='r'){ startDay(); toast('Day restarted — fresh page in the ledger.'); }
  else if(k==='enter'&&g.phase==='dayEnd') nextDay();
  else if(k==='enter'&&g.help) g.help=false;
});
window.addEventListener('keyup',e=>{ if(e.key===' ') releaseAction(); });

// ---------- deterministic screenshot staging (real game states) ----------
function stageEntry(spId,weight,value,zone,when,perfect=false){
  const sp=SPECIES.find(s=>s.id===spId);
  return {sp,weight,value,zone,when,perfect};
}
function stageShot(){
  g.help=false; g.coins=486; g.catchesToday=7; g.earnedToday=612; g.streak=3; g.bestStreak=3;
  g.heaviest=9.4; g.perfects=2; g.rareToday=2; g.deepToday=3; g.totalCatches=41; g.bestDay=740;
  g.collection=new Set(SPECIES.slice(0,10).map(s=>s.id));
  g.log=[
    stageEntry('koi',4.21,96,0,'06:12',true), stageEntry('sturgeon',9.40,188,2,'07:03'),
    stageEntry('trout',2.86,74,1,'07:41'), stageEntry('moonfish',1.94,162,2,'08:15',true),
    stageEntry('perch',1.62,31,1,'08:52'), stageEntry('dace',0.94,17,0,'09:20'),
    stageEntry('pike',3.35,44,1,'09:47'),
  ];
  g.creel=g.log.slice(0,4);
  newQuests(); g.quests[0].done=true;
  g.baitIdx=2; g.bait=BAITS[2];
  if(SHOT==='cover'){
    g.dayT=0.07; g.dayTime=g.dayT*dayLen(); g.weather=WEATHERS[2]; g.tab='ledger';
    g.phase='fight'; g.aimAngle=-0.66; g.rodBend=0.86; g.reeling=true;
    const sp=SPECIES.find(s=>s.id==='koi');
    g.fight={sp,weight:4.21,wNorm:0.9,value:96,perfect:true,stamina:1.4,progress:0.62,
      tension:0.58,x:642,y:322,surfaceY:424,angle:-0.52,len:186,surging:0,zone:0};
    burst(642,424,26,'#eaf8ff',130,-200);
  } else if(SHOT==='fight'){
    g.dayT=0.88; g.dayTime=g.dayT*dayLen(); g.weather=WEATHERS[3]; g.tab='ledger';
    g.phase='fight'; g.aimAngle=-0.58; g.rodBend=0.97; g.streak=2;
    const sp=SPECIES.find(s=>s.id==='marlin');
    g.fight={sp,weight:21.6,wNorm:0.85,value:412,perfect:false,stamina:2.4,progress:0.38,
      tension:0.84,x:668,y:356,surfaceY:434,angle:-0.34,len:224,surging:1,zone:3};
    burst(668,434,34,'#eaf8ff',170,-240);
  } else if(SHOT==='catch'){
    g.dayT=0.34; g.dayTime=g.dayT*dayLen(); g.weather=WEATHERS[1]; g.tab='ledger';
    g.phase='caught'; g.caughtT=1; g.catchesToday=8;
    const e=stageEntry('moonfish',1.94,203,2,'08:15',true);
    g.caughtCard={...e,bonus:18,isNew:true,streak:3};
    g.log.unshift(e); g.creel=[e,...g.creel];
  } else if(SHOT==='shop'){
    g.dayT=0.55; g.dayTime=g.dayT*dayLen(); g.weather=WEATHERS[0]; g.tab='shop';
    g.coins=924; g.upgrades={rod:2,line:1,lure:2,boat:1};
    g.phase='waiting'; g.zone=2; g.bobber={x:722,y:452}; g.aimAngle=-0.5; g.rodBend=0.3;
  }
}

// ---------- main loop ----------
function resize(){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.floor(innerWidth*dpr); canvas.height=Math.floor(innerHeight*dpr);
}
window.addEventListener('resize',resize); resize();
load(); startDay();
if(SHOT) stageShot();
say('Tideledger Cove. Aim with the mouse, hold to charge a cast, release to cast.');

let last=performance.now();
function frame(now){
  const dt=clamp((now-last)/1000,0,0.05); last=now;
  update(dt);
  const sx=canvas.width/W, sy=canvas.height/H, s=Math.min(sx,sy);
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle='#0b1c2c'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.setTransform(s,0,0,s,(canvas.width-W*s)/2,(canvas.height-H*s)/2);
  g.buttons=[];
  drawScene(ctx,g);
  drawPanel();
  drawHUD();
  if(g.phase==='caught') drawCaughtCard();
  if(g.phase==='dayEnd') drawDayEnd();
  if(g.help) drawHelp();
  if(g.paused){
    ctx.fillStyle='rgba(8,20,34,.55)'; ctx.fillRect(0,0,PANEL_X,H);
    text('⏸ PAUSED — press P to resume',464,360,'800 30px Georgia,serif','#ffe9b8','center');
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
