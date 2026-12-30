'use strict';
/* ---------- companions ---------- */
const allies=()=>[G.g,G.l].filter(Boolean);
function updateAlly(q,i,dt){
  const p=G.p;q.cd-=dt;q.shot=Math.max(0,(q.shot||0)-dt);
  if(q.down>0){q.down-=dt;if(q.down<=0)q.hp=60;return;}
  const a=p.a+(i?-2.3:2.3),goal={x:p.x+Math.cos(a)*1.6,z:p.z+Math.sin(a)*1.6},d=Math.hypot(p.x-q.x,p.z-q.z);
  const near=Math.hypot(goal.x-q.x,goal.z-q.z)<.7||d<1.2;const went=!near&&chase(q,blocked(goal.x,goal.z,.3)?p:goal,.5,3.4*(d>5?1.9:1.1),dt,.28);
  q.amp=went?1:0;if(went)q.walk+=dt*9;if(d>14){q.x=p.x;q.z=p.z;}
  if(G.stage==='basement')return;
  let best=null,bd=14;for(const e of targets()){const ed=Math.hypot(e.x-q.x,e.z-q.z);if(ed<bd&&sight(q,e)){bd=ed;best=e;}}
  if(best){if(!went)q.a=Math.atan2(best.z-q.z,best.x-q.x);if(q.cd<=0){q.cd=1.1+i*.25;q.shot=.15;damage(best,16);hiss(2200,.15,.14);}}
}
const RIFLE_ARMS={armR:[[-.24,1.2,.16],[-.1,1.24,.4]],armL:[[.22,1.14,.24],[-.02,1.2,.6]]};
function drawAlly(q,look,lights){
  const M=T(I,q.x,0,q.z,0,face(q.a)),down=q.down>0;
  human(M,look,{walk:q.walk,amp:q.amp,t:clock+(look.female?1.3:0),fall:down?1:0,...(down?{}:RIFLE_ARMS)});
  if(down)return;gun('rifle',T(M,-.08,1.26,.42));if(q.shot){orb(M,-.08,1.3,1.06,.07,.07,.13,glow('#ffd060'));lights.push([[q.x,1.4,q.z],[4,2.6,1]]);}
}
const LENA={skin:'#c9946c',hairC:'#3a1c10',female:true,shirtM:M_('leather','#5a2a38',{ts:5,spec:.5}),pantsM:M_('denim','#2c3448',{ts:5}),shoesM:M_('leather','#2a1c12',{ts:5})};

/* George shouts during the first fight */
function shouting(dt){G.shoutT=(G.shoutT===undefined?1.2:G.shoutT)-dt;if(G.shoutT<=0&&!(G.g.down>0)){G.shoutT=6;callout('george',(G.shoutN=(G.shoutN||0)+1)%2?'LOOK OUT!':'RUN AND SHOOT!');}}

/* ---------- repairing the crane ---------- */
const FIXES=[{x:-5.6,z:-12.6},{x:-3,z:-15.4},{x:.2,z:-12.6}];
function startRepair(){G.phase='repair';G.tools=false;G.fixes=FIXES.map(f=>({...f,p:0}));G.won=0;
  brief("Lena's tool bucket",`Lena: "I brought my tool bucket. Grab it, then stand by each glowing marker to repair the crane. The soldiers will help us lift it."`,()=>{show(null);mode='play';ui(true);voiceLine('lena','I brought my tool bucket. Let us fix that crane!');});}
