'use strict';
/* ---------- voice and hit callout ---------- */
let niceAt=0;
function nice(){if(clock-niceAt<.9)return;niceAt=clock;play('soldier-nice','fx');const n=$('nice');n.classList.remove('show');void n.offsetWidth;n.classList.add('show');}

/* ---------- the supplied howl and feeding clip ---------- */
let clipBuf=null,clipSrc=null,clipLoading=false;
function loadClip(){if(!AC||clipBuf||clipLoading)return;clipLoading=true;const s=atob(HOWL_CLIP),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
  AC.decodeAudioData(a.buffer,b=>{clipBuf=b;},()=>{clipLoading=false;});}
function playClip(){if(!AC||!clipBuf){SFX.howl();return;}stopClip();const s=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime;s.buffer=clipBuf;
  g.gain.setValueAtTime(1.1,t);g.gain.setValueAtTime(1.1,t+4.8);g.gain.linearRampToValueAtTime(3.2,t+5.4);  // the feeding part is much quieter than the howl
  s.connect(g);g.connect(BUS);s.start(t);clipSrc=s;}
function stopClip(){if(clipSrc){try{clipSrc.stop();}catch(e){}clipSrc=null;}}

function startCine(draw,end){show(null);ui(false);mode='cine';bits=[];$('cine').classList.remove('hide');$('sub').textContent='';$('fx').style.background='';cine={t:0,fired:{},draw,end};}
function closeCine(){stopVoice();cine=null;bits=[];$('cine').classList.add('hide');$('fx').style.background='';$('moon').classList.add('hide');}
function subtitle(line){if($('sub').textContent!==line)$('sub').textContent=line;}
function shake(eye,n){return[eye[0]+rnd(-n,n),eye[1]+rnd(-n,n),eye[2]];}

