'use strict';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const face=a=>Math.PI/2-a;
const ZOOM={pistol:1.8,magnum:2,smg:2,shotgun:1.6,rifle:2.8,lmg:2.6,sniper:5,silver:2.4};
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms);}catch(e){}};   // heading angle to model yaw

const GUNS={
  pistol:{name:'Sentinel Pistol',dmg:30,rate:.3,mag:12,res:72},
  magnum:{name:'Ironclad Revolver',dmg:80,rate:.65,mag:6,res:36},
  smg:{name:'Hornet SMG',dmg:18,rate:.085,mag:32,res:192,auto:true},
  shotgun:{name:'Warden Shotgun',dmg:150,rate:.85,mag:6,res:36,short:true},
  rifle:{name:'Ranger Carbine',dmg:36,rate:.14,mag:30,res:150,auto:true},
  sniper:{name:'Longshot Rifle',dmg:200,rate:1.2,mag:5,res:25},
  lmg:{name:'Bulldog MG',dmg:28,rate:.11,mag:75,res:150,auto:true},
  silver:{name:'Silver Crossbow',dmg:260,rate:.5,mag:1,res:18}
};
const ITEMS={
  burger:{name:'Cheeseburger',food:60},bread:{name:'Bread loaf',food:45},apple:{name:'Apple',food:25,hp:5},beans:{name:'Can of beans',food:40},jerky:{name:'Beef jerky',food:35},
  bandage:{name:'Bandage',hp:35},medkit:{name:'Medkit',hp:999},adren:{name:'Adrenaline',hp:40,boost:12}
};
const nameOf=id=>(GUNS[id]||ITEMS[id]).name;

/* ---------- saved character ---------- */
const hero={name:'',skin:'Tan',hair:'Brown',style:'Short',beard:'Full',shirt:'Red flannel',pants:'Blue jeans',shoes:'Brown boots',acc:{}};
try{Object.assign(hero,JSON.parse(localStorage.getItem('fmp-hero'))||{});}catch(e){}

/* ---------- world building ---------- */
function world(env){return{env,b:baker(),parts:[],boxes:[],circles:[],lights:[],
  wall(x0,z0,x1,z1,h,mat,geo=GEO.box){this.b.add(geo,T(I,(x0+x1)/2,h/2,(z0+z1)/2,0,0,0,(x1-x0)/2,h/2,(z1-z0)/2),mat);this.boxes.push([x0,z0,x1,z1]);},
  add(g,M,m){this.b.add(g,M,m);},done(){this.parts=this.b.done();return this;}};}
function scatter(seed){let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647;}

let _forest,_basement,_lab;
function forest(){
  if(_forest)return _forest;
  const W=world({outdoor:true,sun:[.5,.55,.6],sunC:[.5,.6,.85],sky:[.07,.09,.16],gnd:[.025,.025,.022],fog:[.055,.07,.11],fogD:.035,top:[.01,.015,.045],hor:[.09,.12,.2]});
  const R=scatter(9173),r=(a,b)=>a+R()*(b-a);
  W.add(GEO.box,T(I,0,-.5,0,0,0,0,40,.5,40),M_('ground','#8a8a70',{ts:.28,bump:.07,spec:.05}));
  const stone=M_('stone','#8c8a84',{ts:.5,bump:.09}),bark=M_('bark','#7a6450',{ts:.9,bump:.08}),pine=M_('fur','#24482c',{ts:.8,bump:.12,spec:.05}),pine2=M_('fur','#1a3522',{ts:.8,bump:.12,spec:.05});
  const house=(x,z,w,d)=>{const wall=M_('brick','#b09080',{ts:.6,bump:.05});W.wall(x-w,z-d,x+w,z+d,3,wall);
    W.add(GEO.cone,T(I,x,3,z,0,0,0,w*1.45,1.8,d*1.45),M_('plank','#5a3a34',{ts:.8,bump:.04}));
    block(I,x,1,z+d+.03,.55,1,.05,M_('plank','#6a4228',{ts:1.2}),0,0,0,(g,M,m)=>W.add(g,M,m));
    for(const k of[-.6,.6]){W.add(GEO.box,T(I,x+k*w,1.7,z+d+.02,0,0,0,.5,.45,.04),glow('#c89038'));for(const[sx,sy]of[[.55,.03],[.03,.5]])W.add(GEO.box,T(I,x+k*w,1.7,z+d+.07,0,0,0,sx,sy,.02),M_('plank','#2a1a10'));}
    W.lights.push([[x,1.8,z+d+1],[2.2,1.3,.5]]);};
  house(-13,-9,3,2.5);house(12,-13,3.5,2.5);house(14,11,3,3);
  const clear=(x,z,m)=>!(Math.abs(x)<4.5&&z>2)&&Math.hypot(x,z-22)>m+2&&Math.hypot(x,z)>5&&!W.boxes.some(b=>x>b[0]-2&&x<b[2]+2&&z>b[1]-2&&z<b[3]+2)&&!W.circles.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]+1.6);
  for(let n=0,i=0;n<110&&i<2000;i++){const x=r(-29,29),z=r(-29,29);if(!clear(x,z,2))continue;n++;
    const h=r(4,7),rr=r(.16,.3);W.add(GEO.taper,T(I,x,0,z,r(-.03,.03),r(0,6),r(-.03,.03),rr,h,rr),bark);
    for(let k=0;k<6;k++){const s=1.7-k*.23;W.add(GEO.cone,T(I,x+r(-.08,.08),2+k*(h-1.6)/6,z+r(-.08,.08),0,r(0,6),0,s,1.35-k*.07,s),k%2?pine:pine2);}
    W.circles.push([x,z,rr+.05]);}
  for(let n=0,i=0;n<26&&i<600;i++){const x=r(-28,28),z=r(-28,28);if(!clear(x,z,2))continue;n++;const s=r(.35,.9);W.add(GEO.soft,T(I,x,s*.25,z,r(-.3,.3),r(0,6),r(-.3,.3),s,s*.6,s*.8),stone);W.circles.push([x,z,s*.85]);}
  for(let i=0;i<2600;i++){const x=r(-29,29),z=r(-29,29);W.add(GEO.cone,T(I,x,0,z,r(-.5,.5),r(0,6),r(-.5,.5),.028,r(.12,.34),.01),i%3?pine:M_('fur','#5a6436',{ts:2}));}
  for(const s of[-1,1]){W.wall(-31,s*30.5-.5,31,s*30.5+.5,2.2,stone);W.wall(s*30.5-.5,-30,s*30.5+.5,30,2.2,stone);}
  for(let i=-3;i<=3;i++){const x=Math.sin(i)*2,z=i*7;W.add(GEO.cyl,T(I,x+3,0,z,0,0,0,.06,2.6,.06),M_('metal','#333'));orb(I,x+3,2.65,z,.14,.14,.14,glow('#ffc878'),(g,M,m)=>W.add(g,M,m));W.lights.push([[x+3,2.5,z],[2.4,1.7,.9]]);}
  return _forest=W.done();
}
function basement(){
  if(_basement)return _basement;
  const W=world({sun:[.15,1,.25],sunC:[.22,.2,.17],sky:[.2,.18,.16],gnd:[.1,.085,.07],fog:[.04,.033,.028],fogD:.015});
  const stone=M_('stone','#a09c92',{ts:.55,bump:.1}),wood=M_('plank','#9a7450',{ts:.9,bump:.015,spec:.25}),iron=M_('metal','#55524c',{ts:2,spec:.6});
  W.add(GEO.box,T(I,0,-.5,0,0,0,0,7,.5,6),M_('plank','#6a5240',{ts:.5,bump:.02}));
  W.add(GEO.box,T(I,0,3.4,0,0,0,0,7,.2,6),M_('plank','#3a2c20',{ts:.6}));
  for(const z of[-3.5,-.5,2.5])W.add(GEO.box,T(I,0,3.12,z,0,0,0,7,.1,.12),wood);
  for(const[x0,x1,y0,y1]of[[-7,-.96,0,3.4],[.96,7,0,3.4],[-.96,.96,2.56,3.4]])W.add(GEO.slab,T(I,(x0+x1)/2,(y0+y1)/2,-6,0,0,0,(x1-x0)/2,(y1-y0)/2,.4),stone);W.boxes.push([-7,-6.4,7,-5.6]);
  outdoors(W);
  W.wall(-7,5.6,7,6.4,3.4,stone);W.wall(-7.4,-6,-6.6,6,3.4,stone);W.wall(6.6,-6,7.4,6,3.4,stone);
  const table=(x0,z0,x1,z1)=>{const cx=(x0+x1)/2,cz=(z0+z1)/2,w=(x1-x0)/2,d=(z1-z0)/2;W.add(GEO.box,T(I,cx,.82,cz,0,0,0,w,.05,d),wood);for(const a of[-1,1])for(const b of[-1,1])W.add(GEO.box,T(I,cx+a*(w-.1),.39,cz+b*(d-.1),0,0,0,.06,.39,.06),iron);W.boxes.push([x0,z0,x1,z1]);};
  table(-6.6,-4.6,-5.6,3.6);table(5.6,-4.6,6.6,3.6);table(-1.6,-.6,1.6,.6);
  for(let i=0;i<8;i++){const x=i<4?-6.56:6.56,z=-3.9+(i%4)*2.2;W.add(GEO.box,T(I,x,1.75,z,0,0,0,.03,.5,.85),wood);for(const k of[-.4,.4])W.add(GEO.cyl,T(I,x,1.72,z+k,0,0,i<4?-Math.PI/2:Math.PI/2,.02,.12,.02),iron);}
  for(const[x,z]of[[-5,4.6],[-4,4.9],[4.6,4.7],[5.5,4.2]]){W.add(GEO.cyl,T(I,x,0,z,0,0,0,.45,1.05,.45),M_('plank','#7a5434',{ts:2}));for(const y of[.15,.85])W.add(GEO.cyl,T(I,x,y,z,0,0,0,.465,.05,.465),iron);W.circles.push([x,z,.48]);}
  for(const s of[-1,1])W.add(GEO.slab,T(I,s*1.06,1.3,-5.55,0,0,0,.11,1.3,.11),M_('plank','#6a4228',{ts:1.6,bump:.03}));
  W.add(GEO.slab,T(I,0,2.66,-5.55,0,0,0,1.18,.11,.12),M_('plank','#6a4228',{ts:1.6,bump:.03}));
  for(const x of[-1,-.5,0,.5,1])W.add(GEO.ball,T(I,x,2.66,-5.43,0,0,0,.028,.028,.02),iron);
  for(const[x,z]of[[-3.5,-1],[3.5,-1],[0,3],[0,-3.6]]){W.add(GEO.cyl,T(I,x,2.9,z,0,0,0,.012,.3,.012),iron);orb(I,x,2.84,z,.09,.11,.09,glow('#ffcf88'),(g,M,m)=>W.add(g,M,m));W.add(GEO.cone,T(I,x,2.9,z,0,0,0,.24,.14,.24),iron);W.lights.push([[x,2.6,z],[2.6,1.9,1.1]]);}
  return _basement=W.done();
}
function door(open){const D=T(I,-.96,0,-5.57,0,open),iron=M_('metal','#55524c',{ts:2,spec:.6}),wood=M_('plank','#8a5a34',{ts:1.4,bump:.02});
  draw(GEO.slab,T(D,.96,1.28,0,0,0,0,.96,1.28,.06),wood);
  for(const y of[.5,1.9]){draw(GEO.slab,T(D,.96,y,.08,0,0,0,.96,.07,.025),iron);for(let i=0;i<5;i++)orb(D,.2+i*.38,y,.11,.022,.022,.015,steel('#8a867c'));}
  orb(D,1.6,1.15,.11,.07,.07,.07,steel('#c9a23c'));}
