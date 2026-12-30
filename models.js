'use strict';
/* ---------- character options ---------- */
const LOOK={
  skin:{Fair:'#f0c4a4',Tan:'#c9946c',Brown:'#8d5a3c',Deep:'#5c3826'},
  hair:{Black:'#1d1815',Brown:'#4a2f1d',Blonde:'#c9a35a',Red:'#8e3a1c',Grey:'#9a9a96'},
  beard:['None','Stubble','Goatee','Full','Lumberjack','Wizard','Moustache','Handlebar','Chin strap','Mutton chops','Soul patch','Viking braid'],
  shirt:{'Red flannel':['plaid','#b0352c'],'Blue flannel':['plaid','#35629c'],'White tee':['cloth','#d9d6cc'],'Black tee':['cloth','#26262a'],'Army camo':['camo','#e8e8e8'],'Leather jacket':['leather','#4a2e1e'],'Green hoodie':['cloth','#3f6a45']},
  pants:{'Blue jeans':['denim','#40597e'],'Black jeans':['denim','#2a2a30'],'Khakis':['cloth','#a08e66'],'Camo cargos':['camo','#d8d8d8'],'Grey joggers':['cloth','#6a6a70']},
  shoes:{'Brown boots':['leather','#5a3820'],'Black boots':['leather','#1c1a18'],'White sneakers':['cloth','#e4e2dc'],'Red sneakers':['cloth','#b32a24']}
};
const ACC={scar:['Battle scar','+40 max health, +25% damage'],hat:['Top hat','Inventory 5 → 15 items'],glasses:['Sunglasses','Faster, stamina drains half as fast'],burger:['Shoulder burger','Invincible for 60s, once per game']};
const skinM=c=>M_('skin',c,{ts:3,bump:.006,spec:.08});
const gloss=(c,o={})=>M_('flat',c,{spec:.6,bump:0,...o});
const glow=c=>M_('flat',c,{emit:3});
const steel=c=>M_('metal',c,{ts:3,spec:1.2,bump:.008});
/* a tapered limb from a to b */
function seg(base,a,b,r,mat,geo=GEO.taper,out=draw){const d=sub(b,a),l=Math.hypot(...d),y=norm(d),x=norm(cross(y,Math.abs(y[2])>.9?[1,0,0]:[0,0,1])),z=cross(x,y);
  out(geo,mul(base,new Float32Array([x[0]*r,x[1]*r,x[2]*r,0,y[0]*l,y[1]*l,y[2]*l,0,z[0]*r,z[1]*r,z[2]*r,0,a[0],a[1],a[2],1])),mat);}
const orb=(base,x,y,z,rx,ry,rz,mat,out=draw)=>out(GEO.ball,T(base,x,y,z,0,0,0,rx,ry,rz),mat);
const block=(base,x,y,z,sx,sy,sz,mat,rx=0,ry=0,rz=0,out=draw)=>out(GEO.box,T(base,x,y,z,rx,ry,rz,sx,sy,sz),mat);

const LIMB={thigh:mesh(lathe([[0,0],[.85,0],[1,.18],[1,.38],[.82,.7],[.66,1],[0,1]],14)),calf:mesh(lathe([[0,0],[.75,0],[1,.22],[.92,.4],[.62,.75],[.55,1],[0,1]],14)),
  upper:mesh(lathe([[0,0],[.85,0],[1,.25],[.95,.55],[.68,.85],[.66,1],[0,1]],14)),fore:mesh(lathe([[0,0],[.78,0],[1,.22],[.85,.45],[.55,.85],[.55,1],[0,1]],14))};
const SHAG=(()=>{const out=[];for(let i=0;i<70;i++){const k=(i+.5)/70,a=i*2.39996,c=Math.cos(a),z=Math.sin(a),base=[c*.8,k,z*.8],tip=[c*1.7,k-.2,z*1.7],y=sub(tip,base),l=Math.hypot(...y),n=norm(y),x=norm(cross(n,[0,1,0])),w=cross(x,n),r=.22;
  const M=[x[0]*r,x[1]*r*.3,x[2]*r,0,y[0],y[1],y[2],0,w[0]*r,w[1]*r*.3,w[2]*r,0,base[0],base[1],base[2],1],d=GEO.cone.data;
  for(let j=0;j<d.length;j+=6){const p=d[j],q=d[j+1],s=d[j+2];out.push(M[0]*p+M[4]*q+M[8]*s+M[12],M[1]*p+M[5]*q+M[9]*s+M[13],M[2]*p+M[6]*q+M[10]*s+M[14],...norm([x[0]*d[j+3]+n[0]*d[j+4]+w[0]*d[j+5],x[1]*d[j+3]+n[1]*d[j+4]+w[1]*d[j+5],x[2]*d[j+3]+n[2]*d[j+4]+w[2]*d[j+5]]));}}return mesh(out);})();
const rndS=i=>{const v=Math.sin(i*91.7)*43758.5;return v-Math.floor(v);};
const HAIR=(()=>{const b=baker();for(let i=0;i<60;i++){const a=rndS(i)*6.283,e=rndS(i+77),x=Math.cos(a)*(.1*(1-e*.6)),z=Math.sin(a)*(.105*(1-e*.6))-.02,y=.055+e*.085;if(z>.05&&y<.09)continue;seg(I,[x,y,z],[x*1.16,y-.035,z*1.14-.012],.017,0,GEO.cone,(g,M)=>b.add(g,M,0));}return b.done()[0].mesh;})();
const TORSO=mesh(lathe([[0,0],[.15,0],[.155,.1],[.145,.2],[.19,.38],[.215,.48],[.19,.55],[.08,.6],[0,.6]],20));
const COAT=mesh(lathe([[.235,-.4],[.18,0],[.165,.1],[.16,.2],[.205,.38],[.228,.48],[.2,.56],[.08,.62]],20));

