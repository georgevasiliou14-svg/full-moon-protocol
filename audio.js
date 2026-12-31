'use strict';
/* All sound is synthesised here: no audio files. */
let AC=null,NB=null,BUS=null,VERB=null,MUSIC=null;
function audio(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();setupAudio();}if(AC.state==='suspended'&&AC.resume)AC.resume();}catch(e){AC=null;}}
function setupAudio(){
  const n=AC.sampleRate;NB=AC.createBuffer(1,n*3,n);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=8;comp.connect(AC.destination);
  BUS=AC.createGain();BUS.gain.value=.9;BUS.connect(comp);
  const ir=AC.createBuffer(2,n*1.6|0,n);for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/x.length,3);}
  const conv=AC.createConvolver();conv.buffer=ir;VERB=AC.createGain();VERB.gain.value=.28;VERB.connect(conv);conv.connect(comp);
}
function env(vol,t,dur,attack,dest,wet){const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(dest||BUS);if(wet){const s=AC.createGain();s.gain.value=wet;g.connect(s);s.connect(VERB);}return g;}
function hiss(freq,dur,vol,type='lowpass',when=0,o={}){if(!AC)return;const t=AC.currentTime+when,s=AC.createBufferSource(),f=AC.createBiquadFilter();s.buffer=NB;f.type=type;f.frequency.setValueAtTime(freq,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+dur);f.Q.value=o.q||.8;s.connect(f);f.connect(env(vol,t,dur,o.attack||.003,o.dest,o.wet));s.start(t,Math.random());s.stop(t+dur+.05);}
function tone(a,b,dur,vol,type='sawtooth',when=0,o={}){if(!AC)return;const t=AC.currentTime+when,s=AC.createOscillator();s.type=type;s.frequency.setValueAtTime(a,t);s.frequency.exponentialRampToValueAtTime(b,t+dur);s.connect(env(vol,t,dur,o.attack||.004,o.dest,o.wet));s.start(t);s.stop(t+dur+.05);}
function drive(k){const s=AC.createWaveShaper(),c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;c[i]=Math.tanh(x*k);}s.curve=c;return s;}
/* throaty animal voice: distorted vocal cords, rasp, mouth resonances and breath */
function voice(when,dur,f0,f1,vol,o={}){
  if(!AC)return;const t=AC.currentTime+when,mix=AC.createGain(),dist=drive(o.drive||6),am=AC.createGain();am.gain.value=.7;
  const lfo=AC.createOscillator(),depth=AC.createGain();lfo.type='square';lfo.frequency.value=o.rasp||31;depth.gain.value=.3;lfo.connect(depth);depth.connect(am.gain);lfo.start(t);lfo.stop(t+dur+.1);
  for(const m of[1,1.012,.5,1.5]){const s=AC.createOscillator(),g=AC.createGain();s.type='sawtooth';g.gain.value=m===1.5?.15:.35;
    s.frequency.setValueAtTime(f0*m,t);s.frequency.linearRampToValueAtTime(f0*m*1.35,t+dur*.25);s.frequency.exponentialRampToValueAtTime(f1*m,t+dur);s.connect(g);g.connect(mix);s.start(t);s.stop(t+dur+.1);}
  const br=AC.createBufferSource(),bg=AC.createGain();br.buffer=NB;bg.gain.value=o.breath||.5;br.connect(bg);bg.connect(mix);br.start(t,Math.random());br.stop(t+dur+.1);
  mix.connect(dist);dist.connect(am);const out=env(vol,t,dur,o.attack||.08,o.dest,o.wet===undefined?.7:o.wet);
  for(const[fr,q,g]of[[o.form||380,3,1],[(o.form||380)*2.4,5,.7],[2600,6,.18],[120,.7,.9]]){const f=AC.createBiquadFilter(),v=AC.createGain();f.type=fr===120?'lowpass':'bandpass';f.frequency.value=fr;f.Q.value=q;v.gain.value=g;am.connect(f);f.connect(v);v.connect(out);}
}
const thump=(when,vol=.8,dest)=>{tone(110,38,.28,vol,'sine',when,{dest,wet:.2});hiss(300,.09,vol*.5,'lowpass',when,{dest});};
let stepSide=0;
const SFX={
  shot(big){hiss(big?5000:7000,.04,.8,'highpass');hiss(big?2400:3800,big?.5:.24,.8,'lowpass',0,{to:300,wet:big?.6:.3});tone(big?170:230,40,.13,.6,'triangle');hiss(900,big?.9:.4,.12,'bandpass',.05,{wet:1});},
  step(surface){stepSide^=1;const p=stepSide?1:.85;
    if(surface==='wood'){tone(95*p,55,.09,.3,'sine');hiss(700*p,.07,.25);if(Math.random()<.25)tone(420*p,300,.16,.035,'sawtooth',.04);}
    else if(surface==='tile'){hiss(3200*p,.025,.2,'bandpass');tone(120*p,60,.07,.2,'sine');}
    else{tone(80*p,45,.08,.25,'sine');for(let i=0;i<5;i++)hiss(rnd(1400,3600)*p,rnd(.015,.04),rnd(.06,.16),'bandpass',i*.016+rnd(0,.01));}},
  growl(){voice(0,1.3,75,52,.55,{rasp:24,form:300});},
  /* lion roar layered with gorilla hoots and chest beats */
  roar(){[0,.17,.34].forEach((d,i)=>voice(d,.16,150+i*35,230+i*50,.3,{form:520,rasp:9,breath:.15,drive:3,attack:.02}));
    for(let i=0;i<8;i++)thump(.52+i*.085,.55);
    voice(1.15,2.6,105,48,1,{rasp:34,form:420,drive:10,breath:.8,attack:.12});voice(1.2,2.4,160,70,.45,{rasp:27,form:700,breath:.6,attack:.2});voice(1.15,2.7,52,34,.6,{rasp:18,form:220});
    voice(3.9,.7,70,45,.35,{rasp:22,form:300});},
  howl(){if(!AC)return;tone(230,620,1.1,.14,'sawtooth',0,{attack:.4,wet:1});tone(232,625,1.1,.14,'triangle',0,{attack:.4,wet:1});tone(620,250,1.6,.16,'triangle',1,{attack:.05,wet:1});},
  crack(){hiss(5200,.09,.7,'highpass');for(let i=0;i<6;i++)tone(rnd(2500,6000),rnd(1800,3000),.06,.14,'triangle',i*.035);},
  glass(){hiss(1800,.12,1,'highpass');thump(0,.9);hiss(4200,1.1,.55,'highpass',0,{wet:.8});
    for(let i=0;i<70;i++){const d=Math.pow(Math.random(),1.8)*1.7,f=rnd(2200,8500);tone(f,f*rnd(.9,1),rnd(.03,.22),rnd(.04,.16),Math.random()<.5?'sine':'triangle',d,{wet:.5});if(i%4===0)hiss(rnd(3000,7000),.05,.2,'bandpass',d,{q:6});}},
  creak(){if(!AC)return;tone(300,300,.06,.25,'square');hiss(1500,.05,.3,'bandpass',.05);
    [[.25,.7,150,240],[1,.5,230,170],[1.55,.6,140,320]].forEach(([d,l,a,b])=>voice(d,l,a,b,.28,{rasp:47,form:900,breath:.05,drive:2,wet:.4,attack:.1}));thump(2.25,.45);},
  chomp(){hiss(rnd(600,1100),.09,.5,'bandpass',0,{q:2});tone(130,60,.1,.3,'square');hiss(rnd(2000,3500),.04,.2,'bandpass',.07,{q:4});hiss(500,.16,.3,'lowpass',.1);},
  oink(){voice(0,.13,190,150,.22,{form:750,rasp:55,breath:.3,drive:3,wet:.2,attack:.02});voice(.19,.16,210,140,.2,{form:700,rasp:50,breath:.3,drive:3,wet:.2,attack:.02});},
  squeal(){if(!AC)return;tone(900,1900,.25,.3,'sawtooth');tone(1900,1100,.6,.28,'sawtooth',.25,{wet:.6});tone(1910,1250,.55,.18,'square',.3);},
  jumpscare(){[93,139,147,415,622,988].forEach(f=>tone(f,f*.93,1.3,.3,'sawtooth',0,{wet:.6}));thump(0,1);hiss(3500,.7,.8,'highpass');hiss(900,1.2,.6,'lowpass',0,{to:90});voice(.02,1.4,190,80,1,{rasp:40,form:800,drive:12,breath:1,attack:.015});},
  snap(){hiss(2600,.03,.5,'bandpass',0,{q:3});hiss(1500,.05,.35,'bandpass',.03,{q:3});},
  wind(dur){hiss(350,dur,.14,'bandpass',0,{attack:1.5,to:520,q:.6});for(let t=.3;t<dur;t+=rnd(.3,.8)){tone(4400,4400,.04,.012,'sine',t);tone(4400,4400,.04,.012,'sine',t+.07);}},
  click(){hiss(3500,.04,.2,'highpass');tone(900,500,.03,.08,'square');},
  eat(){for(let i=0;i<3;i++)hiss(900,.1,.25,'lowpass',i*.14);},
  hurt(){voice(0,.3,190,110,.35,{form:650,rasp:20,breath:.2,drive:2,wet:.1,attack:.02});thump(0,.5);},
  bubble(){tone(rnd(250,600),rnd(700,1100),.12,.08,'sine');},
  power(){[440,554,659,880].forEach((f,i)=>tone(f,f,.35,.18,'triangle',i*.11,{wet:.5}));}
};