/* the night seen through the open door: a path, trees and the moon */
function outdoors(W){
  const add=(g,M,m)=>W.add(g,M,m),night=M_('flat','#0c1630',{emit:.55,spec:0}),R=scatter(311),r=(a,b)=>a+R()*(b-a);
  add(GEO.slab,T(I,0,-.5,-11,0,0,0,9,.49,4.7),M_('ground','#66704a',{ts:.5,bump:.06}));
  add(GEO.slab,T(I,0,.002,-10,0,0,0,.8,.005,3.6),M_('stone','#77736a',{ts:1.2,bump:.04}));
  add(GEO.slab,T(I,0,3,-15.6,0,0,0,11,5,.1),night);
  for(const[x,y]of Array.from({length:70},()=>[r(-7,7),r(1.6,5.5)]))add(GEO.ball,T(I,x,y,-15.45,0,0,0,.018,.018,.01),glow('#c8d4ff'));
  add(GEO.ball,T(I,1.3,3,-15.3,0,0,0,.42,.42,.05),M_('stone','#f4f0da',{ts:1.4,emit:1.5}));
  const bark=M_('bark','#5a4636',{ts:1,bump:.08}),leaf=M_('fur','#1c3a28',{ts:1,bump:.12,emit:.25}),leaf2=M_('fur','#142a1e',{ts:1,bump:.12,emit:.2});
  for(const[x,z]of[[-2.6,-9],[2.9,-10],[-4.2,-12],[4.6,-12.6],[-1.9,-13.6],[2,-14.2],[-6,-10],[6.2,-9.6],[.1,-14.8],[-3.4,-14.6],[5,-14.6]]){
    const h=r(2.6,4);add(GEO.taper,T(I,x,0,z,0,r(0,6),0,.14,h*.8,.14),bark);
    for(let k=0;k<6;k++){const q=1-k*.13;add(GEO.cone,T(I,x+r(-.05,.05),.8+k*h*.14,z,0,r(0,6),0,q,.75,q),k%2?leaf:leaf2);}}
  for(let i=0;i<160;i++)add(GEO.cone,T(I,r(-6,6),0,r(-14,-6.6),r(-.4,.4),r(0,6),r(-.4,.4),.02,r(.08,.22),.008),leaf);
  W.lights.push([[0,2.6,-8.5],[1.1,1.4,2.4]]);
}
function lab(){
  if(_lab)return _lab;
  const W=world({sun:[.3,1,.45],sunC:[.3,.36,.4],sky:[.16,.2,.23],gnd:[.07,.08,.085],fog:[.035,.05,.06],fogD:.025});
  const wall=M_('metal','#7a878c',{ts:.45,bump:.02,spec:.4}),dark=M_('metal','#3a4246',{ts:1,spec:.6}),top=M_('tile','#c8d0d0',{ts:2,spec:.7});
  W.add(GEO.box,T(I,0,-.5,0,0,0,0,10,.5,9),M_('tile','#7a8488',{ts:.6,bump:.02,spec:.6}));
  W.wall(-10,-9.4,10,-8.6,4.2,wall);W.wall(-10,8.6,10,9.4,4.2,wall);W.wall(-10.4,-9,-9.6,9,4.2,wall);W.wall(9.6,-9,10.4,9,4.2,wall);
  for(const[x,z]of[[-6,-2],[6,-2],[-6,4],[6,4]]){W.wall(x-1.4,z-.6,x+1.4,z+.6,.92,dark);W.add(GEO.box,T(I,x,.96,z,0,0,0,1.5,.05,.68),top);
    for(let i=0;i<6;i++){const fx=x-1.1+i*.44,col=['#40e070','#d040c0','#40b0e0','#e0c040'][i%4];W.add(GEO.ball,T(I,fx,1.1,z+(i%2)*.3-.15,0,0,0,.1,.09,.1),M_('flat',col,{emit:1.6,spec:1.5}));W.add(GEO.cyl,T(I,fx,1.14,z+(i%2)*.3-.15,0,0,0,.028,.18,.028),gloss('#cde',{spec:2}));}}
  for(let i=-7;i<=7;i+=2){W.add(GEO.box,T(I,i,3,-8.55,0,0,0,.6,.06,.04),glow('#9ce8ff'));W.add(GEO.cyl,T(I,i+1,0,-8.45,0,0,0,.09,4.2,.09),dark);}
  for(const s of[-1,1]){W.add(GEO.box,T(I,s*8,1.1,-7.8,0,0,0,1,1.1,.6),dark);for(let i=0;i<12;i++)W.add(GEO.box,T(I,s*8-.7+(i%4)*.46,1.2+(i/4|0)*.28,-7.17,0,0,0,.12,.07,.02),glow(i%3?'#48e890':'#f05040'));W.boxes.push([s*8-1,-8.4,s*8+1,-7.2]);}
  W.lights.push([[0,3.4,-4],[2,4,3.4]],[[-6,3.2,1],[2.2,2.6,3]],[[6,3.2,1],[2.2,2.6,3]],[[0,3.6,3],[3,3,3]],[[0,3,-7],[1,2,3]]);
  return _lab=W.done();
}