/* ---------- leaving the basement: door, pig, howl, pounce ---------- */
function doorScene(){loadClip();startCine(drawDoor,endDoor);}
function drawDoor(dt){
  cine.t+=dt;const t=cine.t;let eye,look,fov=1,W,lights,flash=0,line='';
  const HOWL=8.9,HIT=HOWL+5.4;
  if(t<4.6){W=basement();lights=[...W.lights,[[0,1.6,-6.2],[.4,.7,1.6]]];scenery(W);
    once('creak',.8,()=>SFX.creak());door(smooth((t-1)/2.3)*1.9);
    human(T(I,-1.5,0,-4.6,0,2.6),GEORGE,{t});human(T(I,1.5,0,-4.7,0,-2.6),LENA,{t:t+1});
    const k=smooth((t-3.1)/1.5);eye=[0,1.62+Math.abs(Math.sin(k*9.4))*.04,-3.2-2.2*k];look=[0,1.4,-8];
    if(t>3.2&&t>(cine.nextStep||0)){cine.nextStep=t+.45;SFX.step('wood');}
    if(t<3.1){const reach=smooth(t/.8)*(1-smooth((t-2)/.8)),L=lookOf(hero);seg(I,[.45,.95,-3.4],[.45-.14*reach,1+.15*reach,-3.7-reach],.055,L.shirtM);orb(I,.45-.14*reach,1+.15*reach,-3.73-reach,.05,.045,.065,skinM(L.skin));}
  }else{W=forest();lights=[...W.lights,[[1,2.6,7.5],[1.6,1.8,2.6]]];scenery(W);flash=2;
    once('wind',4.6,()=>SFX.wind(20));once('oink',4.9,()=>SFX.oink());once('oink2',6.3,()=>SFX.oink());once('oink3',7.9,()=>SFX.oink());
    once('howl',HOWL,()=>playClip());
    const camZ=22-6.3*clamp((t-4.6)/4.2,0,1);
    if(t<HOWL&&t>(cine.nextStep||0)){cine.nextStep=t+.55;SFX.step('ground');}
    for(const[x,look0,dz]of[[-1.9,GEORGE,3],[2,LENA,3.4]])human(T(I,x,0,camZ-dz,0,Math.PI),look0,{t:t+x,walk:t<HOWL?t*6:0,amp:t<HOWL?.8:0,...RIFLE_ARMS});
    eye=[0,1.62+(t<HOWL?Math.abs(Math.sin(t*5.7))*.05:0),camZ];look=[.3,.9,7];
    const px=.6,pz=6.5;
    once('pounce',HIT,()=>{SFX.jumpscare();SFX.squeal();buzz([500,80,300]);});
    pig(T(I,px,0,pz,0,1),t,t>=HIT?1:0);if(t>=HIT&&t<HIT+.3)burst([px,.5,pz],3,gloss('#5a0605'),1.6,.04,6);
    let wx=7,wz=5,wy=0,wa=Math.PI,lean=0;const pose={t,walk:0,amp:0,attack:0,howl:0};
    if(t>=HIT-.45){const k=clamp((t-HIT+.45)/.55,0,1);wx=7+(px+.9-7)*k;wz=5+(pz-5)*k;wy=Math.sin(k*Math.PI)*1.3;pose.attack=k*.95;}
    if(t>HIT+.6){lean=.62;pose.attack=0;pose.jaw=.25+Math.abs(Math.sin(t*9))*.4;if(t<20.6&&t>(cine.nextBite||0)){cine.nextBite=t+.62;burst([px,.5,pz],2,gloss('#5a0605'),.8,.02,1);}}
    if(t>20.8){const k=smooth((t-20.8)/.8);lean=.62*(1-k);wa=Math.PI+(Math.atan2(camZ-wz,-wx)-Math.PI)*k;pose.jaw=.3;}
    once('roar',21.3,()=>{stopClip();SFX.roar();buzz([200,100,800]);});
    if(t>22.2&&t<24){pose.howl=1;pose.jaw=.85;}
    if(t>24){const k=(t-24)/1.1;wz+=k*k*5.5;pose.amp=1;pose.walk=t*13;}
    if(t>=HIT-.45)werewolf(T(I,wx,wy-lean*.38,wz,0,face(wa),0),pose,1.1);
    if(t>HIT&&t<HIT+1.1){eye=shake(eye,.09*(1-(t-HIT)/1.1));look=[px,1,pz];fov=.42;}
    else if(t>=HIT+1.1&&t<20.8){eye=mix([0,1.62,15.7],[-.5,1.45,11.5],(t-15.5)/5.3);look=[.7,.75,6.5];fov=.85;}
    else if(t>=20.8){look=mix([.7,.75,6.5],[1,1.7,6.8],(t-20.8)/1);fov=.8;}
    else if(t>HOWL&&t<HIT){look=[.3+Math.sin((t-HOWL)*1.3)*5,1.3,4];}
    line=t<HOWL?(t<6?'':'George: "It is just a pig..."'):t<HIT-1?'George: "What was that howl?"':t<HIT+1.2?'':t<20.8?'George (whispering): "It is eating. Do not move."':'';
  }
  subtitle(line);stepBits(dt);
  $('fx').style.boxShadow='inset 0 0 160px #000';$('fx').style.background=t>4.3&&t<4.9?`rgba(0,0,0,${1-Math.abs(t-4.6)/.3})`:t>24.7?`rgba(0,0,0,${Math.min(1,(t-24.7)*2.5)})`:'';
  render(eye,look,W.env,lights,flash,fov);
  if(t>25.2)endDoor();
}
function endDoor(){stopClip();closeCine();enter('hunt');}