function burger(base,out=draw){
  const bun=M_('bun','#cf8a3c',{ts:5,bump:.02});
  out(GEO.ball,T(base,0,.045,0,0,0,0,.09,.055,.09),bun);
  out(GEO.cyl,T(base,0,.018,0,0,0,0,.094,.012,.094),gloss('#e8b020'));
  out(GEO.cyl,T(base,0,-.012,0,0,0,0,.092,.03,.092),M_('leather','#4a2614',{ts:8}));
  out(GEO.cyl,T(base,0,-.025,0,0,0,0,.102,.012,.102),M_('cloth','#4c9a2a',{ts:9,bump:.05}));
  out(GEO.cyl,T(base,0,-.062,0,0,0,0,.09,.035,.09),bun);
}

function beard(H,style,m,out){
  const o=(x,y,z,a,b,c)=>orb(H,x,y,z,a,b,c,m,out),s=(a,b,r,g)=>seg(H,a,b,r,m,g,out);
  const stache=()=>{s([0,-.035,.118],[.05,-.048,.1],.012);s([0,-.035,.118],[-.05,-.048,.1],.012);};
  const chin=(k)=>o(0,-.095,.065,.05*k,.035*k,.04*k);
  const jaw=(r)=>{for(let i=-6;i<=6;i++){const a=i/6*1.45;o(Math.sin(a)*.092,-.085+Math.pow(Math.abs(i)/6,2)*.06,Math.cos(a)*.072+.008,r,r*1.15,r);}};
  if(style==='Stubble'){for(let i=0;i<150;i++){const a=rndS(i)*2.8-1.4,h=rndS(i+200);o(Math.sin(a)*.098,-.1+h*.055+Math.abs(a)*.02,Math.cos(a)*.088+.012,.0045,.0045,.0045);}stache();}
  if(style==='Goatee'){chin(1);stache();s([.045,-.045,.103],[.03,-.095,.09],.011);s([-.045,-.045,.103],[-.03,-.095,.09],.011);}
  if(style==='Full'){jaw(.032);chin(1.15);stache();}
  if(style==='Lumberjack'){jaw(.042);chin(1.6);stache();o(0,-.135,.06,.07,.06,.045);}
  if(style==='Wizard'){jaw(.036);stache();s([0,-.08,.07],[0,-.36,.1],.085,GEO.cone);s([.04,-.08,.065],[.045,-.25,.09],.05,GEO.cone);s([-.04,-.08,.065],[-.045,-.25,.09],.05,GEO.cone);}
  if(style==='Moustache'){o(.028,-.042,.11,.036,.017,.018);o(-.028,-.042,.11,.036,.017,.018);}
  if(style==='Handlebar'){for(const d of[1,-1]){s([0,-.038,.118],[d*.06,-.055,.102],.014);s([d*.06,-.055,.102],[d*.098,-.022,.082],.008,GEO.cone);}}
  if(style==='Chin strap'){jaw(.015);}
  if(style==='Mutton chops'){for(const d of[1,-1]){o(d*.095,-.02,.035,.022,.055,.03);o(d*.085,-.065,.055,.028,.034,.034);o(d*.062,-.07,.085,.025,.024,.022);}stache();}
  if(style==='Soul patch'){o(0,-.085,.094,.016,.022,.012);}
  if(style==='Viking braid'){jaw(.038);stache();for(let i=0;i<5;i++)o(Math.sin(i*2.1)*.012,-.13-i*.038,.085,.035-i*.004,.028,.03-i*.003);out(GEO.cyl,T(H,0,-.315,.085,0,0,0,.022,.02,.022),gloss('#c9a03c'));}
}