/* ---------- transient particles ---------- */
let bits=[];
function burst(p,n,mat,speed,size,life=1.2){for(let i=0;i<n;i++)bits.push({p:[...p],v:[rnd(-speed,speed),rnd(-.3,speed),rnd(-speed,speed)],r:[rnd(0,6),rnd(0,6)],s:size*rnd(.5,1.5),mat,life:life*rnd(.6,1.2)});}
const GLASS=M_('flat','#bfe8f0',{a:.45,spec:3,emit:.3});
function stepBits(dt){for(const b of bits){b.life-=dt;b.v[1]-=7*dt;for(let i=0;i<3;i++)b.p[i]+=b.v[i]*dt;if(b.p[1]<.02){b.p[1]=.02;b.v=[0,0,0];}
    draw(b.mat===GLASS?GEO.box:GEO.ball,T(I,...b.p,b.r[0],b.r[1],0,b.s,b.mat===GLASS?b.s*.12:b.s,b.s*.7),b.mat);}bits=bits.filter(b=>b.life>0);}

/* ---------- game state ---------- */
let mode='menu',G=null,clock=0,cine=null;
const keys={},stick={x:0,y:0};let firing=false,runHeld=false;

function newGame(){
  const a=hero.acc;
  G={maxHp:100+(a.scar?40:0),slots:a.hat?15:5,str:a.scar?1.25:1,speed:a.glasses?1.2:1,drain:a.glasses?.5:1,burger:a.burger?1:0,
    inv:[],held:0,hunger:100,stam:100,inv_t:0,boost:0,stage:'basement'};
  G.hp=G.maxHp;G.zoom=false;G.attacked=false;G.seenRage=false;G.checkpoint='walk';
}
function enter(stage){
  G.stage=stage;bits=[];
  Object.assign(G,{cool:0,rel:0,kick:0,flash:0,pain:0,pitch:0,bob:0,bolts:[],foe:null,dead:false,won:0,full:false,tired:false,zoom:false,raged:false,bucket:false,npcs:null,minis:[],soldiers:[],fires:[]});
  const gun=(id,x,y,z,ry)=>({id,x,y,z,ry,rack:true}),it=(id,x,z,y=1)=>({id,x,y,z,ry:0});
  $('scope').classList.add('hide');
  if(stage==='basement'){G.world=basement();G.p={x:0,z:3.6,a:-Math.PI/2};G.g={x:2.2,z:3,a:-Math.PI/2};G.pick=[];
    Object.keys(GUNS).forEach((id,i)=>G.pick.push(gun(id,i<4?-6.05:6.05,.92,-3.9+(i%4)*2.2,i<4?0:Math.PI)));
    ['burger','bread','apple','beans','jerky'].forEach((id,i)=>G.pick.push(it(id,-1.2+i*.6,.3)));
    ['bandage','medkit','adren'].forEach((id,i)=>G.pick.push(it(id,-1+i,-.3)));
    G.pick.push(it('bandage',-.5,-.3),it('burger',1.5,-.3));}
  if(stage==='hunt'){G.world=forest();G.p={x:0,z:15.5,a:-Math.PI/2};G.g={x:1.6,z:16.2,a:-Math.PI/2};
    G.pick=[it('ammo',-7,9,.2),it('ammo',9,-2,.2),it('ammo',-4,-16,.2),it('apple',6,14,.2),it('jerky',-11,2,.2),it('bandage',8,-9,.2),it('beans',-15,-2,.2)];
    G.foe={x:.4,z:8,hp:1800,max:1800,speed:4.3,cd:1,atk:0,walk:0,a:Math.PI/2,stuck:0,side:1,howl:1.5,dead:0,dmg:34,swing:1.15,rest:1.7,h:2.6};}
  if(stage==='street')setupStreet();
  G.l={x:G.g.x-3,z:G.g.z,a:G.g.a};for(const [i,q] of allies().entries())Object.assign(q,{hp:100,down:0,cd:1,walk:0,amp:0,stuck:0,side:i?-1:1});G.shoutT=undefined;
  G.save=JSON.stringify({inv:G.inv,held:G.held,burger:G.burger});
  show(null);mode='play';ui(true);
}
function ui(on){$('hud').classList.toggle('hide',!on);$('pad').classList.toggle('hide',!on||!matchMedia('(pointer:coarse)').matches);$('bb').classList.toggle('hide',!G||!G.burger);$('boss').classList.toggle('hide',!(on&&G&&G.foe));$('talk').classList.add('hide');if(!on){$('scope').classList.add('hide');if(G)G.zoom=false;}firing=runHeld=false;stick.x=stick.y=0;for(const k in keys)keys[k]=false;}

/* ---------- collision ---------- */
function blocked(x,z,r){const w=G.world;return w.boxes.some(b=>x>b[0]-r&&x<b[2]+r&&z>b[1]-r&&z<b[3]+r)||w.circles.some(c=>(x-c[0])**2+(z-c[1])**2<(c[2]+r)**2);}
function walk(e,dx,dz,r){let moved=0;if(!blocked(e.x+dx,e.z,r)){e.x+=dx;moved+=Math.abs(dx);}if(!blocked(e.x,e.z+dz,r)){e.z+=dz;moved+=Math.abs(dz);}return moved;}
function sight(a,b){const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d*3);for(let i=1;i<n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,0))return false;return true;}
/* head for a target, curving round obstacles */
function chase(e,t,dist,sp,dt,r){
  const a=Math.atan2(t.z-e.z,t.x-e.x);e.stuck=Math.max(0,e.stuck-dt);
  if(Math.hypot(t.x-e.x,t.z-e.z)<=dist){e.a=a;return false;}
  const offs=e.stuck?[1.6,2.2,.9,0,-1.6,3.1]:[0,.5,1,1.5,2.1,-.5,-1,-1.5,3.1];
  for(const o of offs){const d=a+o*e.side,nx=Math.cos(d),nz=Math.sin(d);
    if(!blocked(e.x+nx*.7,e.z+nz*.7,r)&&!blocked(e.x+nx*sp*dt,e.z+nz*sp*dt,r)){walk(e,nx*sp*dt,nz*sp*dt,r);e.a=d;if(Math.abs(o)>1.2&&!e.stuck)e.stuck=.8;return true;}}
  e.side*=-1;return false;
}

/* ---------- actions ---------- */
const held=()=>G.inv[G.held];
function equip(i){if(G.inv.length){G.held=(i+G.inv.length)%G.inv.length;G.rel=0;G.cool=.35;G.kick=1.6;G.zoom=false;SFX.click();}}
function reload(){const s=held();if(s&&GUNS[s.id]&&!G.rel&&s.mag<GUNS[s.id].mag&&s.res>0){G.rel=1.7;SFX.click();}}
function consume(){const s=held(),d=ITEMS[s.id];
  if(d.food&&!d.hp&&G.hunger>95)return;if(d.hp&&!d.food&&G.hp>=G.maxHp&&!d.boost)return;
  if(d.food){G.hunger=Math.min(100,G.hunger+d.food);SFX.eat();}else SFX.click();
  if(d.hp)G.hp=Math.min(G.maxHp,G.hp+d.hp);if(d.boost){G.boost=d.boost;G.stam=100;}
  G.inv.splice(G.held,1);G.held=Math.max(0,Math.min(G.held,G.inv.length-1));G.cool=.7;}
function megaBurger(){if(mode!=='play'||!G.burger)return;G.burger=0;G.inv_t=60;SFX.power();$('bb').classList.add('hide');}
/* does the view ray hit the enemy? */
function aimed(f,max){const p=G.p,dx=f.x-p.x,dz=f.z-p.z,d=Math.hypot(dx,dz),along=dx*Math.cos(p.a)+dz*Math.sin(p.a),off=Math.abs(dz*Math.cos(p.a)-dx*Math.sin(p.a));
  const h=1.62+Math.tan(G.pitch)*d;return along>0&&d<max&&off<.6&&h>-.2&&h<(f.h||2.6)&&sight(p,f);}
