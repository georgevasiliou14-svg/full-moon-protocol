'use strict';
/* ---------- character options ---------- */
const LOOK={
  skin:{Fair:'#f0c4a4',Tan:'#c9946c',Brown:'#8d5a3c',Deep:'#5c3826'},
  hair:{Black:'#1d1815',Brown:'#4a2f1d',Auburn:'#6e2c18',Blonde:'#c9a35a',Platinum:'#e8dcb0',Red:'#a83a18',Grey:'#9a9a96',White:'#e8e8e4',Blue:'#2a5ac0',Purple:'#7a38b0',Green:'#2f8a48',Pink:'#d8589a'},
  style:['Short','Buzz','Side part','Curly','Spiky','Mohawk','Afro','Long','Ponytail','Bun','Bald'],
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

const rndS=i=>{const v=Math.sin(i*91.7)*43758.5;return v-Math.floor(v);};
/* a smooth surface from a function of (around, along) */
function surf(fn,nu,nv){const P=[],N=[],e=.002;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=Math.min(1-e,Math.max(e,j/nv)),a=fn(u,v+e),b=fn(u,v-e),c=fn(u+e,v),d=fn(u-e,v);
    P.push(fn(u,j/nv));N.push(norm(cross(sub(a,b),sub(c,d))));}
  const out=[],put=k=>out.push(...P[k],...N[k]);
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*(nu+1)+i,up=k+nu+1;put(k);put(up);put(up+1);put(k);put(up+1);put(k+1);}
  return out;}
/* cross sections [along, halfWidth, halfDepth, depthOffset], smoothly joined */
function loft(rings,nu=28,per=5){const n=rings.length-1;
  const at=(v,c)=>{const x=Math.min(n-1e-6,Math.max(0,v*n)),i=x|0,t=x-i,p=k=>(rings[Math.max(0,Math.min(n,k))][c]||0),p0=p(i-1),p1=p(i),p2=p(i+1),p3=p(i+2);
    return .5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t*t*t);};
  return mesh(surf((u,v)=>{const a=u*6.2831853;return[Math.cos(a)*Math.max(.001,at(v,1)),at(v,0),at(v,3)+Math.sin(a)*Math.max(.001,at(v,2))];},nu,n*per));}

const LIMB={thigh:loft([[0,.82,.82],[.16,1,1],[.4,.93,.93],[.66,.72,.72],[.88,.62,.64],[1,.64,.66]],16,3),
  calf:loft([[0,.82,.82],[.14,.86,.9],[.32,1,1.06,-.08],[.55,.78,.8],[.82,.5,.52],[1,.52,.54]],16,3),
  upper:loft([[0,.85,.85],[.18,1,1],[.45,.98,1.02,.04],[.66,.9,.94,.04],[.86,.68,.7],[1,.7,.72]],16,3),
  fore:loft([[0,.78,.78],[.2,1,.94],[.42,.9,.84],[.72,.62,.54],[.92,.48,.4],[1,.5,.4]],16,3)};
const SHAG=(()=>{const out=[];for(let i=0;i<70;i++){const k=(i+.5)/70,a=i*2.39996,c=Math.cos(a),z=Math.sin(a),base=[c*.8,k,z*.8],tip=[c*1.7,k-.2,z*1.7],y=sub(tip,base),l=Math.hypot(...y),n=norm(y),x=norm(cross(n,[0,1,0])),w=cross(x,n),r=.22;
  const M=[x[0]*r,x[1]*r*.3,x[2]*r,0,y[0],y[1],y[2],0,w[0]*r,w[1]*r*.3,w[2]*r,0,base[0],base[1],base[2],1],d=GEO.cone.data;
  for(let j=0;j<d.length;j+=6){const p=d[j],q=d[j+1],s=d[j+2];out.push(M[0]*p+M[4]*q+M[8]*s+M[12],M[1]*p+M[5]*q+M[9]*s+M[13],M[2]*p+M[6]*q+M[10]*s+M[14],...norm([x[0]*d[j+3]+n[0]*d[j+4]+w[0]*d[j+5],x[1]*d[j+3]+n[1]*d[j+4]+w[1]*d[j+5],x[2]*d[j+3]+n[2]*d[j+4]+w[2]*d[j+5]]));}}return mesh(out);})();

const TORSO=loft([[.9,.001,.001],[.93,.13,.085],[1.03,.122,.083],[1.13,.134,.092,.004],[1.25,.162,.108,.01],[1.35,.184,.116,.012],[1.43,.192,.098],[1.49,.14,.078,-.006],[1.53,.06,.055,-.006],[1.55,.001,.001]]);
const FTORSO=loft([[.9,.001,.001],[.93,.14,.09],[1.02,.108,.073],[1.12,.106,.075],[1.23,.128,.092,.008],[1.31,.15,.122,.026],[1.38,.15,.098,.01],[1.44,.158,.084],[1.49,.112,.068],[1.53,.05,.05],[1.55,.001,.001]]);
const COAT=loft([[.54,.19,.135],[.75,.165,.112],[.93,.148,.105],[1.05,.136,.098],[1.2,.158,.11,.008],[1.35,.192,.122,.012],[1.43,.198,.102],[1.49,.145,.082],[1.54,.06,.058],[1.56,.001,.001]]);
const HIPS2=loft([[.8,.001,.001],[.85,.09,.07],[.9,.148,.103],[.96,.14,.096],[1.0,.122,.084],[1.02,.001,.001]],24,4);

