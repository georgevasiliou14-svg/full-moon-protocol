'use strict';
/* ---------- mission 2: the neighbourhood ---------- */
let _street;
function car(W,x,z,col,ry=0){const M=T(I,x,0,z,0,ry),paint=M_('metal',col,{ts:1,spec:1.4,bump:.003}),gls=M_('flat','#1a2a3a',{spec:3}),add=(g,m,mat)=>W.add(g,m,mat);
  add(GEO.soft,T(M,0,.65,0,0,0,0,.9,.38,2),paint);add(GEO.soft,T(M,0,1.08,-.15,0,0,0,.8,.34,1.05),gls);add(GEO.soft,T(M,0,1.38,-.2,0,0,0,.76,.09,.8),paint);
  for(const sx of[-.86,.86]){for(const sz of[-1.3,1.3]){add(GEO.cyl,T(M,sx-.11,.36,sz,0,0,-Math.PI/2,.36,.22,.36),M_('leather','#111114',{ts:6}));add(GEO.cyl,T(M,sx-.12,.36,sz,0,0,-Math.PI/2,.18,.24,.18),M_('metal','#c8ccd0',{ts:3,spec:1.2}));}
    add(GEO.ball,T(M,sx*.65,.7,1.96,0,0,0,.14,.1,.06),glow('#fff0c0'));add(GEO.ball,T(M,sx*.65,.7,-1.96,0,0,0,.14,.08,.05),glow('#c01810'));}}