const targets=()=>(G.foe?[G.foe]:G.minis).filter(f=>!f.dead);
function aimedAt(max){return targets().filter(f=>aimed(f,max)).sort((a,b)=>Math.hypot(a.x-G.p.x,a.z-G.p.z)-Math.hypot(b.x-G.p.x,b.z-G.p.z))[0];}
function damage(f,n,mine){if(f.dead)return;f.hp-=n;if(mine){buzz(n>60?70:30);nice();}burst([f.x,1.2+rnd(-.3,.3),f.z],6,gloss('#6a0806',{spec:1}),1.8,.035,.7);
  if(f.hp<=0){f.dead=.001;if(f===G.foe){G.won=3.5;SFX.howl();}}}
/* pull the view onto the werewolf when it is nearly lined up */
function assist(rate,cone){const p=G.p,off=f=>{const a=Math.atan2(f.z-p.z,f.x-p.x)-p.a;return Math.atan2(Math.sin(a),Math.cos(a));};
  const f=targets().filter(f=>Math.abs(off(f))<cone&&Math.hypot(f.x-p.x,f.z-p.z)<45&&sight(p,f)).sort((a,b)=>Math.abs(off(a))-Math.abs(off(b)))[0];if(!f)return;
  const d=Math.hypot(f.x-p.x,f.z-p.z),k=Math.min(1,rate);p.a+=off(f)*k;G.pitch+=(Math.atan2((f.h?f.h*.55:1.5)-1.62,d)-G.pitch)*k;}
function toggleScope(){const s=held();if(mode!=='play')return;G.zoom=!G.zoom&&!!(s&&GUNS[s.id]);SFX.click();}
function attack(){
  const s=held();if(G.cool>0||G.rel||G.dead)return;if(G.bucket){throwWater();firing=false;return;}
  if(!s){G.cool=.7;G.kick=2;SFX.click();const t=aimedAt(2);if(t)damage(t,20*G.str,true);return;}
  if(ITEMS[s.id]){consume();firing=false;return;}
  const g=GUNS[s.id];
  if(!s.mag){if(s.res){reload();}else{G.cool=.7;G.kick=2;SFX.click();const t=aimedAt(2.2);if(t)damage(t,45*G.str,true);}return;}
  assist(.8,G.zoom?.12:.3);s.mag--;G.cool=g.rate;G.flash=.06;G.kick=1;SFX.shot(g.dmg>60);
  G.pitch=Math.min(.6,G.pitch+(g.dmg>60?.035:.006));
  const f=aimedAt(60);if(f){const d=Math.hypot(f.x-G.p.x,f.z-G.p.z);damage(f,g.dmg*G.str*(g.short?clamp(1.3-d*.08,.2,1):1),true);}
}
function collect(dt){
  for(const o of G.pick){o.wait=Math.max(0,(o.wait||0)-dt);if(o.back&&(o.back-=dt)<=0){o.back=0;o.gone=false;}
    const near=Math.hypot(o.x-G.p.x,o.z-G.p.z)<(G.stage==='basement'?(o.rack?1.25:.95):.9);
    if(!near||o.gone||o.wait)continue;
    if(G.stage==='basement'&&!o.rack){const d=Math.atan2(o.z-G.p.z,o.x-G.p.x)-G.p.a;if(Math.cos(d)<.93)continue;}
    if(o.id==='ammo'){let used=false;for(const s of G.inv)if(GUNS[s.id]&&s.res<GUNS[s.id].res){s.res=GUNS[s.id].res;used=true;}if(used){o.gone=true;o.back=25;SFX.click();}continue;}
    if(G.inv.length>=G.slots){o.wait=1;continue;}
    o.gone=true;const g=GUNS[o.id];G.inv.push(g?{id:o.id,mag:g.mag,res:g.res}:{id:o.id});if(g)equip(G.inv.length-1);else SFX.click();
    o.wait=.5;break;}
}

/* ---------- update ---------- */
function update(dt){
  const p=G.p,f=G.foe;
  for(const k of['cool','flash','pain','boost','inv_t'])G[k]=Math.max(0,G[k]-dt);
  G.kick=Math.max(0,G.kick-dt*7);
  if(G.dead){G.dead+=dt;if(G.dead>2&&mode==='play')died();return;}
  if(G.rel){G.rel-=dt;if(G.rel<=0){G.rel=0;const s=held(),n=Math.min(GUNS[s.id].mag-s.mag,s.res);s.mag+=n;s.res-=n;SFX.click();}}
  if(G.zoom){const s0=held();if(!s0||!GUNS[s0.id]||G.rel)G.zoom=false;else assist(dt*3,.1);}
  p.a+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*2.4*dt;
  let fw=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-stick.y,sd=(keys.KeyD?1:0)-(keys.KeyA?1:0)+stick.x;
  const len=Math.max(1,Math.hypot(fw,sd));fw/=len;sd/=len;const moving=Math.hypot(fw,sd)>.15;
  if(G.stam<=0)G.tired=true;if(G.stam>25)G.tired=false;
  const running=moving&&(runHeld||keys.ShiftLeft||keys.ShiftRight)&&!G.tired;
  G.stam=clamp(G.stam+(running?(G.boost||G.inv_t?0:-20*G.drain):G.hunger>0?14:5)*dt,0,100);
  const sp=(running?5.4:3)*G.speed*(G.boost?1.2:1);
  walk(p,(Math.cos(p.a)*fw-Math.sin(p.a)*sd)*sp*dt,(Math.sin(p.a)*fw+Math.cos(p.a)*sd)*sp*dt,.28);
  if(moving){const was=Math.floor(G.bob/Math.PI);G.bob+=dt*sp*2.6;if(Math.floor(G.bob/Math.PI)!==was)SFX.step(G.stage==='basement'?'wood':'ground');}
  if(G.stage!=='basement'){G.hunger=Math.max(0,G.hunger-(running?.7:.35)*dt);if(!G.hunger&&!G.inv_t)G.hp-=1.5*dt;}
  if(firing){const s=held();attack();if(!(s&&GUNS[s.id]&&GUNS[s.id].auto))firing=false;}
  collect(dt);
  if(G.stage==='basement'&&p.z<-5&&Math.abs(p.x)<.9){
    if(G.inv.some(s=>GUNS[s.id])){doorScene();}
    else{p.z=-4.4;voiceLine('george','Grab a weapon first. They are on the side tables.');brief('Not without a gun','George: "Grab a weapon first. They are on the side tables."',()=>{show(null);mode='play';ui(true);});}
    return;}

  if(G.stage==='street'){updateStreet(dt);if(mode!=='play')return;}

  allies().forEach((q,i)=>updateAlly(q,i,dt));

  if(f){
    if(f.dead){f.dead+=dt;G.won-=dt;if(G.won<=0)won();}
    else{
      if(!G.raged&&f.hp<=f.max/2){if(G.seenRage)enrage();else{firing=false;rageScene();return;}}
      if(f.red&&(f.nextRoar-=dt)<=0){f.nextRoar=3.2;SFX.roar();}
      f.cd-=dt;G.grace=Math.max(0,(G.grace||0)-dt);if((f.pick=(f.pick===undefined?5:f.pick)-dt)<=0){f.pick=rnd(3,5);f.who=(Math.random()*4|0)%3;}
      let t=[p,G.g,G.l][f.who||0];if(!t||t.down>0)t=p;const d=Math.hypot(t.x-f.x,t.z-f.z);
      if(!f.red)shouting(dt);
      if(f.howl>0){f.howl-=dt;f.a=Math.atan2(p.z-f.z,p.x-f.x);f.amp=0;}
      else{
        if(f.atk){const before=f.atk;f.atk+=dt/f.swing;f.amp=0;   // slow, readable swing
          if(before<.82&&f.atk>=.82){const ft=f.tgt,fd=Math.hypot(ft.x-f.x,ft.z-f.z);hiss(1200,.2,.3);
            if(fd<(f.red?2.5:2.15)){if(ft===p){if(!G.inv_t&&!G.grace){if(f.red){G.hp=G.hp>1?1:0;G.grace=1.6;if(G.hp)callout('lena','You are nearly down! Heal, quick!');}else G.hp-=f.dmg;G.pain=.7;SFX.hurt();}}else{ft.hp-=34;if(ft.hp<=0){ft.hp=0;ft.down=15;}}}}
          if(f.atk>=1){f.atk=0;f.cd=f.rest;}}
        else{const went=chase(f,t,1.5,f.cd>.6?f.speed*.45:f.speed,dt,.4);f.amp=went?1:0;if(went)f.walk+=dt*(f.cd>.6?6:11);
          if(d<(f.red?2.2:1.85)&&f.cd<=0){f.atk=.001;f.tgt=t;SFX.growl();}}
      }
    }
  }
  if(G.hp<=0){G.hp=0;G.dead=.001;firing=false;}
}
function bars(){const f=G.foe;$('boss').classList.toggle('hide',!(mode==='play'&&f));if(f){$('bosshp').style.width=clamp(f.hp/f.max*100,0,100)+'%';$('bossname').textContent=f.red?'ENRAGED WEREWOLF':'WEREWOLF';}
  if(G.stage==='street'&&mode==='play'){const left=G.minis.filter(m=>!m.dead),bar=(label,v)=>{$('boss').classList.remove('hide');$('bossname').textContent=label;$('bosshp').style.width=clamp(v,0,1)*100+'%';};
    const life=()=>G.minis.reduce((a,m)=>a+Math.max(0,m.hp),0)/G.minis.reduce((a,m)=>a+(m.max||90),0);
    if(G.phase==='attack')bar(`MINI WEREWOLVES ${left.length} · FIRES ${G.fires.filter(o=>!o.out).length}`,life());
    else if(G.phase==='repair')bar(G.tools?'REPAIRING THE CRANE':"GET LENA'S TOOL BUCKET",G.fixes.reduce((a,f)=>a+Math.min(1,f.p),0)/3);
    else if(G.phase==='march'&&left.length)bar('WEREWOLVES '+left.length,life());else $('boss').classList.add('hide');}
  $('talk').classList.toggle('hide',!(mode==='play'&&nearNpc()));
  const sc=G.zoom&&!G.dead&&mode==='play';$('scope').classList.toggle('hide',!sc);
  $('hp').style.width=clamp(G.hp/G.maxHp*100,0,100)+'%';$('hp').style.background=G.inv_t?'linear-gradient(#ffe878,#c88a10)':'';$('hu').style.width=G.hunger+'%';$('st').style.width=G.stam+'%';
  const low=G.hp<G.maxHp*.35?.45:0,hurt=Math.max(G.pain,G.dead?Math.min(1,G.dead):0,low);
  $('fx').style.boxShadow=hurt?`inset 0 0 ${120+hurt*200}px rgba(150,0,0,${Math.min(1,hurt+.2)})`:G.inv_t?'inset 0 0 90px rgba(255,200,40,.55)':'inset 0 0 130px rgba(0,0,0,.6)';}