/* o: look, pose {walk, amp, armR, armL, lean, t, fall}. Model faces +z; its right side is -x. */
function human(base,o,pose={},out=draw){
  const sk=skinM(o.skin||'#c9946c'),sh=o.shirtM,pn=o.pantsM,so=o.shoesM,hr=M_('fur',o.hairC||'#2a1c12',{ts:6,bump:.05,spec:.2});
  const t=pose.t||0,w=pose.walk||0,a=pose.amp||0,br=Math.sin(t*1.8)*.006,bob=Math.abs(Math.sin(w))*.035*a;
  let B=base;if(pose.fall)B=T(B,0,.12*pose.fall,0,-1.5*pose.fall);
  const P=T(B,0,bob,0,(pose.lean||0));
  for(const d of[-1,1]){const s=Math.sin(w)*d*a,hip=[d*.09,.9,0],knee=[d*.1,.5+Math.max(0,s)*.06,s*.24+.02],foot=[d*.11,.09+Math.max(0,Math.cos(w)*d)*.12*a,s*.42];
    seg(P,hip,knee,.098,pn,LIMB.thigh,out);orb(P,...knee,.063,.066,.064,pn,out);seg(P,knee,foot,.072,pn,LIMB.calf,out);
    out(GEO.soft,T(P,foot[0],foot[1]-.02,foot[2]+.045,0,d*.08,0,.066,.062,.135),so);
    out(GEO.box,T(P,foot[0],foot[1]-.077,foot[2]+.045,0,d*.08,0,.07,.014,.14),gloss('#17140f',{spec:.1}));}
  orb(P,0,.92,0,.158,.1,.115,pn,out);
  out(GEO.cyl,T(P,0,.95,0,0,0,0,.153,.045,.112),M_('leather','#2a1a10',{ts:6}));
  block(P,0,.972,.112,.024,.018,.006,steel('#c8b060'),0,0,0,out);
  out(o.coat?COAT:TORSO,T(P,0,.94,0,0,0,0,o.female?.9:1,1+br,.66),sh);if(o.female)for(const d of[-1,1])orb(P,d*.07,1.31,.085,.075,.065,.06,sh,out);else for(const d of[-1,1])orb(P,d*.08,1.34,.08,.1,.08,.055,sh,out);
  for(const d of[-1,1])orb(P,d*.185,1.44,0,.083,.08,.078,sh,out);
  if(o.coat){for(const d of[-1,1])block(P,d*.045,1.38,.128,.028,.12,.01,o.coat,-.15,0,d*.35,out);for(let i=0;i<4;i++)orb(P,.012,1.28-i*.11,.122,.012,.012,.008,gloss('#333'),out);block(P,.11,1.34,.135,.035,.04,.008,o.coat,0,0,0,out);}
  else for(const d of[-1,1])block(P,d*.05,1.53,.085,.05,.014,.032,sh,.5,d*.4,d*-.45,out);
  for(const d of[-1,1]){
    const metal=o.metal&&d<0,up=d<0?pose.armR:pose.armL,s=-Math.sin(w)*d*a;
    const sho=[d*.21,1.44,0];let el=[d*.27,1.15,s*.14-.01],ha=[d*.285,.89,s*.3+.05];
    if(up){el=up[0];ha=up[1];}
    if(metal){const st=steel('#aeb9c2'),dk=steel('#4a5258');
      orb(P,...sho,.1,.095,.095,dk,out);seg(P,sho,el,.072,st,GEO.cyl,out);seg(P,[sho[0]-.05,sho[1],sho[2]+.04],[el[0]-.05,el[1],el[2]+.04],.016,dk,GEO.cyl,out);
      orb(P,...el,.072,.072,.072,dk,out);seg(P,el,ha,.066,st,GEO.taper,out);
      for(let i=1;i<4;i++){const k=i/4;orb(P,el[0]+(ha[0]-el[0])*k-.055,el[1]+(ha[1]-el[1])*k,el[2]+(ha[2]-el[2])*k,.016,.016,.016,glow('#3fe8c8'),out);}
      block(P,...ha,.052,.058,.045,dk,0,0,0,out);const dir=norm(sub(ha,el));
      for(let i=-1.5;i<2;i++){const r=[ha[0]+i*.025,ha[1]+dir[1]*.04,ha[2]+dir[2]*.04];seg(P,r,[r[0]+dir[0]*.11+i*.008,r[1]+dir[1]*.11,r[2]+dir[2]*.11+.02],.013,st,GEO.taper,out);}
    }else{
      seg(P,sho,el,.07,sh,LIMB.upper,out);orb(P,...el,.048,.048,.048,sh,out);seg(P,el,ha,.056,sh,LIMB.fore,out);
      orb(P,ha[0],ha[1]-.035,ha[2],.035,.055,.042,sk,out);
      for(let i=-1;i<2;i++)seg(P,[ha[0],ha[1]-.06,ha[2]+i*.024],[ha[0]-d*.012,ha[1]-.125,ha[2]+i*.028+.012],.012,sk,GEO.taper,out);
      seg(P,[ha[0]-d*.02,ha[1]-.02,ha[2]+.025],[ha[0]-d*.035,ha[1]-.07,ha[2]+.065],.014,sk,GEO.taper,out);
    }
  }
  seg(P,[0,1.5,0],[0,1.62,.008],.062,sk,GEO.cyl,out);
  const H=T(P,0,1.71,.012,pose.headX||0,pose.headY||0,0);
  orb(H,0,.012,-.006,.108,.125,.112,sk,out);orb(H,0,-.04,.022,.088,.082,.088,sk,out);
  seg(H,[0,.035,.098],[0,-.022,.128],.014,sk,GEO.taper,out);orb(H,0,-.022,.118,.022,.016,.02,sk,out);
  for(const d of[-1,1]){orb(H,d*.04,.022,.093,.021,.013,.012,gloss('#e8e4dc'),out);orb(H,d*.04,.022,.104,.009,.009,.004,gloss(o.eyes||'#3a2a18',{spec:1.5}),out);orb(H,d*.04,.022,.1072,.004,.004,.0025,gloss('#050505'),out);
    orb(H,d*.04,.034,.096,.024,.007,.014,sk,out);seg(H,[d*.018,.05,.108],[d*.066,.055,.092],.0075,hr,GEO.taper,out);orb(H,d*.108,0,-.008,.016,.032,.022,sk,out);}
  orb(H,0,-.056,.103,.031,.0075,.012,gloss('#8c4a44',{spec:.25}),out);orb(H,0,-.068,.1,.027,.008,.012,gloss('#9a554c',{spec:.25}),out);
  if(o.bald){orb(H,0,-.005,-.045,.112,.08,.09,hr,out);}
  else{orb(H,0,.063,-.018,.114,.092,.118,hr,out);orb(H,0,.005,-.052,.106,.105,.078,hr,out);
    for(let i=0;i<9;i++)orb(H,(i-4)*.022,.108-Math.abs(i-4)*.008,.058,.022,.022,.03,hr,out);}
  if(o.beard)beard(H,o.beard,hr,out);
  if(o.female){orb(H,0,-.06,-.075,.115,.17,.07,hr,out);for(const d of[-1,1]){seg(H,[d*.095,.05,-.01],[d*.12,-.2,.01],.042,hr,GEO.taper,out);orb(H,d*.04,.04,.1,.025,.004,.01,gloss('#140c08'),out);}seg(H,[0,.02,-.12],[0,-.3,-.14],.07,hr,GEO.taper,out);}
  for(const d of[-1,1]){orb(H,d*.072,-.02,.07,.028,.024,.026,sk,out);orb(H,d*.012,-.028,.122,.008,.006,.007,gloss('#5a3228'),out);}
  orb(H,0,-.092,.07,.035,.026,.032,sk,out);
  if(!o.bald)out(HAIR,H,hr);
  if(o.specs){for(const d of[-1,1])for(const[x,y,w2,h2]of[[0,.02,.028,.0035],[0,-.02,.028,.0035],[.028,0,.0035,.022],[-.028,0,.0035,.022]])block(H,d*.04+x,.022+y,.117,w2,h2,.003,steel('#222'),0,0,0,out);block(H,0,.03,.12,.012,.003,.003,steel('#222'),0,0,0,out);}
  if(o.scar){const red=gloss('#a3403a',{spec:.3});seg(H,[.066,.085,.092],[.052,.042,.108],.006,red,GEO.cyl,out);seg(H,[.052,.0,.11],[.026,-.045,.112],.006,red,GEO.cyl,out);for(let i=0;i<3;i++)block(H,.04-i*.008,-.006-i*.014,.112,.012,.0022,.004,red,0,0,.6,out);}
  if(o.glasses){const l=gloss('#08080a',{spec:2.5});for(const d of[-1,1]){out(GEO.soft,T(H,d*.043,.022,.116,0,d*.18,0,.036,.023,.007),l);block(H,d*.092,.028,.06,.004,.005,.06,steel('#222'),0,d*.25,0,out);}block(H,0,.032,.122,.014,.004,.004,steel('#222'),0,0,0,out);}
  if(o.hat){const felt=M_('cloth','#1a191d',{ts:9,spec:.35});out(GEO.cyl,T(H,0,.098,-.008,-.06,0,0,.18,.014,.185),felt);out(GEO.cyl,T(H,0,.11,-.009,-.06,0,0,.11,.21,.115),felt);out(GEO.cyl,T(H,0,.122,-.009,-.06,0,0,.113,.035,.118),M_('cloth','#7a1f22',{ts:9}));}
  if(o.burger)burger(T(P,.19,1.6+Math.sin(t*3)*.008,0,0,t*.4),out);
}
function lookOf(c){const g=(t,n)=>M_(t[n][0],t[n][1],{ts:t[n][0]==='plaid'?4:5,bump:.012,spec:t[n][0]==='leather'?.5:.08});
  return{skin:LOOK.skin[c.skin],hairC:LOOK.hair[c.hair],beard:c.beard,shirtM:g(LOOK.shirt,c.shirt),pantsM:g(LOOK.pants,c.pants),shoesM:g(LOOK.shoes,c.shoes),scar:c.acc.scar,hat:c.acc.hat,glasses:c.acc.glasses,burger:c.acc.burger};}