function updateRepair(dt){
  const p=G.p;
  if(G.crane<1&&G.fixes.every(f=>f.p>=1)){G.crane=Math.max(0,G.crane-dt/4);if(G.crane===0)startAsk();return;}
  if(!G.tools){if(Math.hypot(p.x+2,p.z+7)<1.3){G.tools=true;SFX.click();callout('lena','Got it! Follow the markers.');}return;}
  for(const f of G.fixes){if(f.p>=1||Math.hypot(p.x-f.x,p.z-f.z)>1.5)continue;f.p+=dt/3;if(f.p>(f.next||0)){f.next=f.p+.14;hiss(rnd(2000,4000),.05,.35,'bandpass',0,{q:6});tone(rnd(700,1200),400,.08,.12,'square');burst([f.x,.8,f.z],3,glow('#ffc040'),1.5,.02,.5);}
    if(f.p>=1){callout('lena',G.fixes.every(g=>g.p>=1)?'All bolted! Lift it!':'Nice one. Next part!');if(G.fixes.every(g=>g.p>=1)){G.crane=.999;SFX.creak();}}}
}
function drawRepair(){
  if(G.phase!=='repair')return;
  if(!G.tools){const M=T(I,-2,0,-7);draw(GEO.taper,T(M,0,.34,0,Math.PI,0,0,.24,.34,.24),M_('metal','#c85818',{ts:3}));
    for(let i=0;i<5;i++){const a=i*1.3;seg(M,[Math.cos(a)*.1,.2,Math.sin(a)*.1],[Math.cos(a)*.22,.62,Math.sin(a)*.22],.022,steel('#c9ced4'),GEO.cyl);block(M,Math.cos(a)*.23,.65,Math.sin(a)*.23,.05,.035,.035,steel('#8a9298'));}
    orb(I,-2,1.1+Math.sin(clock*4)*.06,-7,.08,.12,.08,glow('#ffd040'));}
  else for(const f of G.fixes)if(f.p<1){draw(GEO.cyl,T(I,f.x,.02,f.z,0,0,0,.7,.02,.7),M_('flat','#40ff90',{a:.35,emit:2}));orb(I,f.x,1.5+Math.sin(clock*4)*.08,f.z,.09,.13,.09,glow('#40ff90'));}
}

/* ---------- asking about the scientist, then the march north ---------- */
const CLUES=['A man with a metal arm? He hurried north up this road, muttering about a potion.','Yes! He dropped papers as he ran past the trees to the north. A map, I think.','I saw him. Lab coat, metal arm. He went north, past where the houses end.','Scientist? North. And there were wolves following him, so be careful.'];
function startAsk(){G.phase=G.checkpoint='ask';G.clues=0;G.npcs.forEach((n,i)=>{n.done=false;n.down=false;n.hp=2;n.clue=CLUES[i];});
  brief('Find the scientist',`The crane is standing again. Ask two neighbours if they saw a scientist, and where he went.`,()=>{show(null);mode='play';ui(true);callout('george','Let us ask if anyone saw him.');});}
function askScientist(n){
  mode='menu';ui(false);if(document.pointerLockElement)document.exitPointerLock();
  const who=['george','lena'][G.clues%2],q='Have you seen a scientist with a metal arm? Where did he go?';
  show(`<div class="card stone"><h3>${who==='george'?'George':'Lena'}</h3><p>"${q}"</p><h3>${n.name}</h3><p>"${n.clue}"</p><button class="go stone" id="t0">Thanks</button></div>`);
  voiceLine(who,q);setTimeout(()=>{if(mode==='menu'&&G&&G.phase==='ask')voiceLine('npc',n.clue);},3600);
  on('t0',()=>{n.done=true;show(null);mode='play';ui(true);if(++G.clues>=2)startMarch();});
}
function startMarch(){G.phase=G.checkpoint='march';G.waves=[-32,-48,-66];G.minis=[];
  brief('Follow him north',`Walk north with George, Lena and the soldiers. Werewolves are waiting along the road. Look for his map where the road ends.`,()=>{show(null);mode='play';ui(true);callout('lena','Stay together. I have got your back.');});}