/* ---------- drawing the game ---------- */
function scenery(w){for(const s of w.parts)draw(s.mesh,I,s.mat);}
function drawGame(){
  const p=G.p,w=G.world,f=G.foe;let lights=[...w.lights];
  const look0=[p.x+Math.cos(p.a),1.6,p.z+Math.sin(p.a)];
  if(G.stage==='street'){drawStreet([p.x,1.62,p.z],look0,G.attacked);lights=streetLights;}
  else{scenery(w);if(G.stage==='basement')door(0);else pig(T(I,.6,0,6.5,0,1),clock,1);}
  const bob=Math.sin(G.bob)*.035,eyeH=G.dead?Math.max(.35,1.62-G.dead*1.4):1.62+bob;
  const eye=[p.x,eyeH,p.z],dir=[Math.cos(p.a)*Math.cos(G.pitch),Math.sin(G.pitch),Math.sin(p.a)*Math.cos(G.pitch)],target=[eye[0]+dir[0],eye[1]+dir[1],eye[2]+dir[2]];
  for(const o of G.pick){if(o.gone)continue;
    const spin=G.stage==='basement'?0:clock*1.5,y=o.y+(G.stage==='basement'?0:Math.sin(clock*3)*.05+.15);
    if(GUNS[o.id])armed(o.id,T(I,o.x,y+.04,o.z-.2,0,o.ry,Math.PI/2,1.7));else prop(o.id,T(I,o.x,y,o.z,0,spin,0,G.stage==='basement'?1:1.5));
    if(G.stage!=='basement')lights.push([[o.x,.8,o.z],[.5,.45,.2]]);}
  drawAlly(G.g,GEORGE,lights);drawAlly(G.l,LENA,lights);
  if(f){const M=T(I,f.x,0,f.z,0,face(f.a)),fall=f.dead?Math.min(1,f.dead*1.6):0;
    beast(M,{gallop:f.red&&f.amp?1:0,walk:f.walk,amp:f.amp,t:clock*(f.red?2:1),attack:f.atk,howl:f.howl>0?1:0,fall,jaw:f.dead?.5:f.red?.7+Math.sin(clock*14)*.12:undefined},f.red?1.5:1.08,f.red);if(f.red)lights.push([[f.x,2.2,f.z],[2.4,.25,.15]]);lights.push([[f.x+Math.cos(f.a)*.9,2,f.z+Math.sin(f.a)*.9],[.7,.45,.15]]);}
  stepBits(mode==='play'?1/60:0);
  const s1=held(),z=G.zoom&&s1&&ZOOM[s1.id]||1;
  if(!G.dead&&z===1)viewmodel(eye,target,bob);
  if(G.flash)lights.push([[p.x+dir[0],1.5,p.z+dir[2]],[6,4,1.6]]);
  render(eye,target,w.env,lights,G.stage==='hunt'?2.2:.5,2*Math.atan(Math.tan(.575)/z));
}
/* arms and whatever is in hand, placed relative to the camera */
function viewmodel(eye,target,bob){
  const{f,r,u}=basis(eye,target),C=new Float32Array([-r[0],-r[1],-r[2],0,u[0],u[1],u[2],0,f[0],f[1],f[2],0,eye[0],eye[1],eye[2],1]);
  const out=(g,M,m)=>VLIST.push([g,M,m]),L=lookOf(hero),sk=skinM(L.skin),s=held(),relo=G.rel?Math.sin((1.7-G.rel)/1.7*Math.PI):0;
  const sway=Math.sin(G.bob*.5)*.008,B=T(C,-.17+sway,-.17+bob*.25-relo*.14-(G.kick>1?(G.kick-1)*.25:0),.42-Math.min(1,G.kick)*.05,-Math.min(1,G.kick)*.13+relo*.5,.045,relo*.6);
  const hand=(x,y,z,from)=>{seg(C,from,[x,y,z],.04,L.shirtM,GEO.taper,out);
    const h=[x,y,z],n=norm(sub(h,from)),w=[x-n[0]*.05,y-n[1]*.05,z-n[2]*.05];orb(C,...w,.034,.034,.042,sk,out);orb(C,x,y,z,.036,.032,.045,sk,out);
    for(let i=0;i<4;i++)seg(C,[x+.02,y+.012-i*.017,z],[x-.028,y+.004-i*.017,z+.028],.0095,sk,GEO.cyl,out);
    seg(C,[x+.02,y+.022,z-.01],[x-.012,y+.034,z+.035],.0115,sk,GEO.taper,out);};
  const at=(M,x,y,z)=>{const wx=M[0]*x+M[4]*y+M[8]*z+M[12]-eye[0],wy=M[1]*x+M[5]*y+M[9]*z+M[13]-eye[1],wz=M[2]*x+M[6]*y+M[10]*z+M[14]-eye[2];return[-(wx*r[0]+wy*r[1]+wz*r[2]),wx*u[0]+wy*u[1]+wz*u[2],wx*f[0]+wy*f[1]+wz*f[2]];};
  if(G.stage==='street'){for(let i=0;i<5;i++)orb(C,-.215-i*.016,-.265-i*.02+.012*(i%2),.34-i*.04,.016,.014,.02,gloss('#6a0505',{spec:1.4}),out);}
  if(G.bucket){const Bk=T(C,0,-.3+bob*.2,.55-G.kick*.1,.25);out(GEO.taper,T(Bk,0,.16,0,Math.PI,0,0,.13,.19,.13),M_('metal','#8a9298',{ts:3,spec:1}));out(GEO.cyl,T(Bk,0,.14,0,0,0,0,.112,.01,.112),M_('flat','#3090d0',{spec:3,emit:.4}),out);hand(-.14,-.2,.53,[-.34,-.45,.05]);hand(.14,-.2,.53,[.34,-.45,.05]);return;}
  if(!s){const punch=G.kick>0?Math.sin(Math.min(1,G.kick/2)*Math.PI)*.25:0;hand(-.19,-.19,.42+punch,[-.34,-.4,.05]);hand(.19,-.22,.38,[.34,-.4,.05]);return;}
  if(GUNS[s.id]){const len=armed(s.id,B,out),h=at(B,0,-.04,-.012);hand(...h,[-.32,-.42,.08]);
    if(!['pistol','magnum'].includes(s.id))hand(...at(B,0,-.025,Math.min(.27,len*.55)),[.2,-.45,.1]);else hand(h[0]+.035,h[1]-.02,h[2]+.01,[.18,-.45,.08]);
    if(G.flash&&s.id!=='silver'){orb(B,0,.03,len+.04,.035,.035,.07,glow('#ffb030'),out);orb(B,0,.03,len+.03,.018,.018,.04,glow('#fff6d0'),out);
      for(let i=0;i<5;i++){const a=i*1.256+clock*40;seg(B,[0,.03,len+.02],[Math.cos(a)*.09,.03+Math.sin(a)*.09,len+.09],.015,glow('#ff9020'),GEO.cone,out);}}}
  else{prop(s.id,T(C,-.14,-.14+bob*.2,.42,.15,.4,0),out);hand(-.15,-.22,.4,[-.32,-.42,.08]);}
}

