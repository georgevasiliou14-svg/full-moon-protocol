'use strict';
/* Small WebGL renderer: textured, bump-mapped, moon shadows, flashlight, point lights, fog. */
const cv = document.getElementById('c');
const gl = cv.getContext('webgl', {antialias:true}) || cv.getContext('experimental-webgl');
if (!gl) document.body.innerHTML = '<p style="padding:20px">This game needs WebGL. Try Chrome, Edge, Firefox or Safari.</p>';
gl.getExtension('OES_standard_derivatives');

/* ---------- matrices (column major) ---------- */
function mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
const I = new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
/* base * translate * rotY * rotX * rotZ * scale */
function T(base,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
  const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
  return mul(base,new Float32Array([(c*e+d*b*f)*sx,a*f*sx,(-d*e+c*b*f)*sx,0,(-c*f+d*b*e)*sy,a*e*sy,(d*f+c*b*e)*sy,0,d*a*sz,-b*sz,c*a*sz,0,x,y,z,1]));}
function perspective(fov,as,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
function ortho(s,n,f){return new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function basis(eye,target){const f=norm(sub(target,eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f);return{f,r,u};}
function view(eye,target){const{f,r,u}=basis(eye,target);return new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,eye),-dot(u,eye),dot(f,eye),1]);}

/* ---------- shaders ---------- */
function program(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}
  gl.bindAttribLocation(p,0,'aP');gl.bindAttribLocation(p,1,'aN');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const name=gl.getActiveUniform(p,i).name.replace('[0]','');u[name]=gl.getUniformLocation(p,name);}return{p,u};}
const MAIN=program(`
attribute vec3 aP,aN;uniform mat4 uM,uVP,uL;uniform mat3 uNM;uniform vec3 uS;
varying vec3 vW,vN,vO,vON;varying vec4 vL;varying vec2 vP;
void main(){vP=aP.xy;vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=uNM*aN;vO=aP*uS;vON=aN;vL=uL*w;gl_Position=uVP*w;}`,`
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 vW,vN,vO,vON;varying vec4 vL;
uniform sampler2D uT,uSh;uniform float uScr;varying vec2 vP;uniform vec3 uC,uEye,uSun,uSunC,uSky,uGnd,uFog,uFD;
uniform float uTS,uSpec,uBump,uEmit,uA,uFogD,uFlash,uShOn;
uniform vec3 uPP[6],uPC[6];
float depth(vec2 p){return dot(texture2D(uSh,p),vec4(1.,1./255.,1./65025.,1./16581375.));}
void main(){
  if(uScr>.5){vec3 s=texture2D(uT,vP*.5+.5).rgb;float g=dot(s,vec3(.3,.59,.11));s=mix(s,vec3(g)*vec3(.85,1.05,.9),.3)*(.9+.1*sin(vW.y*420.));gl_FragColor=vec4(s*1.15,1.);return;}
  vec3 w=pow(abs(normalize(vON)),vec3(4.));w/=w.x+w.y+w.z;
  vec3 tx=texture2D(uT,vO.zy*uTS).rgb*w.x+texture2D(uT,vO.xz*uTS).rgb*w.y+texture2D(uT,vO.xy*uTS).rgb*w.z;
  vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;
  float h=dot(tx,vec3(.33));vec3 px=dFdx(vW),py=dFdy(vW),r1=cross(py,N),r2=cross(N,px);float det=dot(px,r1);
  N=normalize(abs(det)*N-sign(det)*uBump*(dFdx(h)*r1+dFdy(h)*r2));
  vec3 alb=pow(tx*uC,vec3(2.2)),V=normalize(uEye-vW);
  vec3 lit=mix(uGnd,uSky,N.y*.5+.5),spec=vec3(0.);
  float nl=max(dot(N,uSun),0.),sh=1.;
  vec3 q=vL.xyz*.5+.5;
  if(uShOn>.5&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){sh=0.;for(int i=0;i<3;i++)for(int j=0;j<3;j++)sh+=step(q.z-.003,depth(q.xy+(vec2(float(i),float(j))-1.)*1.2/2048.))/9.;}
  lit+=uSunC*nl*sh;spec+=uSunC*pow(max(dot(N,normalize(uSun+V)),0.),30.)*sh;
  for(int i=0;i<6;i++){vec3 d=uPP[i]-vW;float l=length(d);d/=l;float at=1./(1.+l*l*.35);lit+=uPC[i]*max(dot(N,d),0.)*at;spec+=uPC[i]*pow(max(dot(N,normalize(d+V)),0.),30.)*at;}
  vec3 fd=vW-uEye;float fl=length(fd);float cone=smoothstep(.80,.96,dot(fd/fl,uFD));
  float f=uFlash*cone/(1.+fl*fl*.035);lit+=vec3(1.,.93,.8)*f*max(dot(N,V),0.);spec+=vec3(f*pow(max(dot(N,V),0.),40.));
  float rim=pow(1.-max(dot(N,V),0.),3.);
  vec3 c=alb*lit+spec*uSpec+uSky*rim*.35+alb*uEmit;
  c*=1.-.45*(1.-smoothstep(0.,.7,vW.y))*(1.-max(N.y,0.))*uShOn;
  c=c/(c+vec3(.75))*1.45;
  c=pow(c,vec3(1./2.2));
  float lum=dot(c,vec3(.3,.59,.11));c=mix(vec3(lum),c,1.12);c=mix(c,c*c*(3.-2.*c),.35);c*=mix(vec3(.93,.98,1.09),vec3(1.07,1.01,.93),lum);
  c=mix(uFog,c,exp(-fl*uFogD));
  gl_FragColor=vec4(c,uA);
}`);
const SHADOW=program(`attribute vec3 aP;uniform mat4 uM,uVP;void main(){gl_Position=uVP*uM*vec4(aP,1.);}`,
`precision highp float;void main(){vec4 e=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}`);
const SKY=program(`attribute vec3 aP;varying vec2 v;void main(){v=aP.xy;gl_Position=vec4(aP.xy,.999,1.);}`,`
precision highp float;varying vec2 v;uniform vec3 uF,uR,uU,uTop,uHor,uMoon;
float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 d=normalize(uF+uR*v.x+uU*v.y);vec3 c=mix(uHor,uTop,clamp(d.y*2.2,0.,1.));
  c+=vec3(step(.9975,h(floor(d*260.))))*.6*step(.05,d.y);
  float m=dot(d,uMoon);c+=vec3(.35,.4,.55)*pow(max(m,0.),180.);
  if(m>.9986)c=vec3(.93,.92,.85)*(.75+.3*n(d*140.));
  c=mix(c,c*.5+vec3(.05,.06,.09),smoothstep(.45,.8,n(d*5.)*.6+n(d*13.)*.4)*step(0.,d.y)*(1.-step(.9986,m)));
  gl_FragColor=vec4(c,1.);}`);