function street(){
  if(_street)return _street;
  const W=world({outdoor:true,sun:[.4,.7,.5],sunC:[.75,.8,1],sky:[.17,.2,.3],gnd:[.07,.065,.055],fog:[.1,.12,.18],fogD:.017,top:[.03,.05,.13],hor:[.22,.2,.28]});
  const R=scatter(4471),r=(a,b)=>a+R()*(b-a);
  W.add(GEO.box,T(I,0,-.5,-30,0,0,0,24,.5,66),M_('ground','#8a9a6a',{ts:.3,bump:.06}));
  W.add(GEO.box,T(I,0,.004,-30,0,0,0,4,.01,61),M_('stone','#55565c',{ts:2.4,bump:.015,spec:.25}));
  for(let z=-89;z<30;z+=3.4)W.add(GEO.box,T(I,0,.022,z,0,0,0,.09,.004,.9),M_('flat','#e8c040'));
  for(const s of[-1,1]){W.add(GEO.box,T(I,s*5,.03,-30,0,0,0,1,.03,61),M_('tile','#9a968e',{ts:.8,bump:.03}));
    W.wall(s*14-.3,-91,s*14+.3,31,1.6,M_('plank','#d8d0c0',{ts:1.5}));
    for(let z=22;z>-36;z-=11){const x=s*10.5,col=['#b08878','#9aa0a8','#c8b890','#8a6a5a'][(R()*4)|0],wall=M_('brick',col,{ts:.6,bump:.05});W.wall(x-2.6,z-3,x+2.6,z+3,3.2,wall);
      W.add(GEO.cone,T(I,x,3.2,z,0,0,0,4.4,1.9,4.6),M_('plank','#4a3038',{ts:.8,bump:.04}));
      W.add(GEO.box,T(I,x-s*2.62,1.05,z,0,0,0,.05,1.05,.55),M_('plank','#5a3a24',{ts:1.2}));
      for(const k of[-1.9,1.9]){W.add(GEO.box,T(I,x-s*2.62,1.8,z+k,0,0,0,.04,.5,.55),glow('#c89440'));W.add(GEO.box,T(I,x-s*2.66,1.8,z+k,0,0,0,.02,.5,.03),M_('plank','#2a1a10'));}}
    for(let z=20;z>-38;z-=12){W.add(GEO.cyl,T(I,s*4.3,0,z,0,0,0,.07,3.4,.07),M_('metal','#333'));W.add(GEO.ball,T(I,s*4.1,3.45,z,0,0,0,.17,.12,.17),glow('#ffd088'));W.lights.push([[s*3.9,3.2,z],[2.6,2,1.2]]);W.circles.push([s*4.3,z,.12]);}
    for(let i=0;i<34;i++){const x=s*r(6.6,13),z=r(-38,28);W.add(GEO.soft,T(I,x,.2,z,0,r(0,6),0,r(.3,.6),r(.25,.5),r(.3,.6)),M_('fur','#2c5a2a',{ts:1.6,bump:.12}));}}
  for(let z=-42;z>-90;z-=2.6)for(const s of[-1,1]){const x=s*r(7,12.5),zz=z+r(-1,1),h=r(3.5,6);W.add(GEO.taper,T(I,x,0,zz,0,0,0,.22,h,.22),M_('bark','#7a6450',{ts:.9,bump:.08}));
    for(let k=0;k<4;k++){const q=1.5-k*.28;W.add(GEO.cone,T(I,x,1.6+k*(h-1.4)/4,zz,0,r(0,6),0,q,1.4,q),M_('fur','#24482c',{ts:.8,bump:.12}));}W.circles.push([x,zz,.3]);}
  for(const z of[-50,-66,-82]){W.add(GEO.ball,T(I,4.6,3.4,z,0,0,0,.16,.12,.16),glow('#ffd088'));W.add(GEO.cyl,T(I,4.6,0,z,0,0,0,.07,3.4,.07),M_('metal','#333'));W.lights.push([[4.2,3.2,z],[2.6,2,1.2]]);}
  car(W,-2.6,12,'#2a5ab0');car(W,2.6,-27,'#c8c8c8',Math.PI);car(W,1.6,-14,'#b02820',.3);
  W.boxes.push([-3.5,10,-1.7,14],[1.7,-29,3.5,-25],[.4,-16,2.8,-12]);
  W.wall(-14,30,14,31,1.6,M_('plank','#d8d0c0',{ts:1.5}));W.wall(-14,-92,14,-91,1.6,M_('stone','#8c8a84',{ts:.5,bump:.08}));
  for(const x of[-5,5]){W.add(GEO.cyl,T(I,x,0,-6,0,0,0,.5,.9,.5),M_('metal','#2a6090',{ts:2,spec:.8}));W.circles.push([x,-6,.5]);}
  return _street=W.done();
}
/* lattice tower crane that topples about its base */
function crane(fall){const B=T(I,-7,0,-14,0,0,-fall*1.405),y=M_('metal','#e0a818',{ts:2,spec:.9});
  for(const sx of[-.35,.35])for(const sz of[-.35,.35])draw(GEO.box,T(B,sx,6,sz,0,0,0,.055,6,.055),y);
  for(let i=0;i<12;i++)for(const sz of[-.35,.35]){seg(B,[-.35,i,sz],[.35,i+1,sz],.03,y,GEO.cyl);seg(B,[sz,i,.35],[sz,i+1,-.35],.03,y,GEO.cyl);}
  draw(GEO.box,T(B,0,12.2,0,0,0,0,.6,.35,.5),y);draw(GEO.box,T(B,0,12.3,-2,0,0,0,.18,.14,3.2),y);draw(GEO.box,T(B,0,12,2,0,0,0,.5,.3,.6),M_('stone','#777'));seg(B,[0,12.2,-4.6],[0,9.4,-4.6],.02,M_('metal','#222'),GEO.cyl);}