/* ---------- cutscene ---------- */
const smooth=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*smooth(k));
function intro(){
  audio();loadClip();show(null);ui(false);mode='cine';bits=[];$('cine').classList.remove('hide');
  cine={t:0,fired:{},draw:drawCine,end:endIntro};lightMusic();
}
function once(k,when,fn){if(cine.t>=when&&!cine.fired[k]){cine.fired[k]=1;fn();}}
const LINES=[[0,'Beneath the town, in a lab that is not on any map...'],[4.5,'Dr Papasavvas: "Years of work. One flask. Tonight, evolution obeys me."'],[10.5,'Dr Papasavvas: "Hold still, my beautiful experiment."'],[15,'The serum is changing it...'],[20,''],[23.5,'Dr Papasavvas: "Magnificent. You have ONE mission."'],[27.5,'Dr Papasavvas: "Attack NAME... and their friend George."'],[29.8,'']];
function drawCine(dt){
  cine.t+=dt;const t=cine.t,W=lab(),lights=[...W.lights],TZ=-4;
  scenery(W);
  if((t<4.3||(t>9.6&&t<11.6)||(t>18.6&&t<20.4))&&cine.t>(cine.nextStep||0)){cine.nextStep=cine.t+.47;SFX.step('tile');}
  // containment tank
  const broken=t>=21.5,st=M_('metal','#30373b',{ts:2,spec:.8});
  draw(GEO.cyl,T(I,0,0,TZ,0,0,0,1.35,.14,1.35),st);
  for(let i=0;i<8;i++){const a=i*.785+.39;draw(GEO.cyl,T(I,Math.cos(a)*1.3,.1,TZ+Math.sin(a)*1.3,0,0,0,.035,broken&&Math.sin(a)>.3?.5:2.5,.035),st);}
  if(!broken){draw(GEO.cyl,T(I,0,2.55,TZ,0,0,0,1.35,.09,.09),st);
    for(let i=0;i<8;i++){const a=i*.785;draw(GEO.box,T(I,Math.cos(a)*1.2,1.35,TZ+Math.sin(a)*1.2,0,Math.PI/2-a,0,.49,1.2,.012),M_('flat','#9ad8e0',{a:.14,spec:4}));}
    if(t>19.3)for(let i=0;i<9;i++)seg(I,[Math.sin(i*2.3)*.1,1.5+Math.cos(i*3.1)*.1,TZ+1.23],[Math.cos(i*.7)*.85,1.5+Math.sin(i*.7)*.95*Math.min(1,(t-19.3)/1.5),TZ+1.12],.006,glow('#e8ffff'),GEO.cyl);}
  once('punch',19.3,()=>{thump(0);SFX.crack();});once('punch2',20.4,()=>{thump(0);SFX.crack();});
  once('smash',21.5,()=>{SFX.glass();SFX.growl();buzz(200);for(let i=0;i<9;i++)burst([rnd(-.9,.9),rnd(.3,2.4),TZ+1.1],16,GLASS,3.4,.09,4);});
  // the doctor
  let dx=-4.2,dz=-.6,da=-.9,amp=0,arm=[[-.3,1.18,.2],[-.2,1.22,.45]],flask=true;
  if(t<4.5){const k=smooth(t/4.5);dx=-6+1.8*k;dz=.6-1.2*k;da=-.6;amp=k<.95?.7:0;}
  if(t>9.5){const k=(t-9.5)/2.2;[dx,dz]=mix([-4.2,-.6],[-1.75,TZ+.3],k);da=-.5;amp=k<1?1:0;if(k>=1)da=Math.atan2(TZ-dz,-dx);}
  if(t>11.8&&t<15.2)arm=mix([0,0],[1,1],(t-11.8)/1)[0]>.5?[[-.3,1.55,.3],[-.1,2.02,.62]]:[[-.32,1.35,.2],[-.2,1.6,.45]];
  if(t>15.2){flask=false;arm=null;}
  if(t>18.5){const k=(t-18.5)/2;[dx,dz]=mix([-1.75,TZ+.3],[-3,TZ+1.6],k);da=Math.atan2(TZ-dz,-dx);amp=k<1?.6:0;}
  if(t>23.5){da=Math.atan2((TZ+2.4)-dz,-dx);arm=[[-.36,1.38,.2],[-.3,1.48,.58]];}
  const D=T(I,dx,0,dz,0,face(da));human(D,DOC,{walk:t*7,amp,t,armR:arm,headY:t<4.5?Math.sin(t)*.3:0,headX:t>5&&t<9?-.15:0});
  if(flask){const h=arm[1],F=T(D,h[0],h[1],h[2]+.07,t>12.3?smooth((t-12.3)/.8)*2.2:0);
    orb(F,0,0,0,.075,.07,.075,M_('flat','#50ff80',{emit:2.4,a:.8,spec:2}));draw(GEO.cyl,T(F,0,.05,0,0,0,0,.022,.11,.022),gloss('#cfe',{spec:3}));
    lights.push([[dx+Math.cos(da)*.6,1.4,dz+Math.sin(da)*.6],[.4,2,.7]]);}
  if(t>12.8&&t<15.4&&Math.random()<.8){bits.push({p:[rnd(-1.25,-.85),2.3,TZ+rnd(-.05,.25)],v:[rnd(.8,1.3),rnd(-.2,.5),rnd(-.1,.1)],r:[0,0],s:rnd(.02,.05),mat:glow('#50ff70'),life:.9});if(Math.random()<.2)SFX.bubble();}
  // the wolf and what it becomes
  once('growl1',15,()=>SFX.growl());once('growl2',17,()=>{SFX.growl();tone(80,400,2,.12);});once('roar',29.6,()=>{SFX.roar();buzz([300,100,900]);});
  const change=clamp((t-14.5)/3.5,0,1);
  if(t<18){wolf(T(I,0,.14,TZ,0,.25,0,1+change*change*.75),t,change);if(change)burst([rnd(-.5,.5),rnd(.3,1.2),TZ+rnd(-.4,.4)],Math.random()<.5?1:0,glow('#70ff60'),.8,.03,.8);}
  else{let wz=TZ,wy=.14,pose={t,howl:0,attack:0,walk:0,amp:0};
    if(t<19)pose.howl=1;
    if(t>19&&t<21.6){pose.attack=((t-19)%1.2)/1.2;wz=TZ+.25;}
    if(t>21.5){const k=(t-21.8)/1.4;[wz,wy]=mix([TZ+.25,.14],[TZ+2.4,0],k);pose.amp=k>0&&k<1?1:0;pose.walk=t*9;pose.howl=t<23.6?1:0;}
    let wa=Math.PI/2;if(t>23.6){wa=Math.atan2(dz-wz,dx)*(t<30?smooth((t-23.6)):smooth((31-t)))+Math.PI/2*(t<30?1-smooth(t-23.6):smooth(t-30));}
    if(t>29.8&&t<32.4){pose.howl=1;pose.jaw=.8+Math.sin(t*30)*.08;}
    if(t>31.5){const k=(t-31.5)/1.6;wz=TZ+2.4+k*k*4.2;wa=Math.PI/2;pose.amp=1;pose.walk=t*13;pose.attack=clamp(k,0,.8);}
    werewolf(T(I,0,wy,wz,0,face(wa)),pose,1.12);}
  lights.push([[0,.5,TZ],[.5+change*(t<20?2.5:.5),2+change*(t<20?5:1),.8+change]]);
  stepBits(dt);
  // camera
  let eye,look;
  if(t<4.5){eye=mix([5,3,5.5],[1.5,2.1,3],t/4.5);look=mix([-1,1.1,-3],[-3.6,1.2,-1.5],t/4.5);}
  else if(t<9.5){eye=mix([-2.9,1.75,.9],[-3.25,1.7,.3],(t-4.5)/5);look=[dx,1.55,dz];}
  else if(t<14.5){eye=mix([1.8,1.9,.2],[1,1.7,-.9],(t-9.5)/5);look=[-.8,1.35,TZ];}
  else if(t<19){eye=mix([.9,1.2,TZ+3.4],[.3,1.5,TZ+2.6],(t-14.5)/4.5);look=[0,1.1,TZ];}
  else if(t<23.5){const sh=t>21.5&&t<22.2?.09:0;eye=mix([2.3,1.5,TZ+4.4],[2.8,1.7,TZ+5.4],(t-19)/4.5);eye=[eye[0]+rnd(-sh,sh),eye[1]+rnd(-sh,sh),eye[2]];look=mix([0,1.4,TZ+.5],[0,1.4,TZ+2],(t-21.5)/1.5);}
  else if(t<27.5){eye=mix([-1.3,1.75,TZ+3.6],[-1.8,1.75,TZ+3.1],(t-23.5)/4);look=[dx,1.5,dz];}
  else if(t<29.6){eye=mix([2.8,2,TZ+6.2],[2,2,TZ+5.8],(t-27.5)/2);look=[-1,1.4,TZ+2];}
  else if(t<31.5){const sh=t>30.6?.04:0;eye=mix([1.1,1.5,TZ+7.2],[.5,1.8,TZ+6.2],(t-29.6)/1.9);eye=[eye[0]+rnd(-sh,sh),eye[1]+rnd(-sh,sh),eye[2]];look=[0,1.85,TZ+2.4];}
  else{eye=[0,1.7,TZ+7.4];look=[0,1.6,TZ+2];}
  const line=LINES.filter(l=>t>=l[0]).pop()[1].replace('NAME',hero.name);if($('sub').textContent!==line)$('sub').textContent=line;
  once('leap',32.6,()=>SFX.jumpscare());
  $('fx').style.boxShadow='inset 0 0 160px #000';$('fx').style.background=t>32.6?`rgba(0,0,0,${Math.min(1,(t-32.6)*2)})`:t>17.8&&t<18.4?`rgba(200,255,200,${1-Math.abs(t-18.1)/.3})`:'';
  render(eye,look,W.env,lights,0,.95);
  if(t>33.4)endIntro();
}
function endIntro(){stopMusic();cine=null;bits=[];$('cine').classList.add('hide');$('fx').style.background='';
  brief('Mission 1: Gear up',`This is George and his sister Lena's gun basement, ${esc(hero.name)}. Walk up to a weapon on the side tables to take it. Look straight at food and medicine on the middle table to take them. You can carry ${G.slots} items. Leave through the wooden door when you are ready.`,()=>enter('basement'));}