const GEORGE={skin:'#c9946c',hairC:'#2a1a0e',beard:'Stubble',shirtM:M_('camo','#cfd8c0',{ts:4}),pantsM:M_('denim','#38425a',{ts:5}),shoesM:M_('leather','#2a1c12',{ts:5})};
const DOC={skin:'#d9ac90',hairC:'#a8a8a4',beard:'Goatee',bald:true,specs:true,metal:true,eyes:'#3a4a52',coat:M_('cloth','#d8dcd8',{ts:6}),shirtM:M_('cloth','#d8dcd8',{ts:6,bump:.01}),pantsM:M_('cloth','#24262c',{ts:6}),shoesM:M_('leather','#141210',{ts:5,spec:.8})};

/* ---------- werewolf and wolf ---------- */
const FUR=M_('fur','#6a5546',{ts:2.2,bump:.09,spec:.14}),FUR2=M_('fur','#37291f',{ts:2.5,bump:.09,spec:.1}),BELLY=M_('fur','#8c7560',{ts:2.5,bump:.08});
const CLAW=gloss('#d8cfb4',{spec:.9}),FLESH=gloss('#4a0d0c',{spec:.8}),NOSE=gloss('#0e0b0a',{spec:1});
/* shaggy clump: many small spikes baked over an ellipsoid */
function tufts(n,rx,ry,rz,len,flow){const b=baker();for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996,p=[Math.cos(a)*r*rx,y*ry,Math.sin(a)*r*rz];
  const d=norm([p[0]/rx/rx*.02+flow[0],p[1]/ry/ry*.02+flow[1],p[2]/rz/rz*.02+flow[2]]);seg(I,p,[p[0]+d[0]*len,p[1]+d[1]*len,p[2]+d[2]*len],len*.17,i%3?FUR:FUR2,GEO.cone,(g,M,m)=>b.add(g,M,m));}return b.done();}