/* one smooth head: jaw, brow, eye sockets, nose bridge, lips and chin are all shaped into it */
function headPoint(u,v,female){
  const lat=-Math.PI/2+v*Math.PI,a=u*6.2831853,c=Math.cos(lat),g=(x,w)=>Math.exp(-(x/w)*(x/w));
  let X=c*Math.cos(a)*.092,Y=Math.sin(lat)*.122,Z=c*Math.sin(a)*.108;
  if(Y<0){const k=-Y/.122;X*=1-(female?.46:.36)*Math.pow(k,2.2);if(Z<0)Z*=1-.45*k;}
  X*=1+.05*g(Y+.008,.028);
  if(Z>0){const f=Math.min(1,Z/.05),t=Math.min(1,Math.max(0,(.036-Y)/.06));
    const nose=(.004+(female?.02:.027)*t*t)*(Y<-.027?g(Y+.027,.008):Y>.036?g(Y-.036,.012):1);
    Z+=f*(nose*g(X,.008+.008*t)-.015*g(Math.abs(X)-.033,.018)*g(Y-.018,.013)+(female?.003:.008)*g(Y-.045,.011)*g(X,.065)
      +.005*g(Y+.058,.013)*g(X,.026)+(female?.006:.012)*g(Y+.098,.017)*g(X,.028)+.004*g(Math.abs(X)-.05,.018)*g(Y+.012,.018));}
  return[X,Y,Z];}
const HEADM=mesh(surf((u,v)=>headPoint(u,v),72,60)),HEADF=mesh(surf((u,v)=>headPoint(u,v,true),72,60));

/* hair: a shell that follows the skull above the hairline */
function cap(thick,rough,female,opt={}){return surf((u,v)=>{const p=headPoint(u,v,female),a=u*6.2831853,front=Math.sin(a);
    let line=front>0?-.004+.082*Math.pow(front,.7):-.004+.06*front;               // forehead, temples, nape
    if(opt.line!==undefined&&front>.3)line=opt.line;
    const k=Math.min(1,Math.max(0,(p[1]-line)/.012));
    let t=thick*(1+rough*(rndS(Math.round(u*90)*131+Math.round(v*70))-.5)*2);
    if(opt.top)t+=opt.top*Math.max(0,p[1]/.122);
    if(opt.part)t*=Math.abs(p[0]-.035)<.005&&p[1]>.07?.25:(p[0]<.035?1.25:.85);
    const s=k>0?1+(t*k)/.11:.93;return[p[0]*s,p[1]*s+(k>0?t*k*.35:0),p[2]*s];},80,56);}
