// Fully synthesised WebAudio: water, pad chords, splashes, reel clicks, catch fanfare. No files.
export class Sound {
  constructor(){ this.ctx=null; this.muted=false; this.master=null; this.padTimer=0; this.chord=0; }
  ensure(){
    if(this.ctx){ if(this.ctx.state==='suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = this.muted?0:0.5;
    this.master.connect(this.ctx.destination);
    this.ambient();
  }
  setMuted(m){ this.muted=m; if(this.master) this.master.gain.value = m?0:0.5; }
  noiseBuffer(){
    const len = this.ctx.sampleRate*2, buf = this.ctx.createBuffer(1,len,this.ctx.sampleRate), d = buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
    return buf;
  }
  ambient(){
    const ctx=this.ctx, src=ctx.createBufferSource(); src.buffer=this.noiseBuffer(); src.loop=true;
    const f=ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=420;
    const g=ctx.createGain(); g.gain.value=0.035;
    const lfo=ctx.createOscillator(); lfo.frequency.value=0.09;
    const lg=ctx.createGain(); lg.gain.value=0.018;
    lfo.connect(lg); lg.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(this.master); src.start(); lfo.start();
    this.pad();
  }
  pad(){
    if(!this.ctx) return;
    const chords=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,220,329.6]];
    const notes=chords[this.chord++%chords.length], t=this.ctx.currentTime;
    for(const fq of notes){
      const o=this.ctx.createOscillator(), g=this.ctx.createGain();
      o.type='sine'; o.frequency.value=fq;
      g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.022,t+1.6);
      g.gain.linearRampToValueAtTime(0,t+6.5);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t+6.6);
    }
    this.padTimer=setTimeout(()=>this.pad(),6000);
  }
  tone(fq,dur,type='sine',vol=0.12,slideTo=null,delay=0){
    if(!this.ctx) return;
    const t=this.ctx.currentTime+delay, o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.type=type; o.frequency.setValueAtTime(fq,t);
    if(slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30,slideTo),t+dur);
    g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t+dur+0.05);
  }
  noise(dur,vol=0.15,freq=1200,delay=0){
    if(!this.ctx) return;
    const t=this.ctx.currentTime+delay, src=this.ctx.createBufferSource(); src.buffer=this.noiseBuffer();
    const f=this.ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=0.8;
    const g=this.ctx.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    src.connect(f); f.connect(g); g.connect(this.master); src.start(t); src.stop(t+dur+0.05);
  }
  cast(){ this.noise(0.45,0.10,900); this.tone(520,0.4,'sine',0.03,980); }
  splash(big=false){ this.noise(big?0.7:0.4,big?0.28:0.16,big?600:900); this.tone(300,0.25,'sine',0.05,90); }
  bite(){ this.tone(1180,0.14,'triangle',0.16); this.tone(1560,0.2,'triangle',0.14,null,0.09); }
  hook(){ this.tone(700,0.18,'square',0.05,1400); this.splash(true); }
  reel(){ this.tone(2100+Math.random()*500,0.03,'square',0.018); }
  creak(){ this.tone(140+Math.random()*60,0.16,'sawtooth',0.02,90); }
  snap(){ this.noise(0.2,0.25,2600); this.tone(900,0.3,'sawtooth',0.06,120); }
  coin(){ this.tone(1320,0.1,'square',0.05); this.tone(1760,0.22,'square',0.05,null,0.07); }
  fanfare(rare=false){
    const base=rare?[523,659,784,1046,1318]:[523,659,784,1046];
    base.forEach((fq,i)=>this.tone(fq,0.5,'triangle',0.13,null,i*0.11));
    if(rare) this.noise(0.8,0.05,5200,0.2);
  }
  quest(){ [784,988,1175].forEach((fq,i)=>this.tone(fq,0.35,'triangle',0.1,null,i*0.09)); }
  ui(){ this.tone(880,0.07,'triangle',0.05); }
}