const CHEST=tufts(380,.33,.34,.26,.17,[0,-.9,-.3]),HIPS=tufts(150,.22,.2,.18,.12,[0,-1,-.2]),MANE=tufts(220,.2,.2,.2,.2,[0,-.5,-1]);
const SHORTS=M_('cloth','#15161a',{ts:9,spec:.08,bump:.008}),STRIPE=M_('cloth','#e8e8e8',{ts:9}),WAIST=M_('cloth','#55565c',{ts:14,bump:.03}),out2=(g,M,m)=>draw(g,M,m);
const clump=(set,M)=>set.forEach(c=>draw(c.mesh,M,c.mat));
/* p: {walk, amp, attack(0..1 windup/strike), howl, t, fall, jaw} */
function werewolf(base,p={},scale=1){
  const w=p.walk||0,a=p.amp||0,t=p.t||0,atk=p.attack||0,how=p.howl||0,br=Math.sin(t*3)*.015;
  let B=T(base,0,0,0,0,0,0,scale);if(p.fall)B=T(B,0,.25*p.fall,0,0,0,1.45*p.fall);
  B=T(B,0,Math.abs(Math.sin(w))*.1*a,0);
  const g=p.gallop||0,bound=Math.sin(w);if(g)B=T(B,0,Math.max(0,Math.cos(w))*.22-.16,0);
  for(const d of[-1,1]){const s=g?-bound+d*.12:Math.sin(w)*d*a,l=g?Math.max(0,-Math.cos(w)):Math.max(0,Math.cos(w)*d)*a,hip=[d*.18,1.02,-.06-g*.25],kn=[d*.26,.68+l*.1,.2+s*(g?.55:.3)-g*.25],hk=[d*.24,.3+l*.2,-.16+s*(g?.8:.45)-g*.3],ft=[d*.25,.07+l*.24,.08+s*(g?1:.55)-g*.3];
    seg(B,hip,kn,.165,FUR);const q=[0,1,2].map(i=>hip[i]+(kn[i]-hip[i])*.78);
    seg(B,[hip[0],hip[1]+.04,hip[2]],q,.205,SHORTS,GEO.taper);for(const k of[-.028,.028])seg(B,[hip[0]+d*.205,hip[1],hip[2]+k],[q[0]+d*.15,q[1],q[2]+k],.012,STRIPE,GEO.cyl);
    if(d>0){const e=[hip[0]+(q[0]-hip[0])*.62,hip[1]+(q[1]-hip[1])*.62,hip[2]+(q[2]-hip[2])*.62+.172];orb(B,...e,.045,.045,.012,STRIPE);orb(B,e[0]+.022,e[1]+.012,e[2]+.006,.036,.036,.01,SHORTS);}orb(B,...kn,.11,.11,.11,FUR);seg(B,kn,hk,.13,FUR,LIMB.calf);seg(B,kn,hk,.1,FUR2,SHAG);orb(B,...hk,.072,.072,.072,FUR2);seg(B,hk,ft,.075,FUR2);
    orb(B,ft[0],ft[1],ft[2]+.07,.095,.062,.15,FUR2);for(let i=-1;i<2;i++)seg(B,[ft[0]+i*.05,ft[1],ft[2]+.18],[ft[0]+i*.065,.0+l*.2,ft[2]+.3],.02,CLAW,GEO.cone);}
  orb(B,0,1.03,-.05,.3,.21,.24,SHORTS);out2(GEO.cyl,T(B,0,1.17,-.05,0,0,0,.265,.055,.215),WAIST);for(const d of[-1,1])seg(B,[d*.03,1.19,.17],[d*.07,1.02,.21],.01,STRIPE,GEO.cyl);
  const lean=g?1.28+bound*.16:.42-how*.55+a*.22+atk*.12,S=T(B,0,1.02,-.04-g*.25,lean);
  /* world offset (down, forward) expressed in the leaning torso's frame */
  const rel=(o,x,dy,dz)=>[x,o[1]+dy*Math.cos(lean)+dz*Math.sin(lean),o[2]-dy*Math.sin(lean)+dz*Math.cos(lean)];
  seg(S,[0,0,0],[0,.42,.04],.17,FUR,GEO.cyl);orb(S,0,.55,.05,.34+br,.35,.27+br,FUR);clump(CHEST,T(S,0,.55,.05));
  for(const d of[-1,1]){orb(S,d*.14,.62,.24,.15,.13,.1,BELLY);orb(S,d*.34,.7,.03,.17,.16,.16,FUR);}
  for(let i=0;i<3;i++)for(const d of[-1,1])orb(S,d*.065,.36-i*.11,.17-i*.012,.07,.058,.055,BELLY);
  for(const d of[-1,1]){const s=-Math.sin(w)*d*a,sho=[d*.4,.7,.03];let el=[d*.6,.32,-.04+s*.35],ha=[d*.63,-.07,.16+s*.6];
    if(atk&&d<0){const up=Math.min(1,atk/.65),hit=Math.max(0,(atk-.65)/.35);el=[d*(.66-hit*.2),.32+up*.62-hit*.45,.02+hit*.45];ha=[d*(.66-hit*.55),-.07+up*1.3-hit*1.05,.16+hit*.85];}
    if(g){const reach=bound+d*.12,lift=Math.max(0,Math.cos(w))*.35;el=rel(sho,d*.48,-.42+lift*.4,.05+reach*.35);ha=rel(sho,d*.46,-.92+lift,.2+reach*.75);}
    if(how){el=[d*.72,.42,.08];ha=[d*.95,.16,.3];}
    seg(S,sho,el,.165,FUR,LIMB.upper);seg(S,sho,el,.15,FUR2,SHAG);orb(S,...sho,.17,.15,.16,FUR);orb(S,...el,.085,.085,.085,FUR2);seg(S,el,ha,.14,FUR2,LIMB.fore);seg(S,el,ha,.11,FUR,SHAG);orb(S,...ha,.095,.085,.095,FUR2);
    for(let i=0;i<4;i++){const x=ha[0]+(i-1.5)*.048,m=[x+(i-1.5)*.015,ha[1]-.13,ha[2]+.07];seg(S,[x,ha[1]-.03,ha[2]+.02],m,.027,FUR2);seg(S,m,[m[0],m[1]-.1,m[2]+.07],.018,CLAW,GEO.cone);}}
  seg(S,[0,.72,.08],[0,.95,.26],.17,FUR);clump(MANE,T(S,0,.82,.12,.4));
  for(let i=0;i<9;i++)seg(S,[0,.12+i*.095,-.24-Math.sin(i*.4)*.08],[0,.14+i*.095-.1,-.46-Math.sin(i*.4)*.1],.045,FUR2,GEO.cone);
  for(const d of[-1,1])orb(S,d*.19,.82,-.05,.2,.19,.19,FUR2);
  const H=T(S,0,1.02,.33,g?-1.05:-.38-how*.6+atk*.1);
  orb(H,0,0,0,.16,.145,.17,FUR);orb(H,0,.06,.09,.14,.055,.09,FUR2);
  const J=(p.jaw!==undefined?p.jaw:.28+Math.sin(t*4)*.06)+atk*.3+how*.25;
  seg(H,[0,-.005,.08],[0,-.025,.42],.11,FUR);for(let i=0;i<3;i++)orb(H,0,.055-i*.014,.2+i*.065,.062-i*.008,.018,.02,FUR2);for(const d of[-1,1]){orb(H,d*.11,-.04,.05,.08,.09,.1,FUR);seg(H,[d*.055,-.1,.3],[d*.06,-.23-Math.sin(t*5+d)*.02,.31],.004,M_('flat','#cfe0e8',{a:.5,spec:3}),GEO.cyl);}orb(H,0,-.022,.38,.072,.058,.055,FUR2);orb(H,0,.002,.425,.042,.033,.03,NOSE);
  const Jw=T(H,0,-.08,.04,J);seg(Jw,[0,-.015,.02],[0,-.015,.3],.075,FUR2);orb(Jw,0,.022,.17,.05,.014,.13,FLESH);
  orb(H,0,-.07,.2,.058,.018,.14,FLESH);
  for(const d of[-1,1]){for(let i=0;i<5;i++){const z=.17+i*.045,x=d*(.062-i*.006),big=i===3?1.9:1;seg(H,[x,-.066,z],[x,-.066-.035*big,z+.005],.011,CLAW,GEO.cone);seg(Jw,[x*.85,.018,z-.06],[x*.85,.018+.03*big,z-.055],.01,CLAW,GEO.cone);}
    orb(H,d*.075,.035,.14,.027,.018,.018,glow('#ffb81c'));orb(H,d*.075,.035,.158,.006,.015,.003,NOSE);
    seg(H,[d*.03,.07,.15],[d*.13,.095,.11],.022,FUR2);
    seg(H,[d*.1,.08,-.03],[d*.19,.3,-.09],.062,FUR2,GEO.cone);seg(H,[d*.108,.09,-.01],[d*.175,.25,-.06],.03,BELLY,GEO.cone);
    for(let i=0;i<4;i++)seg(H,[d*.13,-.02-i*.02,.02-i*.01],[d*(.24-i*.015),-.09-i*.04,-.08],.035,i%2?FUR:FUR2,GEO.cone);}
  const sway=Math.sin(t*2.4)*.15+Math.sin(w)*a*.3;
  seg(B,[0,1.05,-.18],[sway*.5,.8,-.55],.1,FUR);seg(B,[sway*.5,.8,-.55],[sway,.72,-.95],.13,FUR2,GEO.cone);
}
function wolf(base,t=0,shake=0){
  const B=T(base,Math.sin(t*43)*shake*.04,0,Math.cos(t*37)*shake*.04);
  orb(B,0,.55,.16,.22,.24,.3,FUR);orb(B,0,.53,-.24,.17,.18,.3,FUR);clump(HIPS,T(B,0,.55,.14,1.4));
  for(const d of[-1,1])for(const[z,f]of[[.3,.02],[-.42,-.1]]){seg(B,[d*.13,.5,z],[d*.14,.27,z+f],.075,FUR);seg(B,[d*.14,.27,z+f],[d*.14,.04,z+.04],.043,FUR2);orb(B,d*.14,.035,z+.08,.055,.035,.075,FUR2);}
  seg(B,[0,.6,.36],[0,.82,.54],.13,FUR);clump(MANE,T(B,0,.68,.42,-.6,0,0,.7));
  const H=T(B,0,.86,.6,shake*Math.sin(t*19)*.4);orb(H,0,0,0,.11,.105,.12,FUR);seg(H,[0,-.02,.06],[0,-.05,.27],.065,BELLY);orb(H,0,-.045,.27,.028,.025,.025,NOSE);
  for(const d of[-1,1]){orb(H,d*.052,.03,.095,.017,.012,.012,shake?glow('#7dff50'):glow('#c8901c'));seg(H,[d*.06,.07,-.01],[d*.1,.19,-.04],.042,FUR2,GEO.cone);}
  seg(B,[0,.55,-.45],[Math.sin(t*3)*.1,.3,-.85],.09,FUR2,GEO.cone);
}