const HAIRS={};
function hairMesh(style,female){
  const key=style+(female?'f':'');if(HAIRS[key])return HAIRS[key];
  const b=baker(),add=(g,M)=>b.add(g,M,0),shell=(t,r,o)=>add({data:cap(t,r,female,o)},I);
  const tuft=(n,len,r,filter,dir)=>{for(let i=0;i<n;i++){const u=rndS(i+3),v=.5+rndS(i+91)*.5,p=headPoint(u,v,female);if(!filter(p))continue;const d=dir(p,i),q=[p[0]*1.08,p[1]*1.08,p[2]*1.08];
    seg(I,q,[q[0]+d[0]*len,q[1]+d[1]*len,q[2]+d[2]*len],r,0,GEO.cone,(g,M)=>add(g,M));}};
  const ball=(x,y,z,rx,ry,rz)=>add(GEO.ball,T(I,x,y,z,0,0,0,rx,ry,rz));
  if(style==='Buzz')shell(.004,.5);
  if(style==='Short'){shell(.012,.45,{top:.008});tuft(150,.022,.008,p=>p[1]>.085,p=>norm([p[0]*2,.2,.9]));}
  if(style==='Side part'){shell(.017,.2,{part:true,top:.012});}
  if(style==='Spiky'){shell(.012,.4);tuft(130,.06,.014,p=>p[1]>.078,p=>norm([p[0]*6,1.4,p[2]*4+.2]));}
  if(style==='Mohawk'){shell(.003,.3);for(let i=0;i<22;i++){const a=-.25+i/21*2.5,z=Math.cos(a)*.108,y=Math.sin(a)*.122;seg(I,[0,y,z],[0,y*1.62,z*1.55],.016,0,GEO.cone,(g,M)=>add(g,M));}}
  if(style==='Curly'){shell(.01,.4);for(let i=0;i<260;i++){const p=headPoint(rndS(i),.52+rndS(i+40)*.48,female);if(p[2]>0&&p[1]<.085||p[1]<.01)continue;const r=.015+rndS(i+7)*.009;ball(p[0]*1.14,p[1]*1.14,p[2]*1.14,r,r,r);}}
  if(style==='Afro'){for(let i=0;i<520;i++){const y=1-2*(i+.5)/520,r=Math.sqrt(1-y*y),a=i*2.39996,x=Math.cos(a)*r*.14,z=Math.sin(a)*r*.135-.02,yy=y*.135+.055;
      if(z>.04&&yy<.1||yy<-.02)continue;ball(x,yy,z,.026,.026,.026);}ball(0,.075,-.025,.12,.1,.115);}
  if(style==='Bun'){shell(.012,.25);ball(0,.1,-.095,.055,.052,.055);}
  if(style==='Ponytail'){shell(.012,.25);ball(0,.05,-.115,.03,.03,.028);
    add(loft([[-.34,.001,.001,-.15],[-.24,.026,.024,-.16],[-.1,.042,.036,-.165],[0,.036,.032,-.145],[.055,.018,.018,-.11]],16,4),I);}
  if(style==='Long'){shell(.016,.25,{top:.006});
    add({data:surf((u,v)=>{const a=Math.PI*(.86+u*1.28),y=-.3+v*.36,w=.118+.012*Math.sin(u*37)*(1-v)-.03*v*v;return[Math.cos(a)*w,y+.01*Math.sin(u*23)*(1-v),Math.sin(a)*(w*.92)-.012];},48,16)},I);}
  return HAIRS[key]=b.done()[0].mesh;}

/* a hand with a palm and five jointed fingers; curl 0 = flat, 1 = fist */
function hand(P,wrist,dir,d,curl,mat,out,point){
  const y=norm(dir),ref=Math.abs(y[2])>.85?[0,1,0]:[0,0,1],x=norm(sub(ref,y.map(v=>v*dot(y,ref)))),n=norm(cross(x,y)).map(v=>v*d);
  const at=(a,b,c)=>[0,1,2].map(i=>wrist[i]+x[i]*a+y[i]*b+n[i]*c);
  const c=at(0,.04,0);out(GEO.soft,mul(P,new Float32Array([x[0]*.037,x[1]*.037,x[2]*.037,0,y[0]*.043,y[1]*.043,y[2]*.043,0,n[0]*.016,n[1]*.016,n[2]*.016,0,c[0],c[1],c[2],1])),mat);
  for(let f=0;f<4;f++){const off=.026-f*.0175,len=[1,1.1,1.03,.84][f],k=point&&f===0?.02:curl;let p=at(off,.077,0),ang=0;
    [.032,.024,.02].forEach((l,j)=>{ang+=k*(j?1.2:.85);const q=[0,1,2].map(i=>p[i]+(y[i]*Math.cos(ang)+n[i]*Math.sin(ang))*l*len+x[i]*off*.08);
      seg(P,p,q,.0092-j*.0011,mat,GEO.taper,out);orb(P,...q,.0067-j*.0008,.0067-j*.0008,.0067-j*.0008,mat,out);p=q;});}
  const t0=at(.03,.018,.006),t1=at(.052-curl*.012,.052,.014+curl*.018),t2=at(.056-curl*.034,.076,.018+curl*.032);
  seg(P,t0,t1,.0135,mat,GEO.taper,out);orb(P,...t1,.0095,.0095,.0095,mat,out);seg(P,t1,t2,.0095,mat,GEO.taper,out);orb(P,...t2,.0066,.0066,.0066,mat,out);
}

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