/* ---------- shadow target ---------- */
const SH=Math.min(innerWidth*(devicePixelRatio||1)>1100?2048:1024,gl.getParameter(gl.MAX_TEXTURE_SIZE)),shTex=gl.createTexture(),shFB=gl.createFramebuffer(),shRB=gl.createRenderbuffer();
gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SH,SH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
gl.bindRenderbuffer(gl.RENDERBUFFER,shRB);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,SH,SH);
gl.bindFramebuffer(gl.FRAMEBUFFER,shFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,shTex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,shRB);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
gl.activeTexture(gl.TEXTURE0);

/* ---------- geometry ---------- */
function mesh(data){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return{b,n:data.length/6,data};}
/* Spin a [radius,height] profile. Repeated points make a hard edge. */
function lathe(pr,seg=18){
  const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
  const nr=pr.map((p,i)=>{let tr=0,ty=0;for(const[a,b]of[[pr[i-1],p],[p,pr[i+1]]])if(a&&b&&!same(a,b)){const l=Math.hypot(b[0]-a[0],b[1]-a[1]);tr+=(b[0]-a[0])/l;ty+=(b[1]-a[1])/l;}const l=Math.hypot(tr,ty)||1;return[ty/l,-tr/l];});
  const out=[],v=(i,j)=>{const a=j/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a);out.push(pr[i][0]*c,pr[i][1],pr[i][0]*s,nr[i][0]*c,nr[i][1],nr[i][0]*s);};
  for(let i=0;i<pr.length-1;i++){if(same(pr[i],pr[i+1]))continue;for(let j=0;j<seg;j++){v(i,j);v(i+1,j);v(i+1,j+1);v(i,j);v(i+1,j+1);v(i,j+1);}}
  return out;}
function ball(seg,rings){const p=[];for(let i=0;i<=rings;i++){const a=-Math.PI/2+i/rings*Math.PI;p.push([i===0||i===rings?0:Math.cos(a),Math.sin(a)]);}return lathe(p,seg);}
/* rounded box, half-size 1 */
function rbox(e){const src=ball(24,16),out=[];const pw=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k);
  for(let i=0;i<src.length;i+=6){const y=src[i+1],r=Math.hypot(src[i],src[i+2])||1e-6,cx=src[i]/r,cz=src[i+2]/r,ce=Math.sqrt(Math.max(0,1-y*y));
    out.push(pw(cx,e)*pw(ce,e),pw(y,e),pw(cz,e)*pw(ce,e));const n=norm([pw(cx,2-e)*pw(ce,2-e),pw(y,2-e),pw(cz,2-e)*pw(ce,2-e)]);out.push(...n);}
  return out;}