/* ---------- half health: the doctor, the moon, the red werewolf ---------- */
const RFUR=M_('strand','#a82418',{ts:2.4,bump:.08,spec:.15,emit:.12}),RFUR2=M_('strand','#590f0a',{ts:2.6,bump:.08,emit:.1}),RBELLY=M_('strand','#bc4434',{ts:2.6,bump:.07});
function beast(M,pose,scale,red){const from=LIST.length;werewolf(M,pose,scale);if(red){const eye=M_('flat','#ff6a08',{emit:1.7});for(let i=from;i<LIST.length;i++){const m=LIST[i][2];LIST[i][2]=m===FUR?RFUR:m===FUR2?RFUR2:m===BELLY?RBELLY:m===eye?M_('flat','#fff000',{emit:7}):m;}}}
function enrage(){const f=G.foe;Object.assign(f,{red:true,speed:5.9,dmg:99,swing:.45,rest:.55,cd:2,howl:1.6,atk:0,nextRoar:3});G.raged=true;}
const moonCv=document.getElementById('moon'),moonTex=(()=>{const c=canvas(512,x=>{x.fillStyle='#e9e5d2';x.beginPath();x.arc(256,256,200,0,7);x.fill();x.save();x.clip();
  for(let i=0;i<420;i++){const r=rnd(3,i<14?75:i<60?28:11),a=rnd(0,7),d=Math.sqrt(Math.random())*200,cx=256+Math.cos(a)*d,cy=256+Math.sin(a)*d,sh=x.createRadialGradient(cx,cy,0,cx,cy,r);const al=i<14?rnd(.25,.45):rnd(.08,.25);sh.addColorStop(0,`rgba(95,92,82,${al})`);sh.addColorStop(.7,`rgba(95,92,82,${al*.6})`);sh.addColorStop(1,'rgba(95,92,82,0)');x.fillStyle=sh;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();if(i>60&&i%3===0){x.strokeStyle='rgba(255,253,240,.45)';x.lineWidth=1.2;x.beginPath();x.arc(cx,cy,r*.6,2.4,5.6);x.stroke();}}x.restore();});return c;})();
function paintMoon(k){const w=moonCv.width=innerWidth,h=moonCv.height=innerHeight,x=moonCv.getContext('2d'),s=Math.min(w,h)*(.75+k*.1);
  x.fillStyle='#04060f';x.fillRect(0,0,w,h);for(let i=0;i<120;i++){x.fillStyle='rgba(255,255,255,.6)';x.fillRect((i*197)%w,(i*i*83)%h,1.5,1.5);}
  const g2=x.createRadialGradient(w/2,h/2,s*.3,w/2,h/2,s*(.5+k*.4));g2.addColorStop(0,`rgba(200,210,255,${.15+k*.3})`);g2.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g2;x.fillRect(0,0,w,h);
  x.drawImage(moonTex,w/2-s/2,h/2-s/2,s,s);
  if(k<1){x.save();x.beginPath();x.arc(w/2,h/2,s*200/512+1,0,7);x.clip();x.fillStyle='rgba(4,6,15,.96)';x.beginPath();x.arc(w/2-s*.22-s*.9*k,h/2,s*200/512,0,7);x.fill();x.restore();}}