/* o: look, pose {walk, amp, armR, armL, lean, t, fall, talk, gesture, curl}. Model faces +z; its right side is -x. */
function human(base,o,pose={},out=draw){
  const sk=skinM(o.skin||'#c9946c'),sh=o.shirtM,pn=o.pantsM,so=o.shoesM,hr=M_('strand',o.hairC||'#2a1c12',{ts:5,bump:.02,spec:.07});
  const t=pose.t||0,w=pose.walk||0,a=pose.amp||0,br=Math.sin(t*1.8)*.006,bob=Math.abs(Math.sin(w))*.035*a,fem=!!o.female,wide=fem?.88:1;
  let B=T(base,0,0,0,0,0,0,o.size||1);if(pose.fall)B=T(B,0,.12*pose.fall,0,-1.5*pose.fall);
  const P=T(B,0,bob,0,(pose.lean||0));
  for(const d of[-1,1]){const s=Math.sin(w)*d*a,hip=[d*.084,.9,0],knee=[d*.098,.5+Math.max(0,s)*.06,s*.24+.015],foot=[d*.108,.09+Math.max(0,Math.cos(w)*d)*.12*a,s*.42];
    seg(P,hip,knee,.09,pn,LIMB.thigh,out);orb(P,...knee,.057,.06,.06,pn,out);seg(P,knee,foot,.064,pn,LIMB.calf,out);
    out(GEO.cyl,T(P,foot[0],foot[1]-.03,foot[2],0,0,0,.042,.07,.045),so);
    out(GEO.soft,T(P,foot[0],foot[1]-.038,foot[2]+.035,0,d*.08,0,.056,.044,.1),so);orb(P,foot[0]+d*.006,foot[1]-.048,foot[2]+.12,.054,.035,.06,so,out);
    out(GEO.box,T(P,foot[0],foot[1]-.076,foot[2]+.05,0,d*.08,0,.06,.013,.132),gloss('#17140f',{spec:.1}));}
  if(o.legsOnly){out(HIPS2,P,pn);return;}
  out(HIPS2,P,pn);
  out(GEO.cyl,T(P,0,.955,0,0,0,0,.14*wide,.032,.099),M_('leather','#2a1a10',{ts:6}));
  block(P,0,.971,.099,.022,.015,.005,steel('#c8b060'),0,0,0,out);
  out(o.coat?COAT:fem?FTORSO:TORSO,T(P,0,0,0,0,0,0,1,1+br*.2,1+br),sh);
  for(const d of[-1,1]){seg(P,[d*.03,1.55,-.012],[d*.15*wide,1.45,-.012],.043,sh,GEO.taper,out);orb(P,d*.174*wide,1.415,0,.055,.064,.057,sh,out);}
  if(o.coat){for(const d of[-1,1]){block(P,d*.043,1.41,.121,.024,.085,.006,o.coat,-.12,0,d*.38,out);block(P,d*.09,1.08,.103,.045,.035,.006,o.coat,0,0,0,out);}
    for(let i=0;i<5;i++)orb(P,.008,1.3-i*.1,.128-i*.006,.011,.011,.008,gloss('#333'),out);}
  else for(const d of[-1,1])block(P,d*.043,1.525,.06,.042,.012,.026,sh,.55,d*.45,d*-.5,out);
  for(const d of[-1,1]){
    const metal=o.metal&&d<0,up=d<0?pose.armR:pose.armL,s=-Math.sin(w)*d*a;
    const sho=[d*.182*wide,1.42,0];let el=[d*.245*wide,1.15,s*.14-.012],ha=[d*.262*wide,.905,s*.3+.035],curl=.28,point=false;
    if(up){el=up[0];ha=up[1];curl=pose.curl===undefined?.8:pose.curl;}
    else if(pose.talk&&!a){const k=Math.sin(t*3.1+d*2),m=Math.max(0,Math.sin(t*1.3+d));el=[d*.27,1.16,.05+m*.03];ha=[d*(.24+k*.05),1.0+m*.24+k*.035,.2+m*.12];curl=.12;point=d<0&&Math.sin(t*.7)>.6;if(point)curl=.9;}
    const dir=norm(sub(ha,el));
    if(metal){const st=steel('#aeb9c2'),dk=steel('#4a5258');
      orb(P,...sho,.09,.088,.088,dk,out);seg(P,sho,el,.062,st,GEO.cyl,out);seg(P,[sho[0]-.045,sho[1],sho[2]+.035],[el[0]-.045,el[1],el[2]+.035],.014,dk,GEO.cyl,out);
      orb(P,...el,.062,.062,.062,dk,out);seg(P,el,ha,.058,st,GEO.taper,out);
      for(let i=1;i<4;i++){const k=i/4;orb(P,el[0]+(ha[0]-el[0])*k-.048,el[1]+(ha[1]-el[1])*k,el[2]+(ha[2]-el[2])*k,.014,.014,.014,glow('#3fe8c8'),out);}
      hand(P,ha,dir,d,curl,dk,out,point);
    }else{
      seg(P,sho,el,.058*wide,sh,LIMB.upper,out);orb(P,...el,.041*wide,.041*wide,.041*wide,sh,out);seg(P,el,ha,.047*wide,sh,LIMB.fore,out);
      seg(P,[ha[0]-dir[0]*.03,ha[1]-dir[1]*.03,ha[2]-dir[2]*.03],ha,.028*wide,sh,GEO.cyl,out);
      hand(P,ha,dir,d,curl,sk,out,point);
    }
  }
  seg(P,[0,1.49,-.006],[0,1.6,.004],fem?.045:.056,sk,GEO.cyl,out);
  const H=T(P,0,1.668,.012,pose.headX||0,pose.headY||0,pose.talk?Math.sin(t*2.2)*.04:0,1.08);
  out(fem?HEADF:HEADM,H,sk);
  const blink=(t*.37+(o.seed||0))%1<.035;
  for(const d of[-1,1]){const ex=d*.033;
    orb(H,ex,.018,.083,.0135,.0085,.009,gloss('#e4ded4',{spec:.8}),out);
    orb(H,ex,.018,.0905,.0062,.0062,.0028,gloss(o.eyes||'#4a3018',{spec:1.5}),out);orb(H,ex,.018,.0928,.0029,.0029,.0015,gloss('#050505'),out);orb(H,ex+.002,.0205,.094,.0012,.0012,.0008,glow('#ffffff'),out);
    orb(H,ex,blink?.019:.0262,.0875,.0165,blink?.0095:.0042,.0085,sk,out);orb(H,ex,.0095,.0865,.0155,.0032,.0075,sk,out);
    seg(H,[ex-.014,.0245,.0935],[ex+.014,.0245,.0925],fem?.0016:.0009,gloss('#1a100a'),GEO.cyl,out);
    seg(H,[d*.012,.043,.102],[d*.036,.0495,.102],fem?.0038:.0058,hr,GEO.cyl,out);seg(H,[d*.036,.0495,.102],[d*.06,.044,.088],fem?.0038:.0056,hr,GEO.taper,out);
    orb(H,d*.0915,.002,-.006,.011,.029,.019,sk,out);orb(H,d*.1,.002,-.002,.004,.017,.01,gloss('#8a5040',{spec:.1}),out);orb(H,d*.093,-.024,-.002,.008,.01,.01,sk,out);
    orb(H,d*.0105,-.028,fem?.111:.117,.0078,.0072,.0085,sk,out);orb(H,d*.0068,-.0345,fem?.11:.117,.0034,.0024,.0045,gloss('#3a1c14',{spec:0}),out);}
  const open=pose.talk?Math.abs(Math.sin(t*9))*.008:0,lip=gloss(fem?'#a8404a':'#8e524a',{spec:.3});
  orb(H,0,-.054,.0995,.024,.0048,.008,lip,out);for(const d of[-1,1])orb(H,d*.009,-.0515,.1005,.012,.0042,.0065,lip,out);
  orb(H,0,-.064-open,.097,.022,.0062,.0085,lip,out);orb(H,0,-.0585-open/2,.0985,.022,.0016+open/2,.004,gloss('#2a0c0a',{spec:0}),out);
  const style=o.bald?'Bald':o.style||(fem?'Long':'Short');
  if(style!=='Bald')out(hairMesh(style,fem),H,hr);
  else if(o.bald){for(const d of[-1,1])orb(H,d*.083,.012,-.03,.018,.034,.055,hr,out);orb(H,0,.0,-.082,.07,.04,.03,hr,out);}
  if(o.beard&&o.beard!=='None')beard(H,o.beard,hr,out);
  if(o.specs){for(const d of[-1,1])for(const[x,y,w2,h2]of[[0,.017,.024,.0028],[0,-.017,.024,.0028],[.024,0,.0028,.018],[-.024,0,.0028,.018]])block(H,d*.034+x,.018+y,.108,w2,h2,.0025,steel('#222'),0,0,0,out);block(H,0,.024,.112,.01,.0025,.0025,steel('#222'),0,0,0,out);for(const d of[-1,1])block(H,d*.078,.022,.05,.0025,.003,.058,steel('#222'),0,d*.33,0,out);}
  if(o.scar){const red=gloss('#a3403a',{spec:.3});seg(H,[.052,.078,.089],[.043,.04,.101],.0045,red,GEO.cyl,out);seg(H,[.047,-.002,.1],[.022,-.042,.103],.0045,red,GEO.cyl,out);for(let i=0;i<3;i++)block(H,.034-i*.007,-.01-i*.012,.104,.01,.0018,.003,red,0,0,.6,out);}
  if(o.glasses){const l=gloss('#08080a',{spec:2.5});for(const d of[-1,1]){out(GEO.soft,T(H,d*.035,.019,.106,0,d*.18,0,.031,.019,.006),l);block(H,d*.082,.024,.052,.003,.004,.056,steel('#222'),0,d*.25,0,out);}block(H,0,.027,.112,.012,.0035,.0035,steel('#222'),0,0,0,out);}
  if(o.hat){const felt=M_('cloth','#1a191d',{ts:9,spec:.35});out(GEO.cyl,T(H,0,.098,-.008,-.06,0,0,.18,.014,.185),felt);out(GEO.cyl,T(H,0,.11,-.009,-.06,0,0,.11,.21,.115),felt);out(GEO.cyl,T(H,0,.122,-.009,-.06,0,0,.113,.035,.118),M_('cloth','#7a1f22',{ts:9}));}
  if(o.burger)burger(T(P,.19,1.55+Math.sin(t*3)*.008,0,0,t*.4),out);
}
function lookOf(c){const g=(t,n)=>M_(t[n][0],t[n][1],{ts:t[n][0]==='plaid'?4:5,bump:.012,spec:t[n][0]==='leather'?.5:.08});
  return{skin:LOOK.skin[c.skin],hairC:LOOK.hair[c.hair],style:c.style||'Short',beard:c.beard,shirtM:g(LOOK.shirt,c.shirt),pantsM:g(LOOK.pants,c.pants),shoesM:g(LOOK.shoes,c.shoes),scar:c.acc.scar,hat:c.acc.hat,glasses:c.acc.glasses,burger:c.acc.burger};}