const NPCS=[
  {name:'Mrs Chen',voice:'npcf',x:-4.7,z:17,look:{skin:'#f0c4a4',hairC:'#9a9a96',shirtM:M_('cloth','#8a5a9a',{ts:5}),pantsM:M_('cloth','#4a4a58',{ts:5}),shoesM:M_('leather','#3a2a20',{ts:5})},
    talk:['Oh my goodness, you are bleeding! Are you okay?',[['A werewolf got me.','A werewolf? I saw something huge run past my window. Take this bandage.','bandage'],['I am fine, just a scratch.','That is no scratch, love. Please look after yourself.']]]},
  {name:'Marcus',voice:'npcm',x:4.7,z:10,look:{skin:'#5c3826',hairC:'#1d1815',beard:'Full',shirtM:M_('plaid','#35629c',{ts:4}),pantsM:M_('denim','#2a2a30',{ts:5}),shoesM:M_('leather','#1c1a18',{ts:5})},
    talk:['Whoa, mate. What happened to your arm?',[['We fought the thing in the woods.','You and George did? Legends. Here, you look hungry.','burger'],['You should get inside.','Inside? With all that howling? Maybe you are right.']]]},
  {name:'Priya',voice:'npcf',x:-4.7,z:4,look:{skin:'#c9946c',hairC:'#1d1815',shirtM:M_('leather','#2a3a2a',{ts:5,spec:.5}),pantsM:M_('denim','#40597e',{ts:5}),shoesM:M_('cloth','#e4e2dc',{ts:5})},
    talk:['Hey, are you okay? You are covered in blood.',[['Most of it is from the werewolf.','I am a nurse. Hold still... there, that should help.','medkit'],['Have you seen Dr Papasavvas?','The scientist? He bought a lot of strange equipment last month.']]]},
  {name:'Old Tom',voice:'npcm',x:4.7,z:-2,look:{skin:'#d9ac90',hairC:'#c8c8c4',beard:'Wizard',bald:true,shirtM:M_('cloth','#7a6a4a',{ts:5}),pantsM:M_('cloth','#4a4438',{ts:5}),shoesM:M_('leather','#2a1c12',{ts:5})},
    talk:['You are limping. You alright, kid?',[['I will live. Stay safe.','I heard little yips in the drains. Little ones. Keep your eyes open.'],['What do you know about werewolves?','Only that the big ones are never alone.']]]}
];
const SOLDIER={skin:'#c9946c',hairC:'#2a2a20',shirtM:M_('camo','#c8d0b0',{ts:4}),pantsM:M_('camo','#b0b898',{ts:4}),shoesM:M_('leather','#1c1a18',{ts:5})};