const GEO={
  ball:mesh(ball(22,15)),box:mesh(rbox(.18)),soft:mesh(rbox(.55)),slab:mesh(rbox(.015)),
  cyl:mesh(lathe([[0,0],[1,0],[1,0],[1,1],[1,1],[0,1]],16)),
  taper:mesh(lathe([[0,0],[1,0],[1,0],[.68,1],[.68,1],[0,1]],14)),
  cone:mesh(lathe([[0,0],[1,0],[1,0],[0,1]],8))
};
/* merge many parts into one mesh (used for scenery and fur) */
function baker(){const bins=new Map();return{
  add(geo,M,mat){let a=bins.get(mat);if(!a)bins.set(mat,a=[]);const d=geo.data||geo;
    const x=[M[0],M[1],M[2]],y=[M[4],M[5],M[6]],z=[M[8],M[9],M[10]],c0=cross(y,z),c1=cross(z,x),c2=cross(x,y);
    for(let i=0;i<d.length;i+=6){const p=d[i],q=d[i+1],r=d[i+2],n=norm([c0[0]*d[i+3]+c1[0]*d[i+4]+c2[0]*d[i+5],c0[1]*d[i+3]+c1[1]*d[i+4]+c2[1]*d[i+5],c0[2]*d[i+3]+c1[2]*d[i+4]+c2[2]*d[i+5]]);
      a.push(M[0]*p+M[4]*q+M[8]*r+M[12],M[1]*p+M[5]*q+M[9]*r+M[13],M[2]*p+M[6]*q+M[10]*r+M[14],n[0],n[1],n[2]);}},
  done(){return[...bins].map(([mat,d])=>({mesh:mesh(d),mat}));}};}