const GEORGE={skin:'#c9946c',hairC:'#2a1a0e',style:'Side part',size:.93,seed:.3,shirtM:M_('camo','#cfd8c0',{ts:4}),pantsM:M_('denim','#38425a',{ts:5}),shoesM:M_('leather','#2a1c12',{ts:5})};
const DOC={skin:'#d9ac90',hairC:'#a8a8a4',beard:'Goatee',bald:true,specs:true,metal:true,eyes:'#3a4a52',coat:M_('cloth','#d8dcd8',{ts:6}),shirtM:M_('cloth','#d8dcd8',{ts:6,bump:.01}),pantsM:M_('cloth','#24262c',{ts:6}),shoesM:M_('leather','#141210',{ts:5,spec:.8})};

/* ---------- werewolf and wolf ---------- */
const FUR=M_('strand','#5c4f42',{ts:2.4,bump:.08,spec:.07}),FUR2=M_('strand','#2e2721',{ts:2.6,bump:.08,spec:.06}),BELLY=M_('strand','#776857',{ts:2.6,bump:.07,spec:.06});
const CLAW=gloss('#d8cfb4',{spec:.9}),FLESH=gloss('#4a0d0c',{spec:.8}),NOSE=gloss('#0e0b0a',{spec:1});
/* shaggy clump: long thin locks baked over an ellipsoid */
function tufts(n,rx,ry,rz,len,flow){const b=baker();for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996,p=[Math.cos(a)*r*rx,y*ry,Math.sin(a)*r*rz];
  const d=norm([p[0]/rx/rx*.014+flow[0]+(rndS(i)-.5)*.35,p[1]/ry/ry*.014+flow[1],p[2]/rz/rz*.014+flow[2]+(rndS(i+5)-.5)*.35]),l=len*(.7+rndS(i+9)*.7);
  seg(I,p,[p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l],l*.11,i%4===0?BELLY:i%2?FUR:FUR2,GEO.cone,(g,M,m)=>b.add(g,M,m));}return b.done();}
