// Tideledger Cove art: every pixel is drawn in code — layered dawn cove, reflective water,
// a bent rod, a detailed leaping fish. Palette drifts dawn -> noon -> dusk with the day clock.
export const W = 1280, H = 720, PANEL_X = 928, HORIZON = 298;

export function rr(ctx,x,y,w,h,r){
  r=Math.min(r,w/2,h/2); ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}
function hex(c){ return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]; }
export function mix(a,b,t){
  const A=hex(a),B=hex(b);
  return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`;
}
function pal(dayT){
  // keyframes: dawn, noon, dusk
  const K=[
    {skyT:'#2e4a7d',skyM:'#e88ca0',skyB:'#ffd9a0',sun:'#fff3c4',mFar:'#5d6fa8',mMid:'#3d5578',mNear:'#24404f',
     watT:'#f7b98a',watM:'#3f7f9e',watB:'#173f5c',glow:'rgba(255,190,120,'},
    {skyT:'#3f8fd2',skyM:'#9fd4ee',skyB:'#e8f7ee',sun:'#fffbe8',mFar:'#7fa8c8',mMid:'#4d7d96',mNear:'#2c5a52',
     watT:'#bfe8e2',watM:'#2f8fae',watB:'#14506e',glow:'rgba(255,255,230,'},
    {skyT:'#2a2a5e',skyM:'#b85a7d',skyB:'#ff9e5e',sun:'#ffd9a0',mFar:'#4a4a7d',mMid:'#33355e',mNear:'#1c2b3d',
     watT:'#e88a6d',watM:'#2c5f7d',watB:'#10283f',glow:'rgba(255,150,90,'},
  ];
  const seg = dayT<0.5 ? 0 : 1, t = dayT<0.5 ? dayT*2 : (dayT-0.5)*2, out={};
  for(const k in K[0]) out[k]= k==='glow' ? K[seg][k] : mix(K[seg][k],K[seg+1][k],t);
  out.glowA = seg===0?0.55:0.5;
  return out;
}
// deterministic sparkle/particle hash so frames shimmer without state
function hash(n){ const s=Math.sin(n*127.1+311.7)*43758.5453; return s-Math.floor(s); }

export function drawFish(ctx,sp,x,y,len,angle,wag=0,alpha=1){
  ctx.save(); ctx.translate(x,y); ctx.rotate(angle); ctx.globalAlpha=alpha;
  const h=len*(sp.eel?0.11:sp.turtle?0.42:0.215), [c1,c2,c3]=sp.c;
  if(sp.pat==='boot'){
    ctx.fillStyle=c2; ctx.beginPath();
    ctx.moveTo(-len*0.18,-h*1.4); ctx.lineTo(len*0.05,-h*1.4); ctx.lineTo(len*0.05,h*0.2);
    ctx.lineTo(len*0.45,h*0.45); ctx.quadraticCurveTo(len*0.55,h*0.9,len*0.3,h*0.95);
    ctx.lineTo(-len*0.18,h*0.95); ctx.closePath(); ctx.fill();
    ctx.fillStyle=c1; ctx.fillRect(-len*0.18,-h*1.55,len*0.23,h*0.22);
    ctx.fillStyle='rgba(255,255,255,.25)'; ctx.fillRect(-len*0.12,-h*1.3,len*0.07,h*2.0);
    ctx.restore(); return;
  }
  if(sp.turtle){
    // flippers
    ctx.fillStyle=c2;
    for(const [fx,fy,fa] of [[-0.32,0.34,0.7],[0.3,0.36,-0.6],[-0.36,-0.3,-0.8],[0.34,-0.32,0.6]]){
      ctx.save(); ctx.translate(fx*len,fy*h*1.6); ctx.rotate(fa+Math.sin(wag)*0.25);
      ctx.beginPath(); ctx.ellipse(0,0,len*0.16,h*0.34,0,0,7); ctx.fill(); ctx.restore();
    }
    const g=ctx.createRadialGradient(-len*0.1,-h*0.4,4,0,0,len*0.55);
    g.addColorStop(0,c3); g.addColorStop(0.55,c1); g.addColorStop(1,c2);
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(0,0,len*0.48,h*0.95,0,0,7); ctx.fill();
    ctx.strokeStyle='rgba(40,60,30,.55)'; ctx.lineWidth=Math.max(1.5,len*0.012);
    for(let i=-2;i<=2;i++){ ctx.beginPath(); ctx.ellipse(i*len*0.17,0,len*0.11,h*0.8,0,0,7); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0,0,len*0.48,h*0.42,0,0,7); ctx.stroke();
    // head with coin glint
    ctx.fillStyle=c1; ctx.beginPath(); ctx.arc(len*0.55,0,h*0.42,0,7); ctx.fill();
    ctx.fillStyle='#20301c'; ctx.beginPath(); ctx.arc(len*0.62,-h*0.14,h*0.09,0,7); ctx.fill();
    ctx.fillStyle='#ffd75e'; ctx.beginPath(); ctx.arc(-len*0.05,-h*0.55,len*0.07,0,7); ctx.fill();
    ctx.fillStyle='#b8860b'; ctx.font=`bold ${len*0.1}px Georgia`; ctx.textAlign='center'; ctx.fillText('¢',-len*0.05,-h*0.47);
    ctx.restore(); return;
  }
  const tailWag=Math.sin(wag)*len*0.06;
  // tail fin
  ctx.fillStyle=c2; ctx.globalAlpha=alpha*0.92;
  ctx.beginPath();
  ctx.moveTo(-len*0.38,0);
  ctx.quadraticCurveTo(-len*0.56,-h*1.15+tailWag,-len*0.60,-h*1.35+tailWag);
  ctx.quadraticCurveTo(-len*0.5,-h*0.1,-len*0.60,h*1.35+tailWag);
  ctx.quadraticCurveTo(-len*0.56,h*0.8+tailWag,-len*0.38,0);
  ctx.fill(); ctx.globalAlpha=alpha;
  // dorsal + pectoral fins
  ctx.fillStyle=c2;
  ctx.beginPath(); ctx.moveTo(-len*0.18,-h*0.72);
  ctx.quadraticCurveTo(len*0.02,-h*1.55,len*0.24,-h*0.66);
  ctx.quadraticCurveTo(len*0.02,-h*0.5,-len*0.18,-h*0.72); ctx.fill();
  // body
  const g=ctx.createLinearGradient(0,-h,0,h);
  g.addColorStop(0,c2); g.addColorStop(0.42,c1); g.addColorStop(0.78,c3); g.addColorStop(1,c3);
  ctx.fillStyle=g; ctx.beginPath();
  ctx.moveTo(-len*0.42,0);
  ctx.bezierCurveTo(-len*0.25,-h*1.02,len*0.22,-h*0.98,len*0.46,-h*0.18);
  ctx.quadraticCurveTo(len*0.52,0,len*0.46,h*0.2);
  ctx.bezierCurveTo(len*0.2,h*0.98,-len*0.25,h*1.0,-len*0.42,0);
  ctx.fill();
  // pattern clipped to body
  ctx.save(); ctx.clip();
  if(sp.pat==='stripe'){
    ctx.fillStyle=c2; ctx.globalAlpha=alpha*0.75;
    ctx.beginPath(); ctx.moveTo(-len*0.45,-h*0.16);
    ctx.quadraticCurveTo(0,-h*0.5,len*0.5,-h*0.1); ctx.lineTo(len*0.5,h*0.14);
    ctx.quadraticCurveTo(0,-h*0.12,-len*0.45,h*0.2); ctx.fill(); ctx.globalAlpha=alpha;
  } else if(sp.pat==='bars'){
    ctx.fillStyle=c2; ctx.globalAlpha=alpha*0.6;
    for(let i=0;i<5;i++){ const bx=-len*0.3+i*len*0.16;
      ctx.beginPath(); ctx.ellipse(bx,0,len*0.045,h*1.05,0.18,0,7); ctx.fill(); }
    ctx.globalAlpha=alpha;
  } else if(sp.pat==='spots'||sp.pat==='glow'){
    for(let i=0;i<26;i++){
      const sx=-len*0.36+hash(i*3+len)*len*0.78, sy=-h*0.8+hash(i*7+len)*h*1.5;
      ctx.fillStyle=sp.pat==='glow'?'rgba(255,255,220,.95)':c2;
      ctx.globalAlpha=alpha*(sp.pat==='glow'?0.95:0.55);
      ctx.beginPath(); ctx.arc(sx,sy,len*(0.016+hash(i)*0.03),0,7); ctx.fill();
    }
    ctx.globalAlpha=alpha;
  } else if(sp.pat==='plates'){
    ctx.strokeStyle='rgba(30,45,60,.6)'; ctx.lineWidth=Math.max(1.5,len*0.014);
    for(let i=0;i<6;i++){ const bx=-len*0.34+i*len*0.15;
      ctx.beginPath(); ctx.moveTo(bx,-h*0.8); ctx.quadraticCurveTo(bx+len*0.05,0,bx,h*0.8); ctx.stroke(); }
    ctx.fillStyle=c3;
    for(let i=0;i<6;i++){ ctx.beginPath(); ctx.arc(-len*0.34+i*len*0.15,-h*0.45,len*0.028,0,7); ctx.fill(); }
  } else if(sp.pat==='ribbon'){
    ctx.strokeStyle=c2; ctx.lineWidth=len*0.03; ctx.globalAlpha=alpha*0.7;
    ctx.beginPath(); ctx.moveTo(-len*0.45,0);
    for(let i=1;i<=8;i++) ctx.lineTo(-len*0.45+i*len*0.12,Math.sin(i*1.4+wag)*h*0.5);
    ctx.stroke(); ctx.globalAlpha=alpha;
  }
  // scales
  ctx.strokeStyle='rgba(255,255,255,.28)'; ctx.lineWidth=1.2;
  for(let rI=0;rI<4;rI++) for(let cI=0;cI<9;cI++){
    const sx=-len*0.32+cI*len*0.085+(rI%2)*len*0.04, sy=-h*0.55+rI*h*0.36;
    ctx.beginPath(); ctx.arc(sx,sy,len*0.045,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
  }
  // belly sheen
  const sheen=ctx.createLinearGradient(0,-h,0,h*0.4);
  sheen.addColorStop(0,'rgba(255,255,255,.38)'); sheen.addColorStop(0.5,'rgba(255,255,255,0)');
  ctx.fillStyle=sheen; ctx.fillRect(-len*0.5,-h,len,h*1.5);
  ctx.restore();
  // pectoral fin
  ctx.fillStyle=c2; ctx.globalAlpha=alpha*0.9;
  ctx.save(); ctx.translate(len*0.14,h*0.32); ctx.rotate(0.7+Math.sin(wag*1.3)*0.3);
  ctx.beginPath(); ctx.ellipse(0,0,len*0.13,h*0.3,0,0,7); ctx.fill(); ctx.restore();
  ctx.globalAlpha=alpha;
  if(sp.bill){
    ctx.strokeStyle=c2; ctx.lineWidth=len*0.03; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(len*0.46,-h*0.08); ctx.lineTo(len*0.82,-h*0.16); ctx.stroke();
  }
  // gill + mouth + eye
  ctx.strokeStyle='rgba(20,40,55,.5)'; ctx.lineWidth=Math.max(1.5,len*0.014);
  ctx.beginPath(); ctx.arc(len*0.26,0,h*0.62,-1.1,1.1); ctx.stroke();
  ctx.beginPath(); ctx.arc(len*0.485,h*0.10,len*0.032,0.6,2.2); ctx.stroke();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(len*0.36,-h*0.3,len*0.045,0,7); ctx.fill();
  ctx.fillStyle='#12242f'; ctx.beginPath(); ctx.arc(len*0.375,-h*0.3,len*0.026,0,7); ctx.fill();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(len*0.385,-h*0.33,len*0.01,0,7); ctx.fill();
  ctx.restore();
}

function mountains(ctx,base,amp,col,seed,snow){
  ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(-20,base);
  const pts=[];
  for(let i=0;i<=14;i++){
    const x=-20+i*(PANEL_X+60)/14, y=base-amp*(0.35+hash(seed+i*1.7)*0.85);
    pts.push([x,y]); ctx.lineTo(x,y);
  }
  ctx.lineTo(PANEL_X+40,base); ctx.closePath(); ctx.fill();
  if(snow){
    ctx.fillStyle='rgba(255,255,255,.75)';
    for(const [x,y] of pts){ if(y<base-amp*0.78){
      ctx.beginPath(); ctx.moveTo(x-16,y+20); ctx.lineTo(x,y); ctx.lineTo(x+16,y+20);
      ctx.lineTo(x+6,y+13); ctx.lineTo(x,y+19); ctx.lineTo(x-7,y+12); ctx.closePath(); ctx.fill();
    }}
  }
}
function pine(ctx,x,y,s,col){
  ctx.fillStyle=col;
  ctx.fillRect(x-2*s,y-8*s,4*s,9*s);
  for(let i=0;i<3;i++){
    const w=(26-i*6)*s, ty=y-(10+i*15)*s;
    ctx.beginPath(); ctx.moveTo(x-w/2,ty); ctx.lineTo(x,ty-26*s); ctx.lineTo(x+w/2,ty); ctx.closePath(); ctx.fill();
  }
}

export function drawScene(ctx,g){
  const P=pal(g.dayT), t=g.t;
  // sky
  const sky=ctx.createLinearGradient(0,0,0,HORIZON+40);
  sky.addColorStop(0,P.skyT); sky.addColorStop(0.55,P.skyM); sky.addColorStop(1,P.skyB);
  ctx.fillStyle=sky; ctx.fillRect(0,0,PANEL_X,HORIZON+40);
  // sun on its arc + halo
  const sunX=310+g.dayT*420, sunY=232-Math.sin(g.dayT*Math.PI)*150;
  const halo=ctx.createRadialGradient(sunX,sunY,4,sunX,sunY,150);
  halo.addColorStop(0,P.glow+'0.85)'); halo.addColorStop(0.35,P.glow+'0.32)'); halo.addColorStop(1,P.glow+'0)');
  ctx.fillStyle=halo; ctx.fillRect(sunX-160,sunY-160,320,320);
  ctx.fillStyle=P.sun; ctx.beginPath(); ctx.arc(sunX,sunY,30,0,7); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(sunX,sunY,23,0,7); ctx.fill();
  g._sun={x:sunX,y:sunY};
  // clouds
  ctx.fillStyle='rgba(255,255,255,.5)';
  for(let i=0;i<7;i++){
    const cx=((hash(i*13)*1100 + t*(4+i*1.5))%(PANEL_X+260))-130, cy=36+hash(i*7)*120, s=0.7+hash(i*3)*0.9;
    ctx.beginPath();
    ctx.ellipse(cx,cy,58*s,15*s,0,0,7); ctx.ellipse(cx+34*s,cy+4*s,42*s,12*s,0,0,7);
    ctx.ellipse(cx-38*s,cy+5*s,40*s,11*s,0,0,7); ctx.ellipse(cx+4*s,cy-11*s,36*s,13*s,0,0,7);
    ctx.fill();
  }
  // birds
  ctx.strokeStyle='rgba(30,45,70,.65)'; ctx.lineWidth=2; ctx.lineCap='round';
  for(let i=0;i<6;i++){
    const bx=((hash(i*29)*900+t*22)%(PANEL_X+80))-40, by=70+hash(i*11)*110+Math.sin(t*1.3+i)*5;
    const flap=Math.sin(t*7+i*2)*4;
    ctx.beginPath(); ctx.moveTo(bx-9,by+flap); ctx.quadraticCurveTo(bx-3,by-4,bx,by);
    ctx.quadraticCurveTo(bx+3,by-4,bx+9,by+flap); ctx.stroke();
  }
  mountains(ctx,HORIZON+6,150,P.mFar,3,true);
  mountains(ctx,HORIZON+8,105,P.mMid,17,false);
  // near headland + pines + lighthouse (right, tucks behind panel)
  ctx.fillStyle=P.mNear; ctx.beginPath();
  ctx.moveTo(690,HORIZON+10); ctx.quadraticCurveTo(800,HORIZON-96,905,HORIZON-58);
  ctx.quadraticCurveTo(950,HORIZON-40,PANEL_X,HORIZON+10); ctx.closePath(); ctx.fill();
  for(let i=0;i<16;i++) pine(ctx,712+i*13+hash(i*5)*8,HORIZON-14-Math.sin(i/15*Math.PI)*52,0.55+hash(i)*0.5,P.mNear);
  // lighthouse
  const lx=862, ly=HORIZON-64;
  ctx.fillStyle='#f4ead8'; ctx.beginPath();
  ctx.moveTo(lx-13,ly); ctx.lineTo(lx-9,ly-64); ctx.lineTo(lx+9,ly-64); ctx.lineTo(lx+13,ly); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#c8503f';
  ctx.beginPath(); ctx.moveTo(lx-11.6,ly-18); ctx.lineTo(lx+11.6,ly-18); ctx.lineTo(lx+10.4,ly-36); ctx.lineTo(lx-10.4,ly-36); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(lx-9.8,ly-48); ctx.lineTo(lx+9.8,ly-48); ctx.lineTo(lx+9,ly-62); ctx.lineTo(lx-9,ly-62); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#2c3e50'; ctx.fillRect(lx-10,ly-76,20,14);
  ctx.beginPath(); ctx.moveTo(lx-13,ly-76); ctx.lineTo(lx,ly-92); ctx.lineTo(lx+13,ly-76); ctx.closePath(); ctx.fill();
  const lampGlow=0.45+0.3*Math.sin(t*1.6);
  ctx.fillStyle=`rgba(255,224,130,${lampGlow})`; ctx.beginPath(); ctx.arc(lx,ly-69,6,0,7); ctx.fill();
  const beam=ctx.createLinearGradient(lx,ly-69,lx-230,ly-30);
  beam.addColorStop(0,`rgba(255,230,150,${0.20*lampGlow+0.06})`); beam.addColorStop(1,'rgba(255,230,150,0)');
  ctx.fillStyle=beam; ctx.beginPath();
  ctx.moveTo(lx,ly-69); ctx.lineTo(lx-235,ly-58); ctx.lineTo(lx-235,ly+2); ctx.closePath(); ctx.fill();
  // left shore pines
  ctx.fillStyle=P.mNear; ctx.beginPath();
  ctx.moveTo(0,HORIZON+10); ctx.quadraticCurveTo(90,HORIZON-58,215,HORIZON+6); ctx.lineTo(215,HORIZON+10);
  ctx.closePath(); ctx.fill();
  for(let i=0;i<9;i++) pine(ctx,14+i*22,HORIZON-6-Math.sin(i/8*Math.PI)*34,0.7+hash(i*9)*0.6,P.mNear);

  // ---- water ----
  const wat=ctx.createLinearGradient(0,HORIZON,0,H);
  wat.addColorStop(0,P.watT); wat.addColorStop(0.22,P.watM); wat.addColorStop(1,P.watB);
  ctx.fillStyle=wat; ctx.fillRect(0,HORIZON,PANEL_X,H-HORIZON);
  // sun reflection column
  for(let i=0;i<46;i++){
    const ry=HORIZON+6+i*8.6, spread=14+i*2.6, wob=Math.sin(t*2.2+i*1.7)*spread*0.35;
    const rw=spread*(0.5+hash(i*3+Math.floor(t*2))*0.9);
    ctx.fillStyle=P.glow+(0.5-i*0.009)+')';
    rr(ctx,sunX+wob-rw/2,ry,rw,3.2,2); ctx.fill();
  }
  // sparkles + wave strokes
  for(let i=0;i<130;i++){
    const sx=hash(i*17)*PANEL_X, sy=HORIZON+8+Math.pow(hash(i*23),1.4)*(H-HORIZON-30);
    const tw=0.25+0.55*Math.abs(Math.sin(t*1.8+i*2.4));
    ctx.fillStyle=`rgba(255,255,255,${tw*0.5})`;
    const len=6+hash(i*5)*(sy-HORIZON)*0.09;
    rr(ctx,sx,sy,len,2,1); ctx.fill();
  }
  ctx.strokeStyle='rgba(255,255,255,.16)'; ctx.lineWidth=2;
  for(let rI=0;rI<7;rI++){
    const wy=HORIZON+34+rI*56;
    ctx.beginPath();
    for(let x=0;x<=PANEL_X;x+=16){
      const y=wy+Math.sin(x*0.018+t*1.6+rI*1.9)*(3+rI*0.7);
      x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  // depth zone arcs + labels (where casts land)
  const zones=[[430,352,'SHALLOWS'],[575,398,'REEDBED'],[720,452,'DEEPWATER'],[855,512,'THE ABYSS']];
  ctx.textAlign='center';
  zones.forEach(([zx,zy,label],i)=>{
    ctx.strokeStyle=`rgba(255,255,255,${0.20+0.05*Math.sin(t*2+i)})`; ctx.lineWidth=2;
    ctx.setLineDash([7,7]); ctx.beginPath(); ctx.ellipse(zx,zy,64,15,0,0,7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='rgba(255,255,255,.55)'; ctx.font='bold 10px system-ui,sans-serif';
    ctx.fillText(label,zx,zy+30);
  });
  // underwater fish shadows cruising
  for(let i=0;i<6;i++){
    const fx=((hash(i*41)*900 + t*(14+i*4)*(i%2?1:-1))%(PANEL_X+240)+PANEL_X+240)%(PANEL_X+240)-120;
    const fy=HORIZON+90+hash(i*19)*260+Math.sin(t+i*3)*8;
    ctx.save(); ctx.translate(fx,fy); if(i%2) ctx.scale(-1,1);
    ctx.fillStyle='rgba(10,35,55,.34)';
    ctx.beginPath(); ctx.ellipse(0,0,34+hash(i)*22,9+hash(i*2)*5,0,0,7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-38,0); ctx.lineTo(-56,-13); ctx.lineTo(-56,13); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // lily pads + reeds foreground
  for(let i=0;i<7;i++){
    const lx2=380+hash(i*31)*500, ly2=600+hash(i*13)*95;
    ctx.fillStyle='rgba(46,110,70,.85)';
    ctx.beginPath(); ctx.ellipse(lx2,ly2,26+hash(i)*16,8+hash(i*2)*4,0,0.35,6.0); ctx.fill();
    if(i%3===0){ ctx.fillStyle='#f2a8c0'; ctx.beginPath(); ctx.arc(lx2+8,ly2-5,5,0,7); ctx.fill();
      ctx.fillStyle='#ffd75e'; ctx.beginPath(); ctx.arc(lx2+8,ly2-5,2.2,0,7); ctx.fill(); }
  }
  ctx.strokeStyle='rgba(38,92,60,.9)'; ctx.lineWidth=3.4; ctx.lineCap='round';
  for(let i=0;i<26;i++){
    const rx=330+i*9+hash(i*7)*6, sway=Math.sin(t*1.4+i)*5, rh=52+hash(i*3)*56;
    ctx.beginPath(); ctx.moveTo(rx,H); ctx.quadraticCurveTo(rx+sway*0.4,H-rh*0.6,rx+sway,H-rh); ctx.stroke();
    if(i%4===0){ ctx.fillStyle='#7a5230'; rr(ctx,rx+sway-3,H-rh-16,6,18,3); ctx.fill(); }
  }
  // little boat bobbing mid-cove (grows with boat upgrade)
  drawBoat(ctx,g);
  // dock + angler + rod + line + bobber/fish
  drawDock(ctx,g,P);
  drawAnglerAndLine(ctx,g,P);
  // particles
  for(const p of g.particles){
    ctx.globalAlpha=Math.max(0,p.life/p.max);
    ctx.fillStyle=p.col; ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,7); ctx.fill();
  }
  ctx.globalAlpha=1;
  // rain
  if(g.weather.id==='rain'){
    ctx.strokeStyle='rgba(210,235,255,.4)'; ctx.lineWidth=1.6;
    ctx.beginPath();
    for(let i=0;i<110;i++){
      const rx=(hash(i*37)*PANEL_X + t*130)%PANEL_X, ry=(hash(i*43)*H + t*520)%H;
      ctx.moveTo(rx,ry); ctx.lineTo(rx-5,ry+15);
    }
    ctx.stroke();
  }
  // vignette
  const vg=ctx.createRadialGradient(464,360,330,464,360,760);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(6,18,30,.34)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,PANEL_X,H);
}

function drawBoat(ctx,g){
  const lvl=g.upgrades.boat, t=g.t;
  const bx=806, by=354+Math.sin(t*1.3)*3.5, s=0.75+lvl*0.14;
  ctx.save(); ctx.translate(bx,by); ctx.rotate(Math.sin(t*1.1)*0.02); ctx.scale(s,s);
  ctx.fillStyle='rgba(10,35,55,.3)'; ctx.beginPath(); ctx.ellipse(0,20,86,10,0,0,7); ctx.fill();
  const hull=ctx.createLinearGradient(0,-14,0,22);
  hull.addColorStop(0,'#a8643c'); hull.addColorStop(1,'#6e3f22');
  ctx.fillStyle=hull; ctx.beginPath();
  ctx.moveTo(-82,-12); ctx.lineTo(82,-12); ctx.quadraticCurveTo(66,18,34,22);
  ctx.lineTo(-38,22); ctx.quadraticCurveTo(-68,16,-82,-12); ctx.fill();
  ctx.fillStyle='#e8c898'; ctx.fillRect(-82,-16,164,6);
  ctx.strokeStyle='rgba(60,35,18,.5)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(-74,-2); ctx.lineTo(74,-2); ctx.stroke();
  if(lvl>=1){
    ctx.strokeStyle='#5c4630'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(0,-14); ctx.lineTo(0,-104); ctx.stroke();
    const sail=ctx.createLinearGradient(0,-104,64,-16);
    sail.addColorStop(0,'#fff6e0'); sail.addColorStop(1,'#f0d8a8');
    ctx.fillStyle=sail; ctx.beginPath();
    ctx.moveTo(3,-102); ctx.quadraticCurveTo(52,-66,60,-18); ctx.lineTo(3,-18); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#e25822'; ctx.beginPath();
    ctx.moveTo(0,-104); ctx.lineTo(30,-97+Math.sin(t*6)*2); ctx.lineTo(0,-90); ctx.closePath(); ctx.fill();
  }
  if(lvl>=3){ // lantern
    ctx.fillStyle=`rgba(255,214,110,${0.6+0.3*Math.sin(t*3)})`;
    ctx.beginPath(); ctx.arc(-58,-30,7,0,7); ctx.fill();
    ctx.strokeStyle='#3a2c1c'; ctx.lineWidth=2; ctx.strokeRect(-64,-38,12,15);
  }
  ctx.restore();
}

function drawDock(ctx,g,P){
  const t=g.t, deckY=478;
  // posts into water
  ctx.fillStyle='#4c3620';
  for(const px of [36,150,262,352]){ ctx.fillRect(px,deckY,16,H-deckY); }
  ctx.fillStyle='rgba(255,255,255,.20)';
  for(const px of [36,150,262,352]){
    for(let i=0;i<3;i++){ const ry=deckY+44+i*64+Math.sin(t*2+px)*3;
      ctx.beginPath(); ctx.ellipse(px+8,ry,26+i*7,4.5,0,0,7); ctx.fill(); }
  }
  // deck planks in slight perspective
  for(let i=0;i<9;i++){
    const x=-10+i*46, shade=i%2?'#8a5f38':'#7a5230';
    ctx.fillStyle=shade; ctx.beginPath();
    ctx.moveTo(x,deckY); ctx.lineTo(x+44,deckY); ctx.lineTo(x+52,H); ctx.lineTo(x-8,H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(40,24,10,.45)'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='rgba(255,220,170,.16)'; ctx.fillRect(x+3,deckY+4,38,5);
  }
  const dockShade=ctx.createLinearGradient(0,deckY,0,H);
  dockShade.addColorStop(0,'rgba(0,0,0,0)'); dockShade.addColorStop(1,'rgba(30,16,4,.42)');
  ctx.fillStyle=dockShade; ctx.fillRect(-10,deckY,410,H-deckY);
  ctx.strokeStyle='rgba(40,24,10,.35)'; ctx.lineWidth=2;
  for(const sy of [deckY+62,deckY+128,deckY+196]){ ctx.beginPath(); ctx.moveTo(-10,sy); ctx.lineTo(400,sy+14); ctx.stroke(); }
  ctx.fillStyle='rgba(30,18,6,.55)';
  for(let i=0;i<9;i++) for(const sy of [deckY+18,deckY+150]){ ctx.beginPath(); ctx.arc(8+i*46,sy+(i%3)*4,2.4,0,7); ctx.fill(); }
  ctx.fillStyle='#5c3f24'; ctx.fillRect(-10,deckY-8,410,12);
  ctx.fillStyle='rgba(255,226,180,.35)'; ctx.fillRect(-10,deckY-8,410,3);
  // crate + bucket of fish + lantern post + coiled rope
  ctx.fillStyle='#9a6b3e'; rr(ctx,52,deckY-52,58,46,4); ctx.fill();
  ctx.strokeStyle='rgba(50,30,12,.6)'; ctx.lineWidth=3; ctx.strokeRect(56,deckY-48,50,38);
  ctx.beginPath(); ctx.moveTo(56,deckY-48); ctx.lineTo(106,deckY-10); ctx.moveTo(106,deckY-48); ctx.lineTo(56,deckY-10); ctx.stroke();
  ctx.fillStyle='#3f6d8a'; ctx.beginPath();
  ctx.moveTo(128,deckY-40); ctx.lineTo(172,deckY-40); ctx.lineTo(166,deckY-4); ctx.lineTo(134,deckY-4); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#9fd4ee'; ctx.beginPath(); ctx.ellipse(150,deckY-40,22,5,0,0,7); ctx.fill();
  if(g.creel.length){
    const sp=g.creel[g.creel.length-1].sp;
    drawFish(ctx,sp,150,deckY-46,44,-0.5+Math.sin(t*5)*0.14,t*9);
  }
  ctx.strokeStyle='#c8a878'; ctx.lineWidth=5;
  for(let i=0;i<3;i++){ ctx.beginPath(); ctx.ellipse(330,deckY-8-i*5,30-i*6,8,0,0,7); ctx.stroke(); }
  // lantern on post, warm at dawn/dusk
  ctx.fillStyle='#3a2c1c'; ctx.fillRect(18,deckY-148,8,142);
  const warm=1-Math.sin(g.dayT*Math.PI)*0.75;
  const lg=ctx.createRadialGradient(22,deckY-158,2,22,deckY-158,74);
  lg.addColorStop(0,`rgba(255,205,105,${0.75*warm})`); lg.addColorStop(1,'rgba(255,205,105,0)');
  ctx.fillStyle=lg; ctx.fillRect(-56,deckY-236,156,156);
  ctx.fillStyle='#2c2114'; rr(ctx,8,deckY-178,28,38,5); ctx.fill();
  ctx.fillStyle=`rgba(255,220,140,${0.55+0.4*warm})`; rr(ctx,13,deckY-172,18,26,4); ctx.fill();
  ctx.fillStyle='#2c2114'; ctx.beginPath();
  ctx.moveTo(4,deckY-178); ctx.lineTo(22,deckY-194); ctx.lineTo(40,deckY-178); ctx.closePath(); ctx.fill();
}

function drawAnglerAndLine(ctx,g,P){
  const t=g.t, deckY=478, ax=238, ay=deckY; // feet
  const fighting=g.phase==='fight', charging=g.phase==='charge';
  const lean=fighting?0.10:charging?-0.06-g.power*0.10:0.03+Math.sin(t*1.4)*0.012;
  ctx.save(); ctx.translate(ax,ay); ctx.rotate(lean);
  ctx.fillStyle='rgba(20,12,4,.35)'; ctx.beginPath(); ctx.ellipse(4,2,52,9,0,0,7); ctx.fill();
  // legs + boots
  ctx.strokeStyle='#33506b'; ctx.lineWidth=17; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-4,-74); ctx.lineTo(-16,-8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8,-74); ctx.lineTo(24,-8); ctx.stroke();
  ctx.fillStyle='#2c2114';
  rr(ctx,-34,-14,30,13,5); ctx.fill(); rr(ctx,10,-14,32,13,5); ctx.fill();
  // coat (tapered, belted) with shading
  const coat=ctx.createLinearGradient(-30,0,34,0);
  coat.addColorStop(0,'#b85a2e'); coat.addColorStop(0.55,'#e07840'); coat.addColorStop(1,'#9a4a24');
  ctx.fillStyle=coat; ctx.beginPath();
  ctx.moveTo(-24,-66); ctx.quadraticCurveTo(-30,-128,-16,-158);
  ctx.quadraticCurveTo(2,-170,20,-158); ctx.quadraticCurveTo(32,-124,26,-66);
  ctx.quadraticCurveTo(0,-56,-24,-66); ctx.fill();
  ctx.fillStyle='#6e3f22'; ctx.fillRect(-25,-92,52,10);
  ctx.fillStyle='#ffd75e'; rr(ctx,-4,-91,12,8,2); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.20)'; ctx.fillRect(-16,-156,9,86);
  // scarf fluttering
  ctx.strokeStyle='#2e8a7d'; ctx.lineWidth=11;
  ctx.beginPath(); ctx.moveTo(-6,-152);
  ctx.quadraticCurveTo(-34,-146+Math.sin(t*3.2)*5,-52,-128+Math.sin(t*3.2+1)*8); ctx.stroke();
  ctx.fillStyle='#2e8a7d'; ctx.beginPath(); ctx.ellipse(2,-156,17,10,0.2,0,7); ctx.fill();
  // head, beard, hat
  ctx.fillStyle='#f0b98a'; ctx.beginPath(); ctx.arc(6,-178,19,0,7); ctx.fill();
  ctx.fillStyle='#e8e2d4'; ctx.beginPath();
  ctx.moveTo(-6,-168); ctx.quadraticCurveTo(8,-146,22,-166); ctx.quadraticCurveTo(24,-152,12,-150);
  ctx.quadraticCurveTo(-2,-150,-6,-168); ctx.fill();
  ctx.fillStyle='#20303c'; ctx.beginPath(); ctx.arc(15,-180,2.6,0,7); ctx.fill();
  ctx.strokeStyle='#c98a5e'; ctx.lineWidth=2.4;
  ctx.beginPath(); ctx.arc(19,-172,5,0.4,2.2); ctx.stroke();
  ctx.fillStyle='#e8b84b'; ctx.beginPath(); ctx.ellipse(4,-194,34,8,0.06,0,7); ctx.fill();
  const hatG=ctx.createLinearGradient(0,-224,0,-192);
  hatG.addColorStop(0,'#f4cc62'); hatG.addColorStop(1,'#d8a038');
  ctx.fillStyle=hatG; ctx.beginPath();
  ctx.moveTo(-18,-194); ctx.quadraticCurveTo(-14,-224,4,-226); ctx.quadraticCurveTo(24,-224,26,-194);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#b85a2e'; ctx.fillRect(-18,-202,44,8);
  ctx.restore();

  // rod: handle at hands, tip bends toward target with tension/power
  const hand={x:ax+34,y:ay-118};
  const aim=g.aimAngle; // radians, negative = up-right
  const rodLen=196;
  let tip={x:hand.x+Math.cos(aim)*rodLen, y:hand.y+Math.sin(aim)*rodLen};
  const bend=g.rodBend; // 0..1
  // line target
  let target=null;
  if(g.phase==='casting') target=g.lure;
  else if(g.phase==='waiting'||g.phase==='bite') target=g.bobber;
  else if(g.phase==='fight'&&g.fight) target={x:g.fight.x+Math.cos(g.fight.angle)*g.fight.len*0.46,
                                              y:g.fight.y+Math.sin(g.fight.angle)*g.fight.len*0.46};
  else if(g.phase==='caught') target=null;
  if(target){
    // pull tip toward target as bend grows
    const dx=target.x-hand.x, dy=target.y-hand.y, d=Math.hypot(dx,dy)||1;
    const pull=bend*46;
    tip={x:tip.x+dx/d*pull*0.55, y:tip.y+dy/d*pull*0.55+ bend*22};
  }
  g._tip=tip; g._hand=hand;
  // arms to handle (drawn over coat)
  ctx.strokeStyle='#c86434'; ctx.lineWidth=14; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(ax+14,ay-146); ctx.quadraticCurveTo(ax+38,ay-132,hand.x,hand.y); ctx.stroke();
  ctx.strokeStyle='#a8502a'; ctx.lineWidth=12;
  ctx.beginPath(); ctx.moveTo(ax+8,ay-140); ctx.quadraticCurveTo(ax+26,ay-116,hand.x-14,hand.y+16); ctx.stroke();
  ctx.fillStyle='#f0b98a';
  ctx.beginPath(); ctx.arc(hand.x,hand.y,8,0,7); ctx.fill();
  ctx.beginPath(); ctx.arc(hand.x-14,hand.y+16,7.5,0,7); ctx.fill();
  // rod blank with guides + reel
  const ctrl={x:(hand.x+tip.x)/2+Math.cos(aim+1.2)*bend*38, y:(hand.y+tip.y)/2+Math.sin(aim+1.2)*bend*38-14};
  ctx.strokeStyle='#5c3a20'; ctx.lineWidth=7; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(hand.x-26,hand.y+22); ctx.lineTo(hand.x+6,hand.y-4); ctx.stroke();
  const rodG=ctx.createLinearGradient(hand.x,hand.y,tip.x,tip.y);
  rodG.addColorStop(0,'#8a5a30'); rodG.addColorStop(1,'#d8a860');
  ctx.strokeStyle=rodG; ctx.lineWidth=4.6;
  ctx.beginPath(); ctx.moveTo(hand.x,hand.y); ctx.quadraticCurveTo(ctrl.x,ctrl.y,tip.x,tip.y); ctx.stroke();
  ctx.strokeStyle='rgba(255,240,210,.75)'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.moveTo(hand.x,hand.y-2); ctx.quadraticCurveTo(ctrl.x,ctrl.y-2,tip.x,tip.y-1); ctx.stroke();
  ctx.fillStyle='#c8ccd4';
  for(let i=1;i<=4;i++){
    const u=i/5, gx=(1-u)*(1-u)*hand.x+2*(1-u)*u*ctrl.x+u*u*tip.x,
          gy=(1-u)*(1-u)*hand.y+2*(1-u)*u*ctrl.y+u*u*tip.y;
    ctx.beginPath(); ctx.arc(gx,gy+4,3.4,0,7); ctx.strokeStyle='#c8ccd4'; ctx.lineWidth=1.6; ctx.stroke();
  }
  // reel spool spins while reeling
  ctx.fillStyle='#33506b'; ctx.beginPath(); ctx.arc(hand.x-4,hand.y+20,11,0,7); ctx.fill();
  ctx.fillStyle='#c8ccd4'; ctx.beginPath(); ctx.arc(hand.x-4,hand.y+20,6.5,0,7); ctx.fill();
  const ra=g.reeling? t*22 : 0.7;
  ctx.strokeStyle='#22384c'; ctx.lineWidth=2.6;
  ctx.beginPath(); ctx.moveTo(hand.x-4,hand.y+20);
  ctx.lineTo(hand.x-4+Math.cos(ra)*13,hand.y+20+Math.sin(ra)*13); ctx.stroke();

  // fishing line (taut in fight, slack catenary while waiting)
  if(target){
    const slack = g.phase==='waiting' ? 42 : g.phase==='bite' ? 14 : g.phase==='casting' ? 26 : 3;
    ctx.strokeStyle='rgba(255,255,255,.88)'; ctx.lineWidth=1.7;
    ctx.beginPath(); ctx.moveTo(tip.x,tip.y);
    ctx.quadraticCurveTo((tip.x+target.x)/2,(tip.y+target.y)/2+slack,target.x,target.y);
    ctx.stroke();
    ctx.strokeStyle='rgba(160,220,255,.4)'; ctx.lineWidth=3.4;
    ctx.beginPath(); ctx.moveTo(tip.x,tip.y);
    ctx.quadraticCurveTo((tip.x+target.x)/2,(tip.y+target.y)/2+slack,target.x,target.y);
    ctx.stroke();
  } else if(g.phase==='idle'||g.phase==='charge'){
    // lure dangling from tip, swinging
    const sway=Math.sin(t*2.4)*10-(charging?g.power*26:0);
    const lx=tip.x+sway, ly=tip.y+44+Math.sin(t*3)*3;
    ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.moveTo(tip.x,tip.y); ctx.lineTo(lx,ly); ctx.stroke();
    drawLure(ctx,g,lx,ly);
    g._dangle={x:lx,y:ly};
  }
  // cast aim arc preview while charging
  if(charging){
    ctx.fillStyle='rgba(255,255,255,.75)';
    const p=g.castPreview;
    if(p) for(let i=1;i<=16;i++){
      const u=i/16, px=(1-u)*(1-u)*tip.x+2*(1-u)*u*p.cx+u*u*p.x,
            py=(1-u)*(1-u)*tip.y+2*(1-u)*u*p.cy+u*u*p.y;
      ctx.globalAlpha=0.75-u*0.45; ctx.beginPath(); ctx.arc(px,py,3.4-u*1.4,0,7); ctx.fill();
    }
    ctx.globalAlpha=1;
    if(p){ ctx.strokeStyle='rgba(255,215,94,.9)'; ctx.lineWidth=2.4;
      ctx.beginPath(); ctx.ellipse(p.x,p.y,26+Math.sin(t*6)*4,7,0,0,7); ctx.stroke(); }
  }
  // bobber / lure in flight / fighting fish
  if(g.phase==='casting') drawLure(ctx,g,g.lure.x,g.lure.y);
  if(g.phase==='waiting'||g.phase==='bite'){
    const b=g.bobber, dip=g.phase==='bite'?7+Math.sin(t*26)*3:Math.sin(t*2.6)*2.4;
    ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.lineWidth=2;
    for(let i=0;i<3;i++){
      const rI=14+i*15+((t*22+i*13)%15);
      ctx.globalAlpha=0.55-i*0.15;
      ctx.beginPath(); ctx.ellipse(b.x,b.y+4,rI,rI*0.28,0,0,7); ctx.stroke();
    }
    ctx.globalAlpha=1;
    ctx.fillStyle='#e23b3b'; ctx.beginPath(); ctx.arc(b.x,b.y+dip,8,Math.PI,0); ctx.fill();
    ctx.fillStyle='#fff6e8'; ctx.beginPath(); ctx.arc(b.x,b.y+dip,8,0,Math.PI); ctx.fill();
    ctx.fillStyle='#ffd75e'; ctx.fillRect(b.x-1.6,b.y+dip-17,3.2,10);
    ctx.beginPath(); ctx.arc(b.x,b.y+dip-18,3.4,0,7); ctx.fill();
    if(g.phase==='bite'){
      ctx.font='bold 44px Georgia,serif'; ctx.textAlign='center';
      ctx.fillStyle='rgba(20,30,45,.55)'; ctx.fillText('!',b.x+2,b.y-34);
      ctx.fillStyle='#ffd75e'; ctx.fillText('!',b.x,b.y-37);
    }
  }
  if(g.phase==='fight'&&g.fight){
    const f=g.fight;
    // wake + splash ring under fish
    ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=2.4;
    for(let i=0;i<3;i++){
      const rI=30+i*22+((t*36+i*17)%20);
      ctx.globalAlpha=0.6-i*0.16;
      ctx.beginPath(); ctx.ellipse(f.x,Math.max(f.y+16,f.surfaceY),rI,rI*0.26,0,0,7); ctx.stroke();
    }
    ctx.globalAlpha=1;
    drawFish(ctx,f.sp,f.x,f.y,f.len,f.angle,t*13);
    // hook glint at mouth
    ctx.fillStyle='#ffe98a';
    const mx=f.x+Math.cos(f.angle)*f.len*0.47, my=f.y+Math.sin(f.angle)*f.len*0.47;
    ctx.beginPath(); ctx.arc(mx,my,3.4+Math.sin(t*9)*1.2,0,7); ctx.fill();
  }
}

export function drawLure(ctx,g,x,y){
  const bait=g.bait;
  ctx.save(); ctx.translate(x,y); ctx.rotate(Math.sin(g.t*5)*0.4);
  ctx.fillStyle=bait.col; ctx.beginPath(); ctx.ellipse(0,0,9,5,0,0,7); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-2,-2,4.5,2,0,0,7); ctx.fill();
  ctx.strokeStyle='#c8ccd4'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(7,5,4.4,0.4,4.6); ctx.stroke();
  ctx.restore();
}