function updateMarch(){
  if(G.waves.length&&G.p.z<G.waves[0]){const z=G.waves.shift()-9;G.minis.push(...[-3,0,3].map((x,i)=>({x,z:z-i,hp:220,max:220,h:1.9,size:.8,dmg:13,a:Math.PI/2,cd:1,atk:0,walk:0,side:1,stuck:0,dead:0})));SFX.howl();callout('george','LOOK OUT! Werewolves!');}
  if(!G.waves.length&&G.minis.every(m=>m.dead)&&Math.hypot(G.p.x,G.p.z+84)<1.6)foundMap();
}
function drawMap(){
  if(G.phase!=='march')return;const M=T(I,0,1+Math.sin(clock*3)*.08,-84,0,clock);
  draw(GEO.box,T(M,0,0,0,.5,0,0,.34,.012,.25),M_('cloth','#e8d8a8',{ts:4,emit:.8}));for(let i=0;i<5;i++)draw(GEO.box,T(M,-.2+i*.09,.02+i%2*.02,-.1+i*.05,.5,i,0,.05,.004,.006),M_('flat','#a02820',{emit:1}));
  draw(GEO.cyl,T(I,0,0,-84,0,0,0,.5,4,.5),M_('flat','#ffe080',{a:.12,emit:2}));
}
function foundMap(){mode='menu';ui(false);if(document.pointerLockElement)document.exitPointerLock();
  show(`<div class="card stone"><h1>You found a map</h1><svg viewBox="0 0 300 180" style="width:min(420px,80vw);background:#d8c690;border-radius:6px"><path d="M30 160 C60 130 40 90 100 90 S150 40 210 60 250 40 260 30" fill="none" stroke="#7a2018" stroke-width="4" stroke-dasharray="9 7"/><path d="M250 18l22 22M272 18l-22 22" stroke="#a01810" stroke-width="6"/><circle cx="30" cy="160" r="7" fill="#274a8a"/><text x="42" y="170" font-size="13" fill="#321">you are here</text><text x="196" y="96" font-size="14" fill="#321">PAPASAVVAS LAB</text></svg><button class="go stone" id="ok">Follow the map</button></div>`);
  voiceLine('george','A map! It leads straight to his lab.');on('ok',finaleScene);}