/* ---------- cutscene music: bass guitar and drums ---------- */
const STRINGS={};
/* Karplus-Strong plucked string */
function pluck(freq){if(STRINGS[freq])return STRINGS[freq];const r=AC.sampleRate,n=r*.7|0,b=AC.createBuffer(1,n,r),d=b.getChannelData(0),p=Math.round(r/freq);
  let last=0;for(let i=0;i<p;i++){last=(last+Math.random()*2-1)*.5;d[i]=last*2;}for(let i=p;i<n;i++)d[i]=(d[i-p]+d[i-p+1])*.4985;return STRINGS[freq]=b;}
function bass(when,freq,vol,dest){const t=AC.currentTime+when,s=AC.createBufferSource(),dist=drive(3),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=pluck(freq);f.type='lowpass';f.frequency.value=1100;g.gain.value=vol;s.connect(dist);dist.connect(f);f.connect(g);g.connect(dest);s.start(t);s.stop(t+.65);}
function startMusic(){
  stopMusic();if(!AC)return;const m=AC.createGain();m.gain.value=.55;m.connect(BUS);MUSIC=m;
  const beat=60/140,E=41.2,G_=49,A=55,Bb=58.27,D=36.71,riff=[E,E,G_,E,E,A,Bb,A, E,E,G_,E,D,D,G_,A];
  for(let i=0,t=0;t<33;i++,t=i*beat/2){const loud=t>14,quiet=t>23.4&&t<27.6;
    bass(t,riff[i%16]*(t<4.5&&i%2?2:1),quiet?.45:.75,m);
    if(t<4.5)continue;
    if(i%4===0||(loud&&i%8===3))thump(t,quiet?.35:.8,m);
    if(t>10&&!quiet){if(i%8===4){hiss(1800,.16,.55,'bandpass',t,{dest:m});tone(190,120,.1,.3,'triangle',t,{dest:m});}hiss(7500,.04,i%2?.1:.18,'highpass',t,{dest:m});}
    if(loud&&!quiet&&i%16>12)tone(150-(i%16-12)*22,60,.2,.45,'sine',t,{dest:m});}
  for(const t of[10.3,15,21.5,27.6])hiss(5000,1.6,.35,'highpass',t,{dest:m});
}
/* the doctor's theme: a light, sneaky music box with plucked bass */
function lightMusic(length=34){
  stopMusic();if(!AC)return;const m=AC.createGain();m.gain.value=.5;m.connect(BUS);MUSIC=m;
  const step=60/104/2,tune=[659,0,784,659,880,0,831,0, 659,0,988,880,784,0,659,0, 587,0,698,587,784,0,740,0, 659,831,988,0,880,0,0,0],low=[110,0,0,0,165,0,0,0,110,0,0,0,165,0,0,0,98,0,0,0,147,0,0,0,82,0,0,0,110,0,0,0];
  for(let i=0;i*step<length;i++){const t=i*step,n=tune[i%32];
    if(n){tone(n,n,.55,.11,'sine',t,{dest:m,wet:.7,attack:.005});tone(n*2,n*2,.25,.03,'triangle',t,{dest:m,wet:.7,attack:.005});}
    if(low[i%32])bass(t,low[i%32],.35,m);
    if(i%4===2)hiss(7000,.03,.05,'highpass',t,{dest:m});}
}
function stopMusic(){if(!MUSIC)return;const m=MUSIC;MUSIC=null;m.gain.setTargetAtTime(0,AC.currentTime,.12);setTimeout(()=>m.disconnect(),700);}