function rageScene(){G.seenRage=true;startCine(drawRage,endRage);lightMusic(7.4);SFX.growl();}
/* what the doctor's camera sees: the real clearing, the werewolf, and the three of you */
function feed(t){
  const W=forest(),f=G.foe,p=G.p,a=Math.atan2(p.z-f.z,p.x-f.x);scenery(W);
  werewolf(T(I,f.x,0,f.z,0,face(a)),{t:t*2,attack:(t*.9)%1,howl:t%3>2?1:0},1.1);
  const hurt=(t*.9)%1>.7?.15:0;
  human(T(I,p.x,0,p.z,0,face(a+Math.PI)),lookOf(hero),{t,lean:hurt,...RIFLE_ARMS});
  [G.g,G.l].forEach((q,i)=>q&&human(T(I,q.x,0,q.z,0,face(Math.atan2(f.z-q.z,f.x-q.x))),i?LENA:GEORGE,{t:t+i,...RIFLE_ARMS}));
  const mx=(f.x+p.x)/2,mz=(f.z+p.z)/2,d=Math.max(5,Math.hypot(p.x-f.x,p.z-f.z)*.8+3.5);
  render([mx+Math.cos(a+1.35)*d,4.2,mz+Math.sin(a+1.35)*d],[mx,1,mz],{...W.env,sky:[.3,.36,.55],fogD:.012},[...W.lights,[[mx,4,mz],[4,4,5]]],1,.75,[640,384]);
  capture();
}
function drawRage(dt){
  cine.t+=dt;const t=cine.t;let eye,look,line='',W,lights,fov=.9,flash=0;
  $('moon').classList.toggle('hide',!(t>=7.5&&t<11.5));
  if(t<7.5){if((cine.n=(cine.n||0)+1)%5===1)feed(t);W=lab();lights=[...W.lights,[[0,1.7,-5.2],[.6,2,1.4]]];scenery(W);
    const dark=M_('metal','#2c3236',{ts:2,spec:.8}),hit=t>4;
    draw(GEO.box,T(I,0,.95,-5.6,0,0,0,1.3,.05,.6),dark);for(const s of[-1,1])draw(GEO.box,T(I,s*1.15,.46,-5.6,0,0,0,.08,.46,.5),dark);
    draw(GEO.box,T(I,0,1.55,-6.05,0,0,0,.75,.47,.05),dark);draw(GEO.slab,T(I,0,1.55,-5.985,0,0,0,.69,.41,.006),M_('screen','#ffffff'));
    let arm=[[-.3,1.15,.2],[-.24,1.05,.42]],lean=0;
    if(t>2.8&&t<4){const k=smooth((t-2.8)/1);arm=[mix([-.3,1.15,.2],[-.45,1.65,.05],k),mix([-.24,1.05,.42],[-.35,2.05,.2],k)];}
    if(hit){arm=[[-.3,1.22,.26],[-.18,1.0,.58]];lean=.12;}
    const turned=smooth((t-4.6)/.6),da=-Math.PI/2+turned*Math.PI;
    human(T(I,0,0,-4.6,0,face(da)),DOC,{t,armR:arm,lean,headX:hit?-.1:.05,headY:t>2&&t<2.8?Math.sin(t*25)*.12:0});
    once('punch',4,()=>{thump(0,1);SFX.crack();buzz(200);burst([.2,1.05,-5.2],18,gloss('#eee'),2,.04,2);});
    if(t<4.6){eye=mix([1.3,1.9,-2.6],[.9,1.8,-3.3],t/4.6);look=[0,1.35,-5.7];}else{eye=mix([.5,1.65,-2.5],[.2,1.7,-3.2],(t-4.8)/2.5);look=[0,1.5,-4.6];}
    if(t>4&&t<4.5)eye=shake(eye,.06);
    line=t<2.5?'Dr Papasavvas is watching on his camera...':t<4.8?'Dr Papasavvas: "NO! They are beating him!"':'Dr Papasavvas: "IM GONNA MAKE HIM STRONGER!"';
  }else{W=forest();const f=G.foe;lights=[...W.lights];scenery(W);flash=2;
    if(t<11.5){paintMoon(smooth((t-7.9)/2.6));line=t<10?'':'The moon is full.';once('moonhum',7.6,()=>{tone(55,110,3.8,.3,'sawtooth',0,{attack:2,wet:1});tone(880,1320,3.5,.05,'sine',0,{attack:2,wet:1});});
      eye=[0,2,20];look=[0,3,0];}
    else{const k=smooth((t-11.8)/2.2),red=t>12.2;
      beast(T(I,f.x,0,f.z,0,face(Math.atan2(G.p.z-f.z,G.p.x-f.x))),{t:t*2,howl:1,jaw:.85},1.08+.42*k,red);
      lights.push([[f.x,2,f.z+1],[2+k*3,.4,.2]]);
      once('rage',11.6,()=>{SFX.roar();buzz([300,100,900]);});once('red',12.2,()=>{SFX.jumpscare();});
      const a=Math.atan2(G.p.z-f.z,G.p.x-f.x),d=8.6-k;eye=shake([f.x+Math.cos(a)*d,1.4,f.z+Math.sin(a)*d],k*.06);look=[f.x,2.1,f.z];
      line='The werewolf is enraged!';}
  }
  subtitle(line);stepBits(dt);$('fx').style.boxShadow='inset 0 0 160px #000';
  $('fx').style.background=t>12.1&&t<12.5?`rgba(255,40,20,${1-(t-12.1)/.4})`:'';
  render(eye,look,W.env,lights,flash,fov);
  if(t>15.5)endRage();
}
function endRage(){stopMusic();closeCine();enrage();mode='play';ui(true);}