/* ---------- pictures for the menus ---------- */
const THUMBS={},STUDIO={sun:[.4,.7,.6],sunC:[.9,.85,.8],sky:[.55,.55,.6],gnd:[.22,.2,.18],fog:[.13,.12,.11],fogD:0};
function thumb(key,scene,eye,look){
  if(!THUMBS[key]){LIST=[];scene();render(eye,look,STUDIO,[[[-1.5,2,1.5],[.6,.7,1]]],0,.6,160);THUMBS[key]=cv.toDataURL('image/jpeg',.85);}
  return `<img src="${THUMBS[key]}" alt="">`;}
const itemPic=id=>GUNS[id]?thumb('g'+id,()=>{const x={pistol:.07,magnum:.1,smg:.07,shotgun:.17,rifle:.14,lmg:.15,sniper:.2,silver:.09}[id];armed(id,T(I,x*0,0,0,0,Math.PI/2));},
    ...((d)=>[[d.c,.03,d.z],[d.c,.02,0]])({c:{pistol:.06,magnum:.1,smg:.07,shotgun:.17,rifle:.14,lmg:.15,sniper:.22,silver:.09}[id],z:{pistol:.55,magnum:.7,smg:1,shotgun:1.6,rifle:1.55,lmg:1.55,sniper:1.9,silver:1.15}[id]}))
  :thumb('i'+id,()=>prop(id,T(I,0,0,0,0,.45)),[0,.18,.55],[0,0,0]);
function heroPic(kind,v){
  const c={...hero,acc:{}};if(kind==='acc')c.acc={[v]:1};else c[kind]=v;
  const view={beard:[[.22,1.68,.95],[0,1.62,0]],skin:[[.22,1.72,1.05],[0,1.67,0]],hair:[[.5,1.85,1],[0,1.72,0]],style:[[.75,1.8,.95],[0,1.7,0]],shirt:[[.4,1.35,2],[0,1.22,0]],pants:[[.6,.8,2.3],[0,.6,0]],shoes:[[.55,.55,.85],[0,.08,.05]],
    scar:[[.2,1.72,.85],[0,1.69,0]],hat:[[.3,1.85,1.5],[0,1.82,0]],glasses:[[.25,1.72,.85],[0,1.69,0]],burger:[[.55,1.75,1.2],[.14,1.57,0]]}[kind==='acc'?v:kind];
  return thumb([kind,v,hero.skin,hero.hair,hero.beard,hero.style].join(),()=>human(I,lookOf(c),{t:0}),...view);
}

/* ---------- menus ---------- */
function show(html,side){if(!side)$('turn').classList.add('hide');const m=$('menu');m.classList.toggle('hide',!html);m.classList.toggle('side',!!side);m.innerHTML=html?`<div class="panel">${html}</div>`:'';}
function on(id,fn){$(id).onclick=()=>{audio();fn();};}
function brief(title,text,next){mode='menu';if(G)ui(false);if(document.pointerLockElement)document.exitPointerLock();
  show(`<div class="card stone"><h1>${title}</h1><p>${text}</p><button class="go stone" id="ok">Continue</button></div>`);on('ok',next);}
function title(){mode='menu';G=null;ui(false);
  show(`<h1>FULL MOON PROTOCOL</h1><p>A mad scientist. Monsters. You, George and Lena.</p><button class="go stone" id="s">Start</button><p><small>Touch: left thumb moves, right thumb looks. Keys: WASD move · Shift run · click fire · right-click or Z scope · R reload · Q swap · I bag · B burger · Sound on!</small></p>`);on('s',creator);}