/* ---------- the dragon ---------- */
const SCALE_R=M_('stone','#c01c18',{ts:2.6,bump:.09,spec:.8}),SCALE_B=M_('stone','#1c4ad0',{ts:2.6,bump:.09,spec:.8}),HORN=M_('plank','#e8dcc0',{ts:4,spec:.6}),WING=M_('leather','#5a1020',{ts:1.5,spec:.4}),WINGB=M_('leather','#14286a',{ts:1.5,spec:.4});
/* returns the world position of each mouth so fire can start there */
function hydra(base,t,o={}){
  const mouths=[],roar=o.roar||0,flap=o.flap||0,br=Math.sin(t*2)*.04;
  orb(base,0,1.45,0,.85+br,.75+br,1.15,SCALE_R);orb(base,0,1.2,.25,.66,.55,.95,SCALE_B);orb(base,0,1.75,.65,.62,.68,.55,SCALE_R);
  for(let i=0;i<6;i++)orb(base,0,.95+i*.2,1.14-Math.abs(i-2.5)*.05,.36-i*.02,.1,.1,SCALE_B);
  for(const d of[-1,1]){for(const z of[.65,-.65]){seg(base,[d*.55,1.35,z],[d*.95,.75,z+.1],.33,SCALE_R);orb(base,d*.95,.75,z+.1,.22,.22,.22,SCALE_B);seg(base,[d*.95,.75,z+.1],[d*.9,.16,z+.3],.2,SCALE_B);orb(base,d*.9,.13,z+.42,.24,.13,.32,SCALE_R);
      for(let i=-1;i<2;i++)seg(base,[d*.9+i*.14,.14,z+.65],[d*.9+i*.18,.02,z+.95],.06,HORN,GEO.cone);}
    const w=Math.sin(t*(flap?9:1.7))*(flap?.6:.12),root=[d*.6,1.95,-.1],mid=[d*2.1,3.05+w*1.4,-.55],tip=[d*3.7,2.5+w*2.6,-1];
    seg(base,root,mid,.13,SCALE_B);seg(base,mid,tip,.08,SCALE_B);seg(base,mid,[mid[0],mid[1]+.45,mid[2]+.1],.07,HORN,GEO.cone);
    for(let i=0;i<=8;i++){const k=i/8,a=k<.5?root.map((v,j)=>v+(mid[j]-v)*k*2):mid.map((v,j)=>v+(tip[j]-v)*(k-.5)*2),b=[a[0]*.92,a[1]-1.5+Math.abs(Math.sin(i*1.6))*.35+w*.3,a[2]-.45];
      seg(base,a,b,.025,SCALE_R,GEO.cyl);const l=Math.hypot(...sub(b,a)),m=a.map((v,j)=>(v+b[j])/2);draw(GEO.box,T(base,...m,.3,0,Math.atan2(-(b[0]-a[0]),b[1]-a[1]),.26,l/2,.012),i%2?WING:WINGB);}}
  let prev=[0,1.3,-1];for(let i=1;i<=7;i++){const n=[Math.sin(t*1.6-i*.6)*.18*i,1.3-i*.16,-1-i*.48];seg(base,prev,n,.36-i*.042,i%2?SCALE_R:SCALE_B);if(i<7)seg(base,n,[n[0],n[1]+.38-i*.03,n[2]-.1],.07,HORN,GEO.cone);prev=n;}
  [-1,0,1].forEach((d,h)=>{
    const skin=h===1?SCALE_R:SCALE_B,other=h===1?SCALE_B:SCALE_R;let pts=[[d*.4,1.95,.8]];
    const tgt=o.head===h&&o.target?o.target:[d*(1.5+Math.sin(t*1.3+h*2)*.25)*(1-roar*.1),3.3+(h===1?.75:0)+Math.sin(t*1.9+h*2.1)*.22+roar*.35,1.55+Math.cos(t*1.5+h)*.2];
    for(let i=1;i<=6;i++){const k=i/6,s=Math.sin(k*Math.PI);pts.push([pts[0][0]+(tgt[0]-pts[0][0])*k+d*s*.25,pts[0][1]+(tgt[1]-pts[0][1])*k+s*.45,pts[0][2]+(tgt[2]-pts[0][2])*k-s*.55]);}
    for(let i=0;i<6;i++){const r=.3-i*.022;seg(base,pts[i],pts[i+1],r,skin);orb(base,...pts[i+1],r*.78,r*.78,r*.78,skin);orb(base,pts[i+1][0],pts[i+1][1]-r*.25,pts[i+1][2]+r*.5,r*.5,r*.62,r*.5,other);
      seg(base,[pts[i][0],pts[i][1]+r*.8,pts[i][2]-r*.3],[pts[i][0],pts[i][1]+r+.24,pts[i][2]-r-.16],.05,HORN,GEO.cone);}
    const H=T(base,...pts[6],.12-roar*.35,d*.22,0),jaw=.18+roar*.6+(o.breath?.45:0);
    orb(H,0,.05,.1,.27,.23,.32,skin);seg(H,[0,.06,.2],[0,.02,.82],.18,skin);orb(H,0,.04,.8,.13,.1,.11,skin);const J=T(H,0,-.1,.15,jaw);seg(J,[0,0,0],[0,-.02,.64],.12,other);orb(J,0,.06,.32,.08,.025,.28,FLESH);
    for(const e of[-1,1]){orb(H,e*.19,.15,.27,.065,.045,.045,glow('#ffd020'));orb(H,e*.215,.15,.3,.012,.038,.02,NOSE);seg(H,[e*.1,.22,.3],[e*.3,.24,.1],.06,other);
      seg(H,[e*.15,.2,-.02],[e*.36,.55,-.45],.085,HORN,GEO.cone);seg(H,[e*.22,.02,-.02],[e*.48,.08,-.34],.06,HORN,GEO.cone);orb(H,e*.07,.1,.87,.028,.022,.02,NOSE);
      for(let i=0;i<6;i++){const z=.34+i*.09;seg(H,[e*(.15-i*.01),-.07,z],[e*(.15-i*.01),-.18,z+.02],.022,HORN,GEO.cone);seg(J,[e*(.1-i*.005),.05,z-.14],[e*(.1-i*.005),.15,z-.12],.019,HORN,GEO.cone);}}
    const m=T(H,0,-.1,.75);mouths.push([m[12],m[13],m[14]]);
  });
  return mouths;
}
function breathe(from,to){for(let i=0;i<5;i++){const d=sub(to,from),s=rnd(.8,1.3);bits.push({p:[...from],v:[d[0]*s+rnd(-1,1),d[1]*s+3.5+rnd(-1,1),d[2]*s+rnd(-1,1)],r:[rnd(0,6),rnd(0,6)],s:rnd(.14,.38),mat:M_('flat',i%3===0?'#ffd040':i%2?'#ff6010':'#e02800',{emit:2.6,a:.7}),life:rnd(.6,1)});}}
const SMOKE=M_('flat','#8a847c',{a:.3});
function smokeCloud(x,z,age,size){if(age<0||age>3.5)return;for(let i=0;i<44;i++){const a=i*2.4,r=size*(1-Math.exp(-age*2))*(.5+rndS(i)*.7);orb(I,x+Math.cos(a)*r,.3+rndS(i+9)*1.2*age,z+Math.sin(a)*r,.5+age*.35,.4+age*.28,.5+age*.35,M_('flat','#8a847c',{a:Math.round(Math.max(.03,.42-age*.12)*50)/50}));}}