/* ---------- guns: barrel points to +z, grip at origin ---------- */
const GM=()=>steel('#3b4046'),GB=()=>M_('flat','#1c1e22',{spec:.8,bump:0}),GW=()=>M_('plank','#8a4f2c',{ts:5,spec:.45,bump:.006}),GS=()=>steel('#c9ced4');
function gun(id,B,out=draw){
  const c=(x,y,z,r,l,m)=>out(GEO.cyl,T(B,x,y,z,Math.PI/2,0,0,r,l,r),m),b=(x,y,z,sx,sy,sz,m,rx=0)=>block(B,x,y,z,sx,sy,sz,m,rx,0,0,out);
  const grip=m=>b(0,-.045,-.01,.017,.052,.026,m,.28);
  const guard=()=>{b(0,-.028,.04,.004,.004,.03,GB());b(0,-.015,.068,.004,.017,.004,GB());b(0,-.012,.034,.003,.012,.004,GS(),-.3);};
  const sights=(z0,z1,y)=>{b(0,y,z0,.012,.008,.008,GB());b(0,y+.004,z1,.003,.012,.004,GB());};
  if(id==='pistol'){b(0,.028,.065,.019,.022,.115,GM());b(0,.0,.055,.017,.012,.095,GB());for(let i=0;i<6;i++)b(0,.03,-.035+i*.009,.0205,.018,.0022,GB());c(0,.03,.17,.009,.022,GS());sights(-.035,.17,.055);grip(GB());guard();return .2;}
  if(id==='magnum'){b(0,.02,.03,.018,.028,.055,GS());c(0,.015,.015,.033,.07,GS());for(let i=0;i<6;i++){const a=i*1.047;c(Math.cos(a)*.022,.015+Math.sin(a)*.022,.0151,.008,.071,GB());}c(0,.036,.085,.013,.17,GS());b(0,.052,.17,.006,.005,.085,GS());b(0,.01,.16,.006,.01,.07,GS());sights(-.03,.25,.062);b(0,.05,-.038,.006,.018,.01,GS(),-.5);grip(GW());guard();return .27;}
  if(id==='smg'){b(0,.025,.07,.026,.034,.13,GB());c(0,.03,.19,.019,.09,GM());c(0,.03,.27,.009,.05,GS());b(0,-.07,.1,.013,.075,.022,GM(),-.1);grip(GB());guard();b(0,.02,-.11,.006,.006,.08,GM());b(0,-.02,-.19,.012,.05,.008,GB());sights(-.03,.18,.066);return .33;}
  if(id==='shotgun'){b(0,.02,.04,.026,.034,.1,GM());c(0,.036,.13,.015,.48,GM());c(0,.004,.13,.012,.38,GM());c(0,.004,.27,.026,.15,GW());for(let i=0;i<7;i++)c(0,.004,.285+i*.018,.0275,.006,GB());b(0,-.015,-.14,.022,.038,.11,GW(),-.14);b(0,-.033,-.255,.024,.052,.012,GB(),-.14);guard();sights(.05,.59,.058);return .63;}
  if(id==='rifle'||id==='lmg'){const L=id==='lmg';b(0,.022,.06,.027,.034,.14,GB());c(0,.03,.2,.022,.17,L?GM():GB());for(let i=0;i<8;i++)b(0,.03,.215+i*.019,.0235,.006,.004,GM());c(0,.03,.36,.009,.17,GM());c(0,.03,.52,.014,.035,GB());
    if(L){c(0,-.06,.05,.062,.07,M_('metal','#4a5238',{ts:6}));for(const d of[-1,1])seg(B,[0,.02,.4],[d*.07,-.11,.46],.007,GM(),GEO.cyl,out);}else{b(0,-.045,.085,.014,.055,.028,GM(),-.18);b(0,-.105,.102,.014,.03,.028,GM(),-.42);}
    b(0,.0,-.15,.02,.032,.085,GB(),-.1);b(0,-.012,-.24,.023,.055,.014,GB());grip(GB());guard();b(0,.07,.05,.008,.012,.09,GM());sights(-.01,.34,.078);return .56;}
  if(id==='sniper'){b(0,.018,.05,.024,.03,.14,GM());c(0,.03,.19,.012,.5,GM());c(0,.03,.69,.018,.06,GB());c(0,.09,-.02,.022,.17,GB());c(0,.09,.14,.032,.055,GB());c(0,.09,-.055,.028,.045,GB());c(0,.09,.19,.027,.004,gloss('#3a8ac8',{spec:3}));b(0,.06,.02,.006,.022,.008,GM());b(0,.06,.11,.006,.022,.008,GM());b(.04,.025,-.02,.022,.005,.005,GS());orb(B,.064,.025,-.02,.011,.011,.011,GS(),out);b(0,-.015,-.16,.021,.044,.12,GW(),-.12);b(0,-.038,-.285,.024,.06,.012,GB());b(0,-.005,.17,.022,.02,.12,GW());grip(GW());guard();return .75;}
  if(id==='silver'){b(0,.0,.09,.022,.022,.21,GW());b(0,.025,.15,.006,.004,.16,GM());for(const d of[-1,1]){seg(B,[0,.012,.28],[d*.14,.012,.25],.017,GM(),GEO.taper,out);seg(B,[d*.14,.012,.25],[d*.24,.012,.17],.012,GS(),GEO.taper,out);seg(B,[d*.24,.012,.17],[0,.032,.03],.0025,gloss('#eee'),GEO.cyl,out);}
    c(0,.04,.04,.006,.28,GS());seg(B,[0,.04,.32],[0,.04,.39],.018,GS(),GEO.cone,out);for(const d of[-1,1])b(d*.012,.04,.06,.01,.002,.03,gloss('#b33'));b(0,-.02,-.14,.022,.042,.05,GW(),-.2);grip(GW());guard();return .4;}
  return .2;
}
/* every gun carries an optic */
const SIGHT={pistol:[.088,.02],magnum:[.098,.04],smg:[.098,.04],shotgun:[.096,.06],rifle:[.112,.04],lmg:[.112,.04],silver:[.098,.02]};
function scope(id,B,out=draw){const d=SIGHT[id];if(!d)return;const[y,z]=d,m=GB(),c=(z0,r,l,mat)=>out(GEO.cyl,T(B,0,y,z0,Math.PI/2,0,0,r,l,r),mat);
  c(z-.055,.016,.115,m);c(z+.05,.023,.035,m);c(z-.075,.02,.03,m);c(z+.0852,.019,.002,gloss('#3a9ad8',{spec:3}));
  orb(B,0,y+.02,z,.008,.01,.008,GS(),out);for(const k of[-.035,.03])block(B,0,y-.022,z+k,.006,.014,.008,m,0,0,0,out);}