/* ---------- procedural textures ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a);
function canvas(n,fn){const c=document.createElement('canvas');c.width=c.height=n;fn(c.getContext('2d'),n);return c;}
function noiseField(n,cells){const g=[];for(let i=0;i<cells*cells;i++)g.push(Math.random());
  return(x,y)=>{const fx=x/n*cells,fy=y/n*cells,ix=fx|0,iy=fy|0,u=fx-ix,v=fy-iy,s=u*u*(3-2*u),t=v*v*(3-2*v),G=(a,b)=>g[(b%cells)*cells+(a%cells)];
    return(G(ix,iy)*(1-s)+G(ix+1,iy)*s)*(1-t)+(G(ix,iy+1)*(1-s)+G(ix+1,iy+1)*s)*t;};}
function paint(fn,n=256){return canvas(n,x=>{const im=x.createImageData(n,n),f=[noiseField(n,4),noiseField(n,16),noiseField(n,64)];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=f[0](i,j),b=f[1](i,j),c=f[2](i,j),v=fn(i,j,a*.5+b*.3+c*.2,c,a),k=(j*n+i)*4;im.data[k]=v[0];im.data[k+1]=v[1];im.data[k+2]=v[2];im.data[k+3]=255;}x.putImageData(im,0,0);});}
const grey=v=>[v,v,v];
function cells(count,n=256){const pts=[];for(let i=0;i<count;i++)pts.push([rnd(0,n),rnd(0,n),rnd(.7,1.1)]);
  return(x,y)=>{let a=1e9,b=1e9,s=1;for(const p of pts){let dx=Math.abs(x-p[0]),dy=Math.abs(y-p[1]);dx=Math.min(dx,n-dx);dy=Math.min(dy,n-dy);const d=Math.hypot(dx,dy);if(d<a){b=a;a=d;s=p[2];}else if(d<b)b=d;}return[b-a,s];};}
const stoneCell=cells(26);
const IMG={
  flat:paint((i,j,n)=>grey(225+n*30),64),
  stone:paint((i,j,n,c)=>{const[e,s]=stoneCell(i+c*9,j+n*14),m=e<5?.35:Math.min(1,.7+e/40);return grey((120+n*130+c*40-50)*m*s);}),
  brick:paint((i,j,n,c)=>{const r=j/32|0,o=(i+(r%2)*32)%64,m=(j%32<3||o<3);return m?grey(150+c*50):[150+n*90,80+n*60,65+n*45].map(v=>v*(.75+((r*7+((i+(r%2)*32)/64|0)*13)%5)*.08));}),
  plank:paint((i,j,n,c,a)=>{const p=i/43|0,g=Math.sin((j/256*6.283*2)+a*9+i*.45)*14;const v=(i%43<2)?50:135+g+c*50+(p%3)*14;return[v,v*.72,v*.48];}),
  metal:paint((i,j,n,c)=>grey(((i%128<2||j%128<2)?90:165)+n*55+c*25+((i%128-10)**2+(j%128-10)**2<12?60:0))),
  tile:paint((i,j,n,c)=>grey((i%64<2||j%64<2)?100:185+n*55)),
  ground:paint((i,j,n,c,a)=>{const v=50+n*150+(c>.7?60:0);return a>.55?[v*.7,v*.85,v*.45]:[v*.9,v*.75,v*.55];}),
  bark:paint((i,j,n,c,a)=>{const v=60+Math.abs(Math.sin(i*.19+a*7+n*5))*90+c*60;return[v,v*.8,v*.62];}),
  fur:canvas(256,x=>{x.fillStyle='#999';x.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const v=rnd(40,245)|0,px=rnd(0,256),py=rnd(0,256);x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=rnd(.6,1.8);x.beginPath();x.moveTo(px,py);x.lineTo(px+rnd(-4,4),py+rnd(8,24));x.stroke();}}),
  strand:canvas(256,x=>{x.fillStyle='#b4b4b4';x.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const v=rnd(120,232)|0,px=rnd(0,256),py=rnd(0,256);x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=rnd(1.2,2.6);x.beginPath();x.moveTo(px,py);x.lineTo(px+rnd(-3,3),py+rnd(16,40));x.stroke();}}),
  cloth:paint((i,j,n,c)=>grey(170+n*50+((i+j)%4<2?22:0)+c*18),128),
  denim:paint((i,j,n,c)=>grey(150+n*60+((i*2+j)%6<2?35:0)+c*30),128),
  plaid:paint((i,j,n)=>{const a=(i%64<24),b=(j%64<24),v=a&&b?90:a||b?160:240;return grey(i%64===44||j%64===44?255:v*(.9+n*.2));},128),
  camo:paint((i,j,n,c,a)=>n>.56?[75,70,45]:a>.5?[140,150,95]:n<.4?[190,175,125]:[105,125,70],128),
  skin:paint((i,j,n,c)=>[228+n*26,222+n*24+(c>.6?6:0),220+n*24],128),
  leather:paint((i,j,n,c)=>grey(140+n*80+c*60-30),128),
  bun:paint((i,j,n,c)=>grey(c>.78?255:180+n*50),64)
};
const ANISO=gl.getExtension('EXT_texture_filter_anisotropic');
const TEXS={};for(const k in IMG){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,IMG[k]);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(ANISO)gl.texParameterf(gl.TEXTURE_2D,ANISO.TEXTURE_MAX_ANISOTROPY_EXT,4);TEXS[k]=t;}
/* a monitor picture: capture() copies whatever was just rendered */
TEXS.screen=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,TEXS.screen);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
function capture(){gl.bindTexture(gl.TEXTURE_2D,TEXS.screen);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);lastTex=null;}
document.documentElement.style.setProperty('--stone',`url(${canvas(256,x=>{x.drawImage(IMG.stone,0,0);x.fillStyle='rgba(30,28,24,.55)';x.fillRect(0,0,256,256);}).toDataURL()})`);

const MATS=new Map();
function M_(tex,hex,o={}){const key=tex+hex+JSON.stringify(o);let m=MATS.get(key);if(!m){const n=parseInt(hex.slice(1),16);
  MATS.set(key,m={tex,c:[(n>>16)/255,(n>>8&255)/255,(n&255)/255],ts:1,spec:.12,bump:.02,emit:0,a:1,...o});}return m;}

/* ---------- frame rendering ---------- */
let LIST=[],VLIST=[];
const draw=(geo,M,mat)=>LIST.push([geo,M,mat]);
function resize(size){const k=Math.min(devicePixelRatio||1,1600/Math.max(innerWidth,1));const w=size?(size[0]||size):innerWidth*k|0,h=size?(size[1]||size):innerHeight*k|0;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}}
function attribs(m,normals){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(0);
  if(normals){gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(1);}else gl.disableVertexAttribArray(1);}