/* ---------- finale cutscene ---------- */
function finaleScene(){audio();startCine(drawFinale,endFinale);startMusic();}
function labOutside(){
  const brick=M_('brick','#8a6a60',{ts:.6,bump:.07}),dark=M_('metal','#22262a',{ts:2,spec:.7});
  draw(GEO.box,T(I,0,-.5,0,0,0,0,30,.5,30),M_('ground','#707060',{ts:.3,bump:.07}));
  draw(GEO.box,T(I,0,3,-6,0,0,0,6,3,3),brick);draw(GEO.box,T(I,0,6.2,-6,0,0,0,6.4,.22,3.4),dark);
  draw(GEO.box,T(I,0,7.6,-5.6,0,0,0,2,1.2,1.6),brick);draw(GEO.cone,T(I,0,8.8,-5.6,0,.79,0,3,1.4,3),dark);
  draw(GEO.box,T(I,0,7.65,-3.99,0,0,0,1.15,.85,.02),M_('flat','#48c8a0',{emit:1.1}));
  for(const s of[-1,1]){draw(GEO.cyl,T(I,s*4.5,6,-6,0,0,0,.4,2.6,.4),dark);draw(GEO.box,T(I,s*3.2,2.2,-2.98,0,0,0,.8,.7,.03),glow('#2a9870'));}
}
function windowFrame(){const m=M_('plank','#2a1a10',{ts:2});for(const x of[-1.15,0,1.15])draw(GEO.box,T(I,x,7.65,-3.8,0,0,0,x?.09:.035,.92,.06),m);for(const y of[6.8,8.5])draw(GEO.box,T(I,0,y,-3.8,0,0,0,1.24,.09,.08),m);}
function drawFinale(dt){
  cine.t+=dt;const t=cine.t;let eye,look,line='',W,lights,fov=.9,flash=0;
  const night={outdoor:true,sun:[.5,.6,.6],sunC:[.6,.7,1],sky:[.12,.15,.25],gnd:[.05,.045,.04],fog:[.07,.09,.14],fogD:.012,top:[.015,.02,.06],hor:[.14,.14,.24]};
  if(t<5){lights=[[[0,7.8,-3],[2,4,3.4]],[[-3,3,-1],[1,2,2]],[[3,3,-1],[1,2,2]]];labOutside();
    human(T(I,.45,6.55,-3.9,0,0),DOC,{t,armR:t>2.5?[[-.34,1.4,.02],[-.2,1.55,.06]]:null});windowFrame();
    eye=mix([4,3,14],[.6,7.3,2.2],t/3.8);look=mix([0,4,-5],[0,7.8,-4],t/3);
    line=t<1.5?'':'Dr Papasavvas: "So they found my map. Perfect."';W={env:night};}
  else if(t<13){W=lab();lights=[...W.lights,[[0,1.6,-3],[2,.6,3]]];scenery(W);
    draw(GEO.cyl,T(I,.9,0,-3.6,0,0,0,1,.3,1),M_('metal','#30373b',{ts:2,spec:.8}));
    const pour=smooth((t-10)/.8),arm=t<9?[[-.3,1.35,.2],[-.12,1.5,.45]]:[mix([-.3,1.35,.2],[-.34,1.55,.25],t-9),mix([-.12,1.5,.45],[-.2,1.75,.65],t-9)];
    const D=T(I,-.6,0,-3.6,0,face(0));human(D,DOC,{t,armR:arm});const h=arm[1],F=T(D,h[0],h[1]+.05,h[2]+.1,pour*2.2);
    orb(F,0,0,0,.13,.12,.13,M_('flat','#9040ff',{emit:2.4,a:.75,spec:2}));draw(GEO.cyl,T(F,0,.09,0,0,0,0,.035,.16,.035),gloss('#cfe',{spec:3}));
    for(let i=0;i<26;i++){const a=i*2.4+t*3,r=.17+(i%5)*.05;orb(F,Math.cos(a)*r,Math.sin(a*1.7)*.14,Math.sin(a)*r,.012,.012,.012,glow(['#ffffff','#60e0ff','#ff60e0'][i%3]));}
    lights.push([[-.1,1.7,-3.4],[2,.8,4]]);
    once('cosmic',5.2,()=>{for(let i=0;i<14;i++)tone(rnd(600,2200),rnd(900,3000),.4,.05,'sine',i*.22,{wet:1});});
    if(t>10.4&&t<12&&Math.random()<.9){bits.push({p:[.15+rnd(0,.2),1.8,-3.6+rnd(-.1,.1)],v:[rnd(.3,.9),rnd(-.3,.3),0],r:[0,0],s:rnd(.03,.07),mat:glow(Math.random()<.5?'#a050ff':'#50d0ff'),life:.8});}
    once('pour',10.4,()=>{SFX.bubble();SFX.growl();});
    const k=clamp((t-11)/2,0,1);wolf(T(I,.9,.3,-3.6,0,-1.2,0,1+k*k*1.6),t,k);if(k>0){burst([.9,1,-3.6],2,glow(Math.random()<.5?'#a050ff':'#50d0ff'),2,.05,.8);lights.push([[.9,1.2,-3],[1+k*4,.5,2+k*5]]);}
    once('rumble',11,()=>{hiss(120,2.2,.9,'lowpass',0,{attack:.8});});
    if(t<9){eye=mix([-1.6,1.8,-1],[-.9,1.75,-1.7],(t-5)/4);look=[-.4,1.5,-3.6];}else{eye=mix([.6,1.8,.2],[1.6,2,1],(t-9)/4);look=[.4,1.3,-3.6];}
    line=t<9?'Dr Papasavvas: "One cosmic potion, made from a falling star."':t<11?'Dr Papasavvas: "Rise, my masterpiece!"':'';}
  else{const F=forest();W={env:{...F.env,sun:[.3,.55,.8],sunC:[1.5,1.35,1.6],sky:[.3,.32,.46],gnd:[.14,.1,.09],fogD:.014}};lights=[...F.lights,[[3,5,12],[4,4,6]],[[-7,6,9],[9,3,2]],[[7,6,9],[2,4,10]]];scenery(F);flash=1.5;
    const Z=2,LAND=15,y=t<LAND?14*(1-Math.pow(clamp((t-13.2)/(LAND-13.2),0,1),2)):0;
    once('wind3',13.2,()=>hiss(300,1.8,.6,'bandpass',0,{to:1400,attack:1}));
    once('thump',LAND,()=>{thump(0,1);thump(.06,1);tone(70,24,1.6,1,'sine',0,{wet:.6});hiss(400,2,.9,'lowpass',0,{wet:.8});buzz([700,100,300]);burst([0,.3,Z],40,M_('stone','#6a5a48'),7,.14,2);});
    let gz=11.5,gy=0,gx=-1.6,head=-1,target=null,up=0;const roar=(t>16.6&&t<19.6)||(t>26&&t<28)?1:0,fire=t>19.8&&t<24.2;
    if(t>27.2)up=Math.pow((t-27.2)/4,2)*26;
    const S=3.3,HB=T(I,0,y+up,Z,0,0,0,S);
    if(t>24.2){head=0;const grab=smooth((t-24.4)/1.5),lift=smooth((t-26)/1.6);const from=[-1.5,3.3,1.55],to=[gx/S,1.7/S,(gz-Z)/S-.1],held=[-1.1,3.9,1.5];
      target=t<26?mix(from,to,grab):mix(to,held,lift);if(t>26){gx=target[0]*S;gy=target[1]*S+up-1.6;gz=Z+target[2]*S;}}
    const mouths=hydra(HB,t,{roar,breath:fire,flap:t<LAND||t>26.6,head,target});
    once('roar1',16.6,()=>{SFX.roar();buzz([300,100,900]);});once('roar2',17.3,()=>{voice(0,2.4,62,40,.9,{rasp:22,form:260,drive:11,breath:1});voice(.2,2,240,120,.4,{rasp:50,form:1100,drive:6});});
    once('fire',19.8,()=>{hiss(600,4.4,1,'lowpass',0,{attack:.4,wet:.3});hiss(2400,4.4,.3,'bandpass',0,{attack:.4});});
    if(fire){const a=(t-19.8)*1.7;mouths.forEach((m,i)=>breathe(m,[Math.cos(a+i*2.1)*5.5,.4,11.5+Math.sin(a+i*2.1)*4.5]));lights.push([[0,3,11],[7,2.6,.6]],[[mouths[1][0],mouths[1][1],mouths[1][2]],[6,2,.4]]);}
    if(t>20.4&&t<28)for(let i=0;i<20;i++){const a=i/20*6.283,x=Math.cos(a)*5,z=11.5+Math.sin(a)*4.2,k=(t*2+i*.3)%1;draw(GEO.cone,T(I,x,0,z,Math.sin(t*9+i)*.2,i,0,.28,.5+(1-k)*.9,.28),M_('flat',i%2?'#ff5808':'#ffb020',{emit:2.2,a:.65}));}
    once('grab',25.9,()=>{thump(0,.8);SFX.squeal();});
    human(T(I,gx,gy,gz,0,Math.PI+(t>26?Math.sin(t*14)*.3:0)),GEORGE,{t:t*(t>26?8:1),walk:t>26?t*14:0,amp:t>26?1:0,armR:t>26?[[-.4,1.65,0],[-.5,1.95,.1]]:RIFLE_ARMS.armR,armL:t>26?[[.4,1.65,0],[.5,1.95,.1]]:RIFLE_ARMS.armL});
    human(T(I,1.7,0,11.8,0,Math.PI),LENA,{t,...RIFLE_ARMS});gun('rifle',T(I,1.78,1.26,11.38,0,Math.PI));
    smokeCloud(0,Z,t-LAND,7);
    eye=t<16.6?mix([7,2.4,29],[5,2,28],(t-13)/3.6):t<19.6?mix([2,1.6,27],[1,1.8,25],(t-16.6)/3):t<24.2?mix([-12,7,27],[11,8,27],(t-19.6)/4.6):mix([7,3,25],[5,4,28],(t-24.2)/5);
    look=t<LAND?[0,Math.max(7,y*.7+7),Z]:[0,t>27.2?7+up*.6:7,4];fov=1.05;
    if((t>LAND&&t<LAND+.8)||(t>16.6&&t<18)){const sh=t<16?.22:.08;eye=shake(eye,sh);}
    line=t<15.4?'':t<19.6?'George: "What IS that thing?!"':t<24.2?'Lena: "Get down! It is breathing fire!"':t<26.4?'George: "It has got me! HELP!"':t<29?'Lena: "GEORGE!"':'';}
  subtitle(line);stepBits(dt);$('fx').style.boxShadow='inset 0 0 160px #000';
  $('fx').style.background=t>12.6&&t<13.4?`rgba(220,200,255,${1-Math.abs(t-13)/.4})`:t>30?`rgba(0,0,0,${Math.min(1,t-30)})`:'';
  render(eye,look,W.env,lights,flash,fov);
  if(t>31.2)endFinale();
}
function endFinale(){stopMusic();closeCine();mode='menu';show(`<h1>TO BE CONTINUED...</h1><p>The three-headed dragon has taken George.<br>${esc(hero.name)} and Lena are going after him.</p><button class="go stone" id="ok">Back to the title</button>`);on('ok',title);voiceLine('lena','Hold on, George. We are coming.');}