function setupStreet(){
  G.world=street();G.p={x:0,z:24,a:-Math.PI/2};G.g={x:1.6,z:24.6,a:-Math.PI/2};G.pick=[];G.foe=null;G.phase='walk';
  G.npcs=NPCS.map(n=>({...n,a:0,hp:2,done:false,down:false}));G.minis=[];G.soldiers=[];G.fires=[];G.bucket=false;G.crane=0;
  const at=G.checkpoint||'walk';if(at==='attack')spawnAttack();
  else if(at!=='walk'){G.attacked=true;G.crane=at==='repair'?1:0;G.soldiers=[[-3,-19],[3,-20],[-1,-22]].map(([x,z])=>({x,z,a:Math.PI/2,cd:1,walk:0,side:1,stuck:0,shot:0}));
    G.p.z=at==='march'?-20:-2;G.g.z=G.l.z=G.p.z+1;
    if(at==='repair'){G.phase='repair';G.tools=false;G.fixes=FIXES.map(f=>({...f,p:0}));}if(at==='ask'){G.phase='ask';G.clues=0;G.npcs.forEach((n,i)=>{n.clue=CLUES[i];});}
    if(at==='march'){G.phase='march';G.waves=[-32,-48,-66];}}
}
function spawnAttack(){
  G.attacked=true;G.crane=1;G.phase=G.checkpoint='attack';
  G.minis=[[-7,-5],[7,-9],[-7,-24],[7,-20],[-3,-31],[4,8]].map(([x,z])=>({x,z,hp:90,h:1.3,a:0,cd:1,atk:0,walk:0,side:1,stuck:0,dead:0}));
  G.soldiers=[[-3,-33],[3,-33],[-1,-36]].map(([x,z])=>({x,z,a:Math.PI/2,cd:rnd(.5,1.5),walk:0,side:1,stuck:0,shot:0}));
  G.fires=[[1.6,-14],[-1.2,-12],[3.3,-16.5],[-3,-16],[-.4,-9]].map(([x,z])=>({x,z,out:0}));
  G.pick=[{id:'ammo',x:-5,y:.2,z:0,ry:0},{id:'ammo',x:5,y:.2,z:-19,ry:0},{id:'bandage',x:-5,y:.2,z:-19,ry:0}];
}
function endAttack(){if(cine&&cine.home)cine.home.forEach((h,i)=>Object.assign(G.minis[i],h,{atk:0}));closeCine();G.crane=1;brief('The neighbourhood is under attack',`${esc(hero.name)}, a crane hit a car and started a fire. Grab a water bucket from a blue barrel, get close to a fire and press FIRE to throw it. The military will shoot the mini werewolves, and you can too. Keep out of the flames.`,()=>{show(null);mode='play';ui(true);});}
function attackScene(){spawnAttack();G.crane=0;startCine(drawAttack,endAttack);}
function drawAttack(dt){
  cine.t+=dt;const t=cine.t;let eye,look,line='';
  once('howl',.2,()=>{SFX.howl();});once('yips',1.4,()=>{SFX.growl();SFX.squeal();});
  once('crash',7.4,()=>{thump(0,1);thump(.12,1);SFX.glass();hiss(500,1.8,.9,'lowpass',0,{wet:1});buzz([600,100,400]);burst([1.6,1.4,-14],30,GLASS,5,.1,3);});
  once('fire',8,()=>{hiss(900,4,.3,'bandpass',0,{attack:1});});once('army',10,()=>{voiceLine('soldier','Military! Get back!');});
  G.phase='attack';
  // five of them swarm the foot of the crane, claw and bite the steel until it gives way
  const home=cine.home||(cine.home=G.minis.map(m=>({x:m.x,z:m.z,a:m.a}))),ring=[[-.95,.2],[.95,0],[0,1],[0,-1],[-.7,-.8]];
  G.minis.forEach((m,i)=>{if(i>4)return;const to={x:-7+ring[i][0],z:-14+ring[i][1]},k=clamp((t-1)/2,0,1),from={x:-7+ring[i][0]*5+(i%2?1.5:-1),z:-14+ring[i][1]*5+(i-2)};
    if(t<7.6){m.x=from.x+(to.x-from.x)*k;m.z=from.z+(to.z-from.z)*k;m.a=Math.atan2(-14-m.z,-7-m.x);m.amp=k<1?1:0;m.walk=t*13+i;m.atk=k>=1&&t<6.6?((t*1.6+i*.21)%1)||.01:0;}
    else{const h=home[i];m.x=h.x;m.z=h.z;m.a=h.a;m.atk=0;}});
  if(t>3&&t<6.6&&t>(cine.clang||0)){cine.clang=t+.27;tone(rnd(300,700),rnd(120,260),.18,.22,'square',0,{wet:.6});hiss(rnd(2500,5000),.08,.35,'bandpass',0,{q:5});
    const q=rnd(0,6.3);burst([-7+Math.cos(q)*.45,rnd(.4,1.6),-14+Math.sin(q)*.45],7,glow('#ffc840'),2.4,.022,.45);burst([-7,rnd(.3,1.2),-14],2,M_('metal','#e0a818',{ts:2}),2,.06,1);}
  once('groan',4.8,()=>{SFX.creak();});once('snap',6.2,()=>{SFX.crack();thump(0,1);SFX.creak();});
  const shudder=t>3&&t<6.4?Math.sin(t*34)*.006*(t-3):0;
  G.crane=Math.pow(clamp((t-6.2)/1.2,0,1),2)+shudder;
  if(t<6.4){eye=mix([-1.2,1.7,-7.5],[-3.6,1.5,-10.6],t/6);look=[-7,1.3+smooth((t-5.6)/1)*2,-14];line=t<3?'Mini werewolves pour out of the drains!':'They are tearing the crane apart!';}
  else if(t<10){eye=mix([4.5,2.6,-1],[4,2.2,-4],(t-6.4)/3.6);look=mix([-6,7,-14],[1,1,-14],(t-6.6)/1);if(t>7.4&&t<8)eye=shake(eye,.12);line=t<7.4?'The crane is coming down!':'It crushed a car. Fire!';}
  else{for(const s of G.soldiers){s.z=-33+(t-10)*2.4;s.walk=t*9;s.amp=1;}eye=[2,1.7,-19];look=[0,1.3,-30];line='The military has arrived.';}
  subtitle(line);$('fx').style.boxShadow='inset 0 0 160px #000';
  drawStreet(eye,look,t>8);stepBits(dt);
  render(eye,look,G.world.env,streetLights,t<6.4?1:0,.95);
  if(t>13)endAttack();
}
let streetLights=[];
/* queue up everything in the street that the camera can see */
function drawStreet(eye,look,burning){
  const f=norm(sub(look,eye)),sees=o=>{const dx=o.x-eye[0],dz=o.z-eye[2];return Math.hypot(dx,dz)<34&&dx*f[0]+dz*f[2]>-2;};
  streetLights=[...G.world.lights];scenery(G.world);crane(G.crane);
  for(const n of G.npcs){if(!sees(n))continue;const a=Math.atan2(eye[2]-n.z,eye[0]-n.x);human(T(I,n.x,0,n.z,0,face(a)),n.look,{t:clock+n.z,fall:n.down?1:0,headY:n.done?0:Math.sin(clock+n.z)*.1,armR:!n.done&&!n.down&&!G.attacked?[[-.3,1.2,.12],[-.16,1.3,.32]]:null});
    if(!n.done&&!n.down&&!G.attacked)orb(I,n.x,2.15+Math.sin(clock*4)*.04,n.z,.06,.09,.06,glow('#ffd040'));}
  for(const m of G.minis){if(!sees(m))continue;beast(T(I,m.x,0,m.z,0,face(m.a)),{t:clock*1.6+m.z,walk:m.walk,amp:m.amp,attack:m.atk,fall:m.dead?Math.min(1,m.dead*2):0},m.size||.55,false);}
  drawRepair();drawMap();
  for(const s of G.soldiers){if(!sees(s))continue;const M=T(I,s.x,0,s.z,0,face(s.a));human(M,SOLDIER,{t:clock+s.x,walk:s.walk,amp:s.amp,...(s.down>0?{fall:1}:RIFLE_ARMS)});if(s.down>0)continue;
    draw(GEO.ball,T(M,0,1.82,.01,0,0,0,.14,.1,.15),M_('camo','#98a080',{ts:6}));gun('rifle',T(M,-.08,1.26,.42));if(s.shot>0){orb(M,-.08,1.3,1.06,.07,.07,.13,glow('#ffd060'));streetLights.push([[s.x,1.4,s.z],[4,2.6,1]]);}}
  if(burning&&G.phase==='attack')for(const o of G.fires){if(o.out){if(o.out>clock-2&&sees(o))for(let i=0;i<4;i++)orb(I,o.x+Math.sin(i*2)*.3,.3+(clock-o.out)*.8+i*.15,o.z+Math.cos(i*2)*.3,.25,.2,.25,M_('flat','#ccc',{a:.18}));continue;}
    if(!sees(o))continue;streetLights.push([[o.x,1.1,o.z],[5+Math.sin(clock*17+o.x)*1.2,2,.4]]);
    for(let i=0;i<16;i++){const k=(clock*1.7+i*.37)%1,a=i*2.4,d=.1+(i%4)*.15;draw(GEO.cone,T(I,o.x+Math.cos(a)*d,.02+k*.25,o.z+Math.sin(a)*d,Math.sin(clock*9+i)*.18,a,Math.cos(clock*7+i)*.18,.16*(1-k*.6),.25+(1-k)*.6,.16*(1-k*.6)),M_('flat',i%4===0?'#ffc030':i%2?'#ff5008':'#d02800',{emit:2.2,a:.62}));}
    for(let i=0;i<5;i++){const k=(clock*.35+i*.2)%1;orb(I,o.x+Math.sin(i*3+clock)*.3*k,1.2+k*3.5,o.z+k*.5,.2+k*.5,.2+k*.4,.2+k*.5,M_('flat','#181616',{a:.32-k*.25}));}}
  for(const x of[-5,5]){const M=T(I,x*.82,0,-6);draw(GEO.taper,T(M,0,.32,0,Math.PI,0,0,.2,.32,.2),M_('metal','#8a9298',{ts:3}));draw(GEO.cyl,T(M,0,.29,0,0,0,0,.17,.01,.17),M_('flat','#3090d0',{spec:3,emit:.4}));}
}
function throwWater(){
  G.bucket=false;G.cool=.8;G.kick=1.6;hiss(1400,.6,.6,'bandpass',0,{to:500,wet:.3});
  const p=G.p;for(let i=0;i<40;i++)bits.push({p:[p.x+Math.cos(p.a)*.6,1.3,p.z+Math.sin(p.a)*.6],v:[Math.cos(p.a)*rnd(2.5,5)+rnd(-1,1),rnd(0,2),Math.sin(p.a)*rnd(2.5,5)+rnd(-1,1)],r:[0,0],s:rnd(.02,.06),mat:M_('flat','#70c8ff',{a:.7,spec:3,emit:.5}),life:.7});
  let best=null,bd=3.8;for(const o of G.fires){const dx=o.x-p.x,dz=o.z-p.z,d=Math.hypot(dx,dz);if(!o.out&&d<bd&&(d<1.6||(dx*Math.cos(p.a)+dz*Math.sin(p.a))/d>.7)){best=o;bd=d;}}
  if(best){best.out=clock;hiss(3000,1.2,.5,'highpass',.2,{wet:.5});nice();buzz(120);}
}
function talk(){
  if(mode!=='play'||G.stage!=='street')return;const n=nearNpc();if(!n)return;if(G.phase==='ask')return askScientist(n);mode='menu';ui(false);if(document.pointerLockElement)document.exitPointerLock();
  const panel=(line,buttons)=>{voiceLine(n.voice,line.split('<br>')[0]);show(`<div class="card stone"><h3>${n.name}</h3><p>"${line}"</p><div class="row">${buttons.map((b,i)=>`<button class="stone" id="t${i}">${b}</button>`).join('')}</div></div>`);};
  panel(n.talk[0],n.talk[1].map(o=>o[0]));
  n.talk[1].forEach((o,i)=>on('t'+i,()=>{n.done=true;const give=o[2]&&G.inv.length<G.slots;if(o[2])give?G.inv.push({id:o[2]}):G.hp=G.maxHp;
    panel(o[1]+(o[2]?`<br><small>${give?'Received: '+nameOf(o[2]):'Your bag is full, so they patched you up.'}</small>`:''),['Thanks. Stay safe.']);on('t0',()=>{show(null);mode='play';ui(true);});}));
}
const nearNpc=()=>G&&G.npcs&&(G.phase==='walk'||G.phase==='ask')&&G.npcs.find(n=>!n.done&&Math.hypot(n.x-G.p.x,n.z-G.p.z)<2.4);
function updateStreet(dt){
  const p=G.p;
  if(G.phase==='repair')return updateRepair(dt);if(G.phase==='ask')return;
  if(!G.attacked){if(G.npcs.filter(n=>n.done).length>=3||p.z<-4)attackScene();return;}
  if(G.phase==='attack'&&!G.bucket)for(const x of[-5,5])if(Math.hypot(p.x-x*.82,p.z+6)<1.1&&G.fires.some(o=>!o.out)){G.bucket=true;G.zoom=false;hiss(900,.3,.3);}
  for(const o of G.fires)if(G.phase==='attack'&&!o.out&&Math.hypot(o.x-p.x,o.z-p.z)<1.1&&!G.inv_t){G.hp-=18*dt;G.pain=Math.max(G.pain,.35);}
  for(const m of G.minis){
    if(m.dead){m.dead+=dt;continue;}
    m.cd-=dt;if(m.pref===undefined)m.pref=G.minis.indexOf(m)%4;
    const squad=[p,G.g,G.l,...G.soldiers],near=e=>Math.hypot(e.x-m.x,e.z-m.z),up=squad.filter(e=>e&&!(e.down>0));
    const mine=m.pref===3?G.soldiers.filter(e=>!(e.down>0)).sort((a,b)=>near(a)-near(b))[0]:squad[m.pref];
    let t=mine&&!(mine.down>0)&&near(mine)<20?mine:up.sort((a,b)=>near(a)-near(b))[0],d=near(t),npc=null;
    for(const n of G.npcs){const nd=Math.hypot(n.x-m.x,n.z-m.z);if(!n.down&&nd<d){d=nd;t=n;npc=n;}}
    if(m.atk){const was=m.atk;m.atk+=dt/.6;m.amp=0;if(was<.8&&m.atk>=.8&&Math.hypot(t.x-m.x,t.z-m.z)<1.5){
        if(npc){if(--npc.hp<=0)npc.down=true;SFX.squeal();}else if(t===p){if(!G.inv_t){G.hp-=m.dmg||8;G.pain=.4;SFX.hurt();}}else hurtFriend(t,m.dmg||12);}
      if(m.atk>=1){m.atk=0;m.cd=1.5;}}
    else{const went=chase(m,t,.9,3,dt,.25);m.amp=went?1:0;if(went)m.walk+=dt*13;if(d<1.2&&m.cd<=0){m.atk=.001;SFX.growl();}}
  }
  for(const s of G.soldiers){s.cd-=dt;s.shot=Math.max(0,s.shot-dt);if(s.down>0){s.down-=dt;s.amp=0;if(s.down<=0)s.hp=80;continue;}let t=null,d=1e9;for(const m of G.minis){const md=Math.hypot(m.x-s.x,m.z-s.z);if(!m.dead&&md<d){d=md;t=m;}}
    s.amp=0;if(!t){if(G.phase==='march'&&Math.hypot(p.x-s.x,p.z-s.z)>4&&chase(s,p,3.5,3.4,dt,.3)){s.amp=1;s.walk+=dt*9;}continue;}if(d>9||!sight(s,t)){if(chase(s,t,6,2.6,dt,.3)){s.amp=1;s.walk+=dt*9;}}else{s.a=Math.atan2(t.z-s.z,t.x-s.x);if(s.cd<=0){s.cd=1.1;s.shot=.12;damage(t,14);hiss(2200,.15,.12);if(Math.random()<.04)voiceLine('soldier','Contact! Open fire!');}}}
  if(G.phase==='march')return updateMarch();
  if(G.minis.every(m=>m.dead)&&G.fires.every(o=>o.out)){G.won=(G.won||2.5)-dt;if(G.won<=0){G.checkpoint='repair';startRepair();}}
}
function hurtFriend(e,n){if(e.down>0)return;e.hp=(e.hp===undefined?80:e.hp)-n;burst([e.x,1.2,e.z],4,gloss('#6a0806'),1.4,.03,.5);if(e.hp<=0){e.hp=0;e.down=12;}}
function victory(){brief('The neighbourhood is safe',`The fires are out and the mini werewolves are gone. ${esc(hero.name)} and George saved the street.`,title);$('ok').textContent='Play again';}