const quad=mesh([-1,-1,0,0,0,1, 1,-1,0,0,0,1, 1,1,0,0,0,1, -1,-1,0,0,0,1, 1,1,0,0,0,1, -1,1,0,0,0,1]);
let lastTex=null;
function item([geo,M,m]){const u=MAIN.u;
  const x=[M[0],M[1],M[2]],y=[M[4],M[5],M[6]],z=[M[8],M[9],M[10]];
  gl.uniformMatrix4fv(u.uM,false,M);gl.uniformMatrix3fv(u.uNM,false,[...cross(y,z),...cross(z,x),...cross(x,y)]);
  gl.uniform3f(u.uS,Math.hypot(...x),Math.hypot(...y),Math.hypot(...z));
  if(lastTex!==m.tex){gl.bindTexture(gl.TEXTURE_2D,TEXS[m.tex]);lastTex=m.tex;}
  gl.uniform1f(u.uScr,m.tex==='screen'?1:0);gl.uniform3fv(u.uC,m.c);gl.uniform1f(u.uTS,m.ts);gl.uniform1f(u.uSpec,m.spec);gl.uniform1f(u.uBump,m.bump);gl.uniform1f(u.uEmit,m.emit);gl.uniform1f(u.uA,m.a);
  attribs(geo,true);gl.drawArrays(gl.TRIANGLES,0,geo.n);}
/* env: {sun, sunC, sky, gnd, fog, fogD, top, hor, outdoor}; lights: [[pos,color],...] */
function render(eye,target,env,lights,flash,fov=1.15,size=0){
  resize(size);
  const{f,r,u:up}=basis(eye,target),as=cv.width/cv.height,vp=mul(perspective(fov,as,.04,140),view(eye,target));
  const sun=norm(env.sun),ctr=[eye[0]+f[0]*8,0,eye[2]+f[2]*8],lp=mul(ortho(17,1,70),view([ctr[0]+sun[0]*30,sun[1]*30,ctr[2]+sun[2]*30],ctr));
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,shFB);gl.viewport(0,0,SH,SH);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(SHADOW.p);gl.uniformMatrix4fv(SHADOW.u.uVP,false,lp);
  for(const[geo,M,m]of LIST){if(m.a<1||m.emit>1||(geo.n<6000&&(Math.abs(M[12]-ctr[0])>17||Math.abs(M[14]-ctr[2])>17)))continue;gl.uniformMatrix4fv(SHADOW.u.uM,false,M);attribs(geo,false);gl.drawArrays(gl.TRIANGLES,0,geo.n);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...env.fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.bindTexture(gl.TEXTURE_2D,shTex);gl.activeTexture(gl.TEXTURE0);
  if(env.outdoor){const t=Math.tan(fov/2);gl.useProgram(SKY.p);const s=SKY.u;gl.uniform3fv(s.uF,f);gl.uniform3f(s.uR,r[0]*t*as,r[1]*t*as,r[2]*t*as);gl.uniform3f(s.uU,up[0]*t,up[1]*t,up[2]*t);
    gl.uniform3fv(s.uTop,env.top);gl.uniform3fv(s.uHor,env.hor);gl.uniform3fv(s.uMoon,norm([.6,.35,.7]));attribs(quad,false);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,6);gl.depthMask(true);}
  gl.useProgram(MAIN.p);const m=MAIN.u;lastTex=null;
  gl.uniform1i(m.uT,0);gl.uniform1i(m.uSh,1);gl.uniformMatrix4fv(m.uVP,false,vp);gl.uniformMatrix4fv(m.uL,false,lp);
  gl.uniform3fv(m.uEye,eye);gl.uniform3fv(m.uSun,sun);gl.uniform3fv(m.uSunC,env.sunC);gl.uniform3fv(m.uSky,env.sky);gl.uniform3fv(m.uGnd,env.gnd);gl.uniform3fv(m.uFog,env.fog);gl.uniform1f(m.uFogD,env.fogD);
  gl.uniform3fv(m.uFD,f);gl.uniform1f(m.uFlash,flash);gl.uniform1f(m.uShOn,1);
  const near=lights.map(l=>[l,Math.hypot(...sub(l[0],ctr))]).sort((a,b)=>a[1]-b[1]).slice(0,6).map(a=>a[0]);while(near.length<6)near.push([[0,-99,0],[0,0,0]]);
  gl.uniform3fv(m.uPP,near.flatMap(l=>l[0]));gl.uniform3fv(m.uPC,near.flatMap(l=>l[1]));
  const clear=[];for(const it of LIST)if(it[2].a<1)clear.push(it);else item(it);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);clear.forEach(item);gl.depthMask(true);gl.disable(gl.BLEND);
  if(VLIST.length){gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(m.uShOn,0);VLIST.forEach(item);}
  LIST=[];VLIST=[];
}