let previewScroll=0;
function creator(){
  mode='creator';G=null;ui(false);$('turn').classList.remove('hide');
  const group=(label,key,list)=>`<h3>${label}</h3><div class="row">${list.map(v=>`<button class="stone ${hero[key]===v?'sel':''}" data-k="${key}" data-v="${v}">${heroPic(key,v)}<small>${v}</small></button>`).join('')}</div>`;
  show(`<h1>Choose your appearance</h1><h3>Your name</h3><input id="nm" maxlength="16" placeholder="Type your name">
  ${group('Hairstyle','style',LOOK.style)}${group('Hair colour','hair',Object.keys(LOOK.hair))}${group('Skin','skin',Object.keys(LOOK.skin))}${group('Beards','beard',LOOK.beard)}${group('Shirts','shirt',Object.keys(LOOK.shirt))}${group('Pants','pants',Object.keys(LOOK.pants))}${group('Shoes','shoes',Object.keys(LOOK.shoes))}
  <h3>Accessories (pick any)</h3><div class="row">${Object.entries(ACC).map(([k,[n,d]])=>`<button class="stone ${hero.acc[k]?'sel':''}" data-acc="${k}">${heroPic('acc',k)}<b>${n}</b><small>${d}</small></button>`).join('')}</div>
  <button class="go stone" id="play">PLAY</button>`,true);
  $('nm').value=hero.name;$('nm').oninput=e=>hero.name=e.target.value;
  document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;hero[k]=b.dataset.v;focusHead=['beard','skin','hair','style'].includes(k)?1:0;document.querySelectorAll(`[data-k="${k}"]`).forEach(x=>x.classList.toggle('sel',x===b));
    if(['skin','hair','beard','style'].includes(k)){const y=document.querySelector('.panel').scrollTop;creator();document.querySelector('.panel').scrollTop=y;}});
  document.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>{const k=b.dataset.acc;hero.acc[k]=!hero.acc[k];focusHead=1;b.classList.toggle('sel',hero.acc[k]);});
  on('play',()=>{hero.name=hero.name.trim()||'Hunter';try{localStorage.setItem('fmp-hero',JSON.stringify(hero));}catch(e){}newGame();intro();});
}
let spinA=0,spinDrag=null,focusHead=0,headK=0;
function drawCreator(dt){
  const W=basement(),lights=[...W.lights,[[1.2,2.2,3.4],[3,2.6,2.2]],[[-1.5,1.8,2.6],[.8,1.2,2.4]]];scenery(W);door(0);
  const wide=innerWidth/innerHeight;headK+=(focusHead-headK)*Math.min(1,dt*5);
  human(T(I,0,0,1.4,0,spinA),lookOf(hero),{t:clock});
  // shift the view so the hero stands in the open left part of the screen
  const d=3.2-1.7*headK,off=Math.tan(.34)*d*wide*.56,y=1.35+.3*headK;
  render([off,y,1.4+d],[off,1.05+.55*headK,1.4],W.env,lights,0,.68);
}
function bag(){
  if(mode!=='play')return;mode='menu';ui(false);if(document.pointerLockElement)document.exitPointerLock();
  show(`<div class="card stone"><h1>Bag ${G.inv.length} / ${G.slots}</h1><div class="row">${G.inv.map((s,i)=>`<button class="stone ${i===G.held?'sel':''}" data-i="${i}">${itemPic(s.id)}<b>${nameOf(s.id)}</b><small>${GUNS[s.id]?`${s.mag} loaded, ${s.res} spare`:ITEMS[s.id].food?'Food':'Medical'}</small></button>`).join('')||'<p>Empty</p>'}</div>
  <button class="go stone" id="ok">Back</button>${G.inv.length?'<button class="go stone" id="drop">Drop held item</button>':''}<button class="go stone" id="quit">Quit</button></div>`);
  const back=()=>{show(null);mode='play';ui(true);};
  document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{back();equip(+b.dataset.i);});
  on('ok',back);on('quit',title);
  if($('drop'))on('drop',()=>{const s=G.inv.splice(G.held,1)[0];G.held=0;const near=G.pick.find(o=>o.gone&&o.id===s.id);if(near){near.gone=false;near.wait=4;}back();});
}
function died(){brief('You were taken down',`${esc(hero.name)}, get back up. George is not finishing this alone.`,()=>{const s=JSON.parse(G.save);G.inv=s.inv;G.held=s.held;G.burger=s.burger;G.hp=G.maxHp;G.hunger=100;G.stam=100;G.inv_t=0;G.boost=0;enter(G.stage);});
  $('ok').textContent='Respawn';}
function won(){brief('The werewolf is down',`You are bleeding, ${esc(hero.name)}, but the beast is finished.<br><br>Mission 2: walk home through the neighbourhood with George. People will want to check on you.`,()=>{G.hp=Math.max(G.hp,G.maxHp*.7);G.hunger=Math.max(G.hunger,70);G.stam=100;G.won=0;enter('street');});}

/* ---------- input ---------- */
let moveId=null,lookId=null,ox=0,oy=0,lx=0,ly=0;
function turn(dx,dy){if(!G||mode!=='play')return;const s=held(),z=G.zoom&&s&&ZOOM[s.id]||1;G.p.a+=dx/z;G.pitch=clamp(G.pitch-dy/z,-.8,.6);}
addEventListener('keydown',e=>{if(mode==='cine'&&e.code==='Escape')return cine.end();if(mode!=='play')return;keys[e.code]=true;
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
  if(e.repeat)return;if(e.code==='Space')firing=true;if(e.code==='KeyR')reload();if(e.code==='KeyQ')equip(G.held+1);if(e.code==='KeyI'||e.code==='Escape')bag();if(e.code==='KeyB')megaBurger();if(e.code==='KeyZ')toggleScope();if(e.code==='KeyE')talk();
  if(/^Digit[1-9]$/.test(e.code)&&+e.code[5]<=G.inv.length)equip(+e.code[5]-1);});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space')firing=false;});
addEventListener('blur',()=>{if(mode==='play')bag();});
cv.addEventListener('pointerdown',e=>{
  if(mode==='creator'){spinDrag=e.clientX;return;}
  if(mode!=='play')return;
  if(e.pointerType==='mouse'){if(e.button===2)return toggleScope();firing=true;try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(x){}}
  else if(e.clientX<innerWidth/2){moveId=e.pointerId;ox=e.clientX;oy=e.clientY;}else{lookId=e.pointerId;lx=e.clientX;ly=e.clientY;}});
addEventListener('pointermove',e=>{
  if(mode==='creator'&&spinDrag!==null){spinA+=(e.clientX-spinDrag)*.012;spinDrag=e.clientX;return;}
  if(e.pointerType==='mouse'){if(document.pointerLockElement||e.buttons)turn(e.movementX*.0026,e.movementY*.0022);}
  else if(e.pointerId===moveId){stick.x=clamp((e.clientX-ox)/55,-1,1);stick.y=clamp((e.clientY-oy)/55,-1,1);}
  else if(e.pointerId===lookId){turn((e.clientX-lx)*.007,(e.clientY-ly)*.005);lx=e.clientX;ly=e.clientY;}});
function release(e){spinDrag=null;if(e.pointerType==='mouse')firing=false;if(e.pointerId===moveId){moveId=null;stick.x=stick.y=0;}if(e.pointerId===lookId)lookId=null;}
addEventListener('pointerup',release);addEventListener('pointercancel',release);
document.querySelectorAll('#pad button').forEach(b=>{const a=b.dataset.a;
  b.addEventListener('pointerdown',e=>{e.preventDefault();if(mode!=='play')return;if(a==='fire')firing=true;else if(a==='run'){runHeld=!runHeld;b.classList.toggle('sel',runHeld);}else if(a==='reload')reload();else if(a==='swap')equip(G.held+1);else if(a==='burger')megaBurger();else if(a==='scope')toggleScope();});
  if(a==='bag')b.onclick=bag;
  if(a==='fire')for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>firing=false);});
$('talk').onclick=talk;
document.querySelectorAll('#turn button').forEach(b=>b.onclick=()=>{spinA+=+b.dataset.r;});
$('skip').onclick=()=>cine&&cine.end();
addEventListener('contextmenu',e=>e.preventDefault());

let last=performance.now(),paused=false;
function frame(dt){
  if(paused)return;clock+=dt;
  $('gear').classList.toggle('hide',mode==='cine');
  if(mode==='cine')cine.draw(dt);
  else if(G&&G.world){if(mode==='play')update(dt);if(G&&G.world){bars();drawGame();}}
  else drawCreator(dt);
}
function loop(t){const dt=clamp((t-last)/1000,0,.05);last=t;requestAnimationFrame(loop);frame(dt);}
title();requestAnimationFrame(loop);