function armed(id,B,out=draw){scope(id,B,out);return gun(id,B,out);}

/* food and medical props, roughly palm sized, origin at centre */
function prop(id,B,out=draw){
  const cyl=(y,r,h,m)=>out(GEO.cyl,T(B,0,y,0,0,0,0,r,h,r),m);
  if(id==='burger')burger(B,out);
  else if(id==='bread'){out(GEO.soft,T(B,0,0,0,0,0,0,.13,.06,.07),M_('bun','#c4873c',{ts:6}));for(let i=-1;i<2;i++)block(B,i*.05,.06,0,.008,.005,.05,M_('bun','#e8c488'),0,.5,0,out);}
  else if(id==='apple'){orb(B,0,0,0,.065,.062,.065,gloss('#b81c18',{spec:1}),out);seg(B,[0,.05,0],[.01,.1,0],.006,M_('bark','#6a4a2a'),GEO.cyl,out);orb(B,.03,.085,0,.028,.005,.014,gloss('#3c8a28'),out);}
  else if(id==='beans'){cyl(-.07,.055,.14,steel('#b8bcc0'));cyl(-.05,.0565,.1,M_('cloth','#a8321e',{ts:9}));cyl(-.02,.057,.035,M_('cloth','#e0c068'));}
  else if(id==='jerky'){for(let i=0;i<3;i++)out(GEO.box,T(B,(i-1)*.035,i*.006,0,0,(i-1)*.2,0,.018,.008,.1),M_('leather','#6a2c18',{ts:12,bump:.05}));}
  else if(id==='bandage'){cyl(-.05,.05,.1,M_('cloth','#e8e4d8',{ts:12,bump:.03}));cyl(-.051,.018,.102,gloss('#888'));}
  else if(id==='medkit'){out(GEO.box,T(B,0,0,0,0,0,0,.13,.085,.06),M_('leather','#b82820',{ts:6,spec:.4}));block(B,0,0,.062,.018,.052,.003,gloss('#fff'),0,0,0,out);block(B,0,0,.063,.052,.018,.003,gloss('#fff'),0,0,0,out);block(B,0,.095,0,.045,.012,.012,GB(),0,0,0,out);}
  else if(id==='adren'){cyl(-.08,.018,.14,gloss('#e8c020'));cyl(.06,.008,.03,GS());cyl(.085,.0025,.05,GS());cyl(-.05,.019,.05,gloss('#222'));}
  else if(id==='ammo'){out(GEO.box,T(B,0,0,0,0,0,0,.12,.07,.07),M_('metal','#56602f',{ts:5}));for(let i=0;i<5;i++){out(GEO.cyl,T(B,-.08+i*.04,.06,0,0,0,0,.013,.05,.013),steel('#d0a040'));out(GEO.cone,T(B,-.08+i*.04,.11,0,0,0,0,.013,.03,.013),steel('#b86a40'));}}
}