const CHEST=tufts(520,.34,.33,.27,.19,[0,-.9,-.35]),MANE=tufts(380,.25,.24,.23,.27,[0,-.35,-1]),HIPS=tufts(150,.22,.2,.18,.12,[0,-1,-.2]);
const CHEST_LO=tufts(170,.34,.33,.27,.21,[0,-.9,-.35]),MANE_LO=tufts(120,.25,.24,.23,.29,[0,-.35,-1]);
const PANTS=M_('cloth','#2b2724',{ts:8,bump:.04,spec:.02}),BELT=M_('leather','#3a2414',{ts:8});
const clump=(set,M)=>set.forEach(c=>draw(c.mesh,M,c.mat));
const BARREL=loft([[0,.17,.14],[.16,.17,.14],[.34,.25,.2],[.52,.35,.28,.02],[.66,.38,.27],[.8,.28,.2,-.02],[.9,.001,.001]],24,4);
/* skull and muzzle are lofted front to back, then laid down so "along" points forward */
const SKULL=loft([[-.15,.001,.001],[-.11,.11,.1],[0,.165,.135,-.012],[.1,.13,.11,-.008],[.17,.082,.075],[.28,.066,.056,.008],[.39,.055,.046,.012],[.45,.036,.03,.008],[.47,.001,.001]],22,5);
const JAWM=loft([[-.02,.001,.001],[.03,.105,.055],[.12,.078,.045],[.23,.05,.032],[.34,.036,.024],[.37,.001,.001]],18,4);
/* p: {walk, amp, attack(0..1 windup/strike), howl, t, fall, jaw, gallop} */
function werewolf(base,p={},scale=1){
  const w=p.walk||0,a=p.amp||0,t=p.t||0,atk=p.attack||0,how=p.howl||0,br=Math.sin(t*3)*.015,lo=scale<.9;
  let B=T(base,0,0,0,0,0,0,scale);if(p.fall)B=T(B,0,.25*p.fall,0,0,0,1.45*p.fall);
  B=T(B,0,Math.abs(Math.sin(w))*.1*a,0);
  const g=p.gallop||0,bound=Math.sin(w);if(g)B=T(B,0,Math.max(0,Math.cos(w))*.22-.16,0);
  for(const d of[-1,1]){const s=g?-bound+d*.12:Math.sin(w)*d*a,l=g?Math.max(0,-Math.cos(w)):Math.max(0,Math.cos(w)*d)*a,hip=[d*.17,1.02,-.08-g*.25],kn=[d*.27,.7+l*.1,.22+s*(g?.55:.3)-g*.25],hk=[d*.25,.32+l*.2,-.18+s*(g?.8:.45)-g*.3],ft=[d*.26,.07+l*.24,.08+s*(g?1:.55)-g*.3];
    // torn trousers down to the hock, fur and paws below
    seg(B,[hip[0],hip[1]+.05,hip[2]],kn,.15,PANTS,LIMB.thigh);orb(B,...kn,.096,.096,.096,PANTS);
    const cuff=[0,1,2].map(i=>kn[i]+(hk[i]-kn[i])*.62);seg(B,kn,cuff,.098,PANTS,LIMB.calf);
    for(let i=0;i<9;i++){const q=i*.7,x=cuff[0]+Math.cos(q)*.07,z=cuff[2]+Math.sin(q)*.07;seg(B,[x,cuff[1]+.03,z],[x+Math.cos(q)*.015,cuff[1]-.05-(i%3)*.035,z+Math.sin(q)*.015],.03,PANTS,GEO.cone);}
    seg(B,cuff,hk,.082,FUR2,LIMB.calf);seg(B,cuff,hk,.07,FUR,SHAG);orb(B,...hk,.07,.07,.07,FUR2);seg(B,hk,ft,.072,FUR2,LIMB.fore);seg(B,hk,ft,.05,FUR,SHAG);
    orb(B,ft[0],ft[1],ft[2]+.07,.1,.06,.14,FUR2);
    for(let i=-1.5;i<2;i++){const tip=[ft[0]+i*.062,ft[1]-.02,ft[2]+.24-Math.abs(i)*.02];seg(B,[ft[0]+i*.045,ft[1],ft[2]+.12],tip,.033,FUR2);orb(B,...tip,.027,.027,.03,FUR2);seg(B,tip,[tip[0]+i*.012,.0+l*.2,tip[2]+.09],.018,CLAW,GEO.cone);}}
  orb(B,0,1.04,-.07,.27,.18,.21,PANTS);draw(GEO.cyl,T(B,0,1.14,-.07,0,0,0,.235,.05,.19),BELT);block(B,0,1.165,.125,.04,.03,.01,steel('#8a7a48'));
  const lean=g?1.28+bound*.16:.6-how*.7+a*.18+atk*.12,S=T(B,0,1.04,-.08-g*.25,lean);
  /* world offset (down, forward) expressed in the leaning torso's frame */
  const rel=(o,x,dy,dz)=>[x,o[1]+dy*Math.cos(lean)+dz*Math.sin(lean),o[2]-dy*Math.sin(lean)+dz*Math.cos(lean)];
  draw(BARREL,T(S,0,0,.02,0,0,0,1+br*.6,1,1+br),FUR);clump(lo?CHEST_LO:CHEST,T(S,0,.55,.04));
  for(const d of[-1,1]){orb(S,d*.14,.6,.23,.155,.125,.085,BELLY);orb(S,d*.33,.72,.01,.18,.16,.17,FUR);}
  for(let i=0;i<3;i++)for(const d of[-1,1])orb(S,d*.062,.36-i*.1,.155-i*.008,.066,.05,.045,BELLY);
  clump(lo?MANE_LO:MANE,T(S,0,.8,-.06,.2,0,0,1.15));clump(lo?MANE_LO:MANE,T(S,0,.56,-.16,0,0,0,.95));
  for(const d of[-1,1]){const s=-Math.sin(w)*d*a,sho=[d*.41,.72,.02];let el=[d*.62,.3,-.02+s*.35],ha=[d*.6,-.12,.34+s*.6];
    if(d<0&&!a)ha=[d*.45,.02,.5];                      // one claw held out in front
    if(atk&&d<0){const up=Math.min(1,atk/.65),hit=Math.max(0,(atk-.65)/.35);el=[d*(.66-hit*.2),.32+up*.62-hit*.45,.02+hit*.45];ha=[d*(.66-hit*.55),-.07+up*1.3-hit*1.05,.16+hit*.85];}
    if(g){const reach=bound+d*.12,lift=Math.max(0,Math.cos(w))*.35;el=rel(sho,d*.48,-.45+lift*.4,.05+reach*.35);ha=rel(sho,d*.46,-1+lift,.2+reach*.75);}
    if(how){el=[d*.74,.42,.08];ha=[d*1.0,.14,.34];}
    seg(S,sho,el,.155,FUR,LIMB.upper);seg(S,sho,el,.13,FUR2,SHAG);orb(S,...sho,.175,.155,.165,FUR);orb(S,...el,.082,.082,.082,FUR2);
    seg(S,el,ha,.125,FUR2,LIMB.fore);seg(S,el,ha,.11,FUR,SHAG);seg(S,el,[el[0]+d*.06,el[1]-.06,el[2]-.22],.05,FUR2,GEO.cone);
    const fd=norm(sub(ha,el));orb(S,...ha,.085,.07,.085,FUR2);
    for(let i=0;i<4;i++){const spread=(i-1.5)*.34,x=[Math.cos(spread*.3),0,0];
      const k0=[ha[0]+(i-1.5)*.052,ha[1]+fd[1]*.06,ha[2]+fd[2]*.06],k1=[k0[0]+spread*.09+fd[0]*.05,k0[1]+fd[1]*.12,k0[2]+fd[2]*.11+.03],k2=[k1[0]+spread*.05,k1[1]+fd[1]*.09-.025,k1[2]+fd[2]*.07+.015];
      seg(S,ha,k0,.04,FUR2);seg(S,k0,k1,.029,FUR2);orb(S,...k1,.024,.024,.024,FUR2);seg(S,k1,k2,.02,FUR2);seg(S,k2,[k2[0]+spread*.02,k2[1]-.11,k2[2]+.02],.016,CLAW,GEO.cone);}
    const th=[ha[0]-d*.11,ha[1]-.06,ha[2]+.07];seg(S,ha,th,.034,FUR2);seg(S,th,[th[0]-d*.04,th[1]-.09,th[2]+.05],.015,CLAW,GEO.cone);}
  seg(S,[0,.7,.08],[0,.93,.3],.16,FUR,LIMB.upper);
  for(let i=0;i<10;i++)seg(S,[0,.16+i*.085,-.24-Math.sin(i*.4)*.08],[0,.2+i*.085-.12,-.5-Math.sin(i*.4)*.1],.042,FUR2,GEO.cone);
  const H=T(S,0,.98,.37,g?-1.05:-.55-how*.6+atk*.1),F=T(H,0,0,0,Math.PI/2);
  draw(SKULL,F,FUR);clump(lo?MANE_LO:MANE,T(H,0,-.02,-.07,-.5,0,0,.72));
  for(let i=0;i<4;i++)orb(H,0,.05-i*.006,.2+i*.062,.04-i*.005,.016,.03,FUR2);     // snarl wrinkles
  orb(H,0,.012,.452,.043,.033,.03,NOSE);for(const d of[-1,1])orb(H,d*.02,.006,.478,.011,.01,.006,gloss('#000'));
  const J=(p.jaw!==undefined?p.jaw:.42+Math.sin(t*4)*.06)+atk*.3+how*.25,Jw=T(H,0,-.07,.07,J);
  draw(JAWM,T(Jw,0,-.016,0,Math.PI/2),FUR2);orb(Jw,0,.014,.17,.042,.012,.14,FLESH);orb(H,0,-.048,.22,.048,.014,.15,FLESH);
  orb(Jw,0,.03,.2,.028,.01,.11,gloss('#8a2a2c',{spec:.9}));
  for(const d of[-1,1]){for(let i=0;i<7;i++){const z=.2+i*.037,x=d*(.052-i*.0033),big=i===5?2.6:i%2?.75:1.15;
      seg(H,[x,-.038,z],[x*1.05,-.038-.036*big,z+.004],.0095,CLAW,GEO.cone);seg(Jw,[x*.82,.008,z-.075],[x*.86,.008+.032*big,z-.072],.0085,CLAW,GEO.cone);}
    orb(H,d*.082,.042,.128,.03,.017,.022,M_('flat','#ff6a08',{emit:1.7}));orb(H,d*.086,.042,.143,.006,.013,.004,NOSE);
    seg(H,[d*.02,.062,.17],[d*.15,.11,.09],.032,FUR2);                                  // heavy brow
    seg(H,[d*.09,.08,-.04],[d*.17,.37,-.12],.068,FUR2,GEO.cone);seg(H,[d*.098,.09,-.015],[d*.158,.3,-.085],.033,BELLY,GEO.cone);
    for(let i=0;i<7;i++)seg(H,[d*.13,.03-i*.024,.0-i*.008],[d*(.27-i*.014),-.04-i*.045,-.13],.032,i%2?FUR:FUR2,GEO.cone);
    seg(Jw,[d*.06,-.01,.04],[d*.11,-.12,-.02],.03,FUR,GEO.cone);
    seg(H,[d*.045,-.09,.3],[d*.05,-.22-Math.sin(t*5+d)*.02,.31],.0035,M_('flat','#cfe0e8',{a:.5,spec:3}),GEO.cyl);}
  const sway=Math.sin(t*2.4)*.15+Math.sin(w)*a*.3;
  seg(B,[0,1.04,-.22],[sway*.5,.82,-.6],.1,FUR);seg(B,[sway*.5,.82,-.6],[sway,.66,-1.05],.14,FUR2,GEO.cone);clump(HIPS,T(B,sway*.5,.82,-.62,.9,0,0,.55,.9,.7));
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