const PINK=M_('skin','#dd9a94',{ts:4,bump:.02}),PINKD=M_('skin','#b06c6a',{ts:5});
function pig(base,t=0,dead=0){
  let B=base;if(dead)B=T(B,0,.02,0,0,0,1.5);
  const breathe=dead?0:Math.sin(t*4)*.008,H=T(B,0,.42,.4,dead?0:.25+Math.sin(t*3)*.12);
  orb(B,0,.42,0,.25+breathe,.24+breathe,.42,PINK);orb(H,0,0,.06,.16,.15,.17,PINK);
  draw(GEO.cyl,T(H,0,-.03,.2,Math.PI/2,0,0,.07,.07,.07),PINKD);
  for(const d of[-1,1]){orb(H,d*.028,-.03,.272,.013,.018,.006,NOSE);orb(H,d*.075,.045,.19,.018,.014,.012,NOSE);seg(H,[d*.09,.11,.04],[d*.17,.22,.1],.055,PINKD,GEO.cone);
    for(const z of[.24,-.26]){seg(B,[d*.15,.3,z],[d*.16,.05,z+.02],.07,PINK);orb(B,d*.16,.035,z+.03,.05,.035,.055,NOSE);}}
  for(let i=0;i<9;i++)orb(B,Math.sin(i*1.4)*.035,.5+Math.cos(i*1.4)*.035,-.42-i*.012,.014,.014,.014,PINKD);
}
