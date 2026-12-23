// Toon render hattı: MRT (renk + normal/kimlik) -> mürekkep konturu -> FX -> alt kare birikimi (hareket bulanıklığı + DOF + AA) -> final
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
const _q = new URLSearchParams(location.search);
export const W = +(_q.get('w') || 1920), H = +(_q.get('h') || 1080); // ikisi de 4'e tam bölünmeli
export const V3 = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const hex = h => new THREE.Color(h);
const NL = 8;
const dummy = new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1); dummy.needsUpdate = true; const blank = new THREE.DataTexture(new Uint8Array([0,0,0,0]),1,1); blank.needsUpdate = true;
const NS = 512, detay = (() => { // döşenebilir çok katmanlı doku: prosedürel gürültüden hem hızlı hem daha ayrıntılı
  const h = (x, y, p, s) => { const v = Math.sin(((x % p + p) % p) * 127.1 + ((y % p + p) % p) * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const vn = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = h(i, j, p, s), b = h(i + 1, j, p, s), c = h(i, j + 1, p, s), d = h(i + 1, j + 1, p, s); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; };
  const fb = (u, v, p, o, s, k = .5) => { let r = 0, a = 1, t = 0; for (let i = 0; i < o; i++) { r += a * vn(u * p, v * p, p, s + i); t += a; a *= k; p *= 2; } return r / t; };
  const D = new Uint8Array(NS * NS * 4); for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) { const u = x / NS, v = y / NS, k = (y * NS + x) * 4; const w = fb(u, v, 4, 3, 40), a = fb(u, v, 6, 5, 1, .52), g = fb(u, v, 48, 3, 9, .75), c = 1 - Math.abs(fb(u + w * .12, v + w * .1, 8, 4, 21) * 2 - 1) * 5, q = h(x >> 1, y >> 1, NS, 77);
    D[k] = Math.max(0, Math.min(255, (a - .5) * 1.7 * 255 + 128)); D[k + 1] = Math.max(0, Math.min(255, (g - .5) * 2.0 * 255 + 128)); D[k + 2] = Math.max(0, c) * 255; D[k + 3] = q > .985 ? 255 * (.5 + .5 * h(x >> 1, y >> 1, NS, 5)) : 0; }
  const t = new THREE.DataTexture(D, NS, NS); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
export const G = { uDet:{value:detay}, uNL:{value:0},
  uKeyDir:{value:V3(-.5,.9,.4).normalize()}, uKey:{value:hex('#b9c6ff')}, uAmb:{value:hex('#6a66a8')},
  uRim:{value:hex('#7f9cff')}, uRimK:{value:.35},
  uFog:{value:hex('#232a5c')}, uFogD:{value:.018},
  uPL:{value:Array.from({length:NL},()=>new THREE.Vector4(0,-99,0,1))}, uPC:{value:Array.from({length:NL},()=>V3())},
  uShadow:{value:dummy}, uShadowM:{value:new THREE.Matrix4()}, uShadowOn:{value:1}, uPass:{value:0}, uTime:{value:0},
};
export function setLights(list){ G.uNL.value=Math.min(NL,list.length); for(let i=0;i<NL;i++){ const l=list[i]; if(l){ G.uPL.value[i].set(l.p[0],l.p[1],l.p[2],l.r); const c=hex(l.c); const k=l.k??1; G.uPC.value[i].set(c.r*k,c.g*k,c.b*k);} else { G.uPC.value[i].set(0,0,0); G.uPL.value[i].set(0,-999,0,1);} } }

const VS = `
uniform float uIdBase,uIdMode; uniform vec4 uUvT;
varying vec3 vO; varying vec3 vN; varying vec3 vNO; varying vec3 vWp; varying vec2 vUv2; varying float vSeed; varying vec3 vCol; flat varying float vId;
#ifdef CUT
attribute float aCut; varying float vCut;
#endif
void main(){
  vec4 p = vec4(position,1.); vec3 n = normal; vO = position; vNO = normal; vUv2 = uv*uUvT.xy+uUvT.zw; vSeed = 0.; vCol = vec3(1.);
  #ifdef USE_COLOR
   vCol *= color;
  #endif
  float idd = 0.;
  #ifdef USE_INSTANCING
   p = instanceMatrix*p; n = mat3(instanceMatrix)*n; vSeed = float(gl_InstanceID)*.6180339; idd = float(gl_InstanceID)*37.;
   #ifdef USE_INSTANCING_COLOR
    vCol *= instanceColor.rgb;
   #endif
  #endif
  #ifdef CUT
   vCut = aCut;
  #endif
  vec4 w = modelMatrix*p; vWp = w.xyz; vN = normalize(mat3(modelMatrix)*n);
  vId = uIdMode>1.5 ? 2040. : 1. + mod(uIdBase*53. + (uIdMode>.5?0.:idd), 1999.);
  gl_Position = projectionMatrix*viewMatrix*w;
}`;
const FS = `
precision highp float; precision highp sampler2DShadow;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN;
varying vec3 vO; varying vec3 vN; varying vec3 vNO; varying vec3 vWp; varying vec2 vUv2; varying float vSeed; varying vec3 vCol; flat varying float vId;
#ifdef CUT
varying float vCut;
#endif
uniform vec3 uColor, uShade, uEmi; uniform float uPaint, uPaintS, uEmiK, uRimM, uCrease, uGloss, uFlat; uniform sampler2D uMap; uniform int uMapMode; uniform vec4 uDecal; uniform vec4 uBand; uniform vec3 uBandC; uniform float uOp;
uniform vec3 uKeyDir,uKey,uAmb,uRim,uFog; uniform float uRimK,uFogD,uPass,uShadowOn,uTime; uniform vec4 uPL[${NL}]; uniform vec3 uPC[${NL}];
uniform sampler2D uShadow,uDet; uniform mat4 uShadowM; uniform int uNL; uniform vec4 uTex; uniform vec3 uTexC;
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float shadow(vec3 wp, vec3 n){
  vec4 s=uShadowM*vec4(wp+n*.03,1.); vec3 c=s.xyz/s.w*.5+.5; if(uShadowOn<.5||c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.) return 1.;
  float r=0.; vec2 px=1./vec2(textureSize(uShadow,0));
  r+=step(c.z-.0014,textureLod(uShadow,c.xy,0.).r); r+=step(c.z-.0014,textureLod(uShadow,c.xy+vec2(1.2,.5)*px,0.).r); r+=step(c.z-.0014,textureLod(uShadow,c.xy+vec2(-.5,1.2)*px,0.).r); r+=step(c.z-.0014,textureLod(uShadow,c.xy+vec2(-1.2,-.5)*px,0.).r); r+=step(c.z-.0014,textureLod(uShadow,c.xy+vec2(.5,-1.2)*px,0.).r);
  return smoothstep(.2,.8,r/5.);
}
void main(){
  vec3 base=uColor*vCol; float dark=0.;
  if(uBand.x>0.){
    float ax = uBand.w<.5?vO.y:(uBand.w<1.5?vO.x:vO.z); vec2 q = uBand.w<.5?vO.xz:(uBand.w<1.5?vO.yz:vO.xy);
    float a=atan(q.y,q.x); float v=ax*uBand.x+ sin(a+vSeed*6.)*uBand.y + (vn(vO*uBand.z+vSeed*9.)-.5)*.9;
    #ifdef CUT
     if(ax + (a/6.2832)/uBand.x > vCut) discard;
    #endif
    float f=fract(v), id=floor(v); float w=fwidth(v)*1.2; float ln=smoothstep(.10+w,.02,f)+smoothstep(.95-w,1.,f)*.6;
    base*= .90+.16*h3(vec3(id,vSeed,2.)); base=mix(base,uBandC,clamp(ln,0.,1.)*.85*smoothstep(1.2,.25,w)); base*=mix(1.,.86,smoothstep(.55,.95,f));
  }
  #ifdef CUT
  else { if(vO.y>vCut) discard; }
  #endif
  if(uPass>.5){ oC=vec4(1.); oN=vec4(0.); return; }
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 V=normalize(cameraPosition-vWp);
  float alphaDecal=0., glint=0.;
  if(uMapMode==1){ vec4 m=texture(uMap,vUv2); base=mix(base,base*m.rgb,m.a); }
  if(uMapMode==3){ vec4 m=texture(uMap,vUv2); base=mix(base,m.rgb,m.a); }
  if(uMapMode==2 && vNO.z>.05){ vec2 uv=(vO.xy-uDecal.xy)/uDecal.zw+.5; if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){ vec4 m=texture(uMap,uv); if(m.a>0.002) base=mix(base,m.rgb/max(m.a,.001),m.a); alphaDecal=m.a; } }
  // boya dokusu: iri lekeler + fırça izi
  vec3 pp=vO*uPaintS*.16+vSeed*1.3; vec3 bw=pow(abs(normalize(vNO)),vec3(4.)); bw/=bw.x+bw.y+bw.z;
  vec4 dt=texture(uDet,pp.zy)*bw.x+texture(uDet,pp.xz)*bw.y+texture(uDet,pp.xy)*bw.z; float pn=.08+dt.r;
  // uTex: x ince tane, y catlak/katman, z parilti, w kabartma; ikinci olcekte ornek alir
  if(uTex.x+uTex.y+uTex.z+uTex.w>0.){ vec3 p2=pp*3.7+.37; vec4 d2=texture(uDet,p2.zy)*bw.x+texture(uDet,p2.xz)*bw.y+texture(uDet,p2.xy)*bw.z;
    base*=1.+uTex.x*(d2.g-.5+.6*(dt.g-.5))*(1.-alphaDecal*.6); base=mix(base,uTexC,uTex.y*clamp(dt.b*.7+d2.b*.5,0.,1.));
    if(uTex.w>0.){ vec3 gr=vec3(dFdx(vWp).x,0.,0.); float hh=d2.r*.6+dt.r; vec3 dx=dFdx(vWp),dy=dFdy(vWp); float hx=dFdx(hh),hy=dFdy(hh); vec3 r1=cross(dy,n),r2=cross(n,dx); float de=dot(dx,r1); n=normalize(abs(de)*n-uTex.w*.05*sign(de)*(hx*r1+hy*r2)); }
    glint=uTex.z*d2.a*smoothstep(.35,.9,fract(dot(V,vec3(7.1,9.3,5.7))+d2.a*9.)); }
  base*=1.+uPaint*(pn-.58)*(1.-alphaDecal*.8);
  float ndl=dot(n,uKeyDir); float sh=shadow(vWp,n); float lit=smoothstep(-.03,.05,ndl+ (pn-.55)*.10)*sh;
  vec3 L=uAmb*(.86+.2*n.y)*uShade + uKey*lit*(.86+.14*smoothstep(0.,1.,ndl));
  for(int i=0;i<uNL;i++){ vec3 d=uPL[i].xyz-vWp; float l=length(d); float at=clamp(1.-l/uPL[i].w,0.,1.); at*=at; float nl=dot(n,d/l); L+=uPC[i]*at*(smoothstep(-.12,.10,nl)*.75+.25*max(nl,0.)+.08); }
  L=mix(L,vec3(1.),uFlat);
  vec3 c=base*L; 
  float fr=1.-max(dot(n,V),0.); c+=uRim*uRimK*uRimM*smoothstep(.62,.78,fr)*(.35+.65*smoothstep(-.2,.5,ndl))*(base*.6+.25);
  if(uGloss>0.){ vec3 h=normalize(V+uKeyDir); c+=uGloss*smoothstep(.955,.975,dot(n,h))*vec3(1.,.97,.9); vec3 r=reflect(-V,n); c+=uGloss*.35*smoothstep(.25,.3,sin(r.y*9.+r.x*3.))*(base*.8); }
  c+=glint*L*1.6; c+=uEmi*uEmiK;
  float dist=length(cameraPosition-vWp); float fg=1.-exp(-pow(dist*uFogD,1.6)); c=mix(c,uFog,fg*(1.-.75*clamp(uEmiK,0.,1.)));
  oC=vec4(c,fg); oN=vec4(n,uCrease>.5?vId:-vId);
}`;
let idc=1;
export function toon(o={}){
  const m=new THREE.ShaderMaterial({ glslVersion:THREE.GLSL3, vertexShader:VS.replace(/varying/g,'out').replace(/flat out/g,'flat out').replace(/attribute/g,'in'), fragmentShader:FS.replace(/varying/g,'in'),
    side:o.side??THREE.FrontSide, vertexColors:!!o.vc, defines:o.cut?{CUT:1}:{},
    uniforms:{ ...G, uIdBase:{value:idc++}, uIdMode:{value:o.idm??0}, uColor:{value:hex(o.color??'#ffffff')}, uShade:{value:o.lift?V3(...o.lift):o.shade?hex(o.shade):V3(1,1,1)}, uEmi:{value:hex(o.emi??'#000000')}, uEmiK:{value:o.emiK??(o.emi?1:0)},
      uTex:{value:new THREE.Vector4(...(o.tex??[0,0,0,0]))}, uTexC:{value:hex(o.texC??'#33241f')}, uPaint:{value:o.paint??.22}, uPaintS:{value:o.ps??5}, uRimM:{value:o.rim??1}, uCrease:{value:o.crease===false?0:1}, uGloss:{value:o.gloss??0}, uFlat:{value:o.flat??0}, uOp:{value:1},
      uMap:{value:o.map??dummy}, uMapMode:{value:o.map?(o.mode??1):0}, uDecal:{value:new THREE.Vector4(...(o.decal??[0,0,1,1]))}, uUvT:{value:new THREE.Vector4(...(o.uvt??[1,1,0,0]))},
      uBand:{value:new THREE.Vector4(...(o.band??[0,0,0,0]))}, uBandC:{value:hex(o.bandC??'#6b5647')} } });
  return m;
}
// FX: konturdan sonra çizilen ışık/duman/parlama kartları
const FXV=`uniform vec4 uUvT; out vec2 vU; out vec3 vC; out float vA; 
#ifdef USE_INSTANCING
in vec4 aFx;
#endif
void main(){ vU=uv; vC=vec3(1.); vA=1.; vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
 vC=aFx.rgb; vA=aFx.a; p=instanceMatrix*p;
#endif
 gl_Position=projectionMatrix*modelViewMatrix*p; }`;
const FXF=`precision highp float; layout(location=0) out vec4 o; in vec2 vU; in vec3 vC; in float vA; uniform sampler2D uMap,tDepth; uniform vec3 uColor; uniform float uOp,uAdd,uKind,uSoft,uNear,uFar; uniform vec2 uRes;
float lz(float d){ return uNear*uFar/(uFar-d*(uFar-uNear)); }
void main(){ float a=1.; vec3 c=uColor*vC; vec2 q=vU*2.-1.; float r=length(q);
 if(uKind<.5){ a=pow(max(1.-r,0.),2.2);} else if(uKind<1.5){ vec4 m=texture(uMap,vU); a=m.a; c*=m.rgb; }
 else if(uKind<2.5){ a=(1.-smoothstep(.2,1.,vU.y))*smoothstep(0.,.06,vU.y+.06)*(1.-pow(abs(q.x),3.)); } else if(uKind<3.5){ a=1.-smoothstep(.82,.98,r);} else if(uKind<4.5){ float s=max(0.,1.-abs(q.x)*14.*(1.+abs(q.y)*0.))*pow(1.-abs(q.y),1.5)+max(0.,1.-abs(q.y)*14.)*pow(1.-abs(q.x),1.5); a=min(1.,s+pow(max(1.-r*2.6,0.),2.)); }
 else if(uKind<5.5){ a=1.-smoothstep(.3,1.,r); } else { a=smoothstep(.80,.86,r)*(1.-smoothstep(.93,.99,r))*step(.35,abs(q.x)); }
 float ds=lz(texture(tDepth,gl_FragCoord.xy/uRes).r), dz=lz(gl_FragCoord.z); a*=clamp((ds-dz)/uSoft,0.,1.);
 a*=uOp*vA; if(a<.002) discard; o=vec4(c*a, uAdd>.5?0.:a); }`;
export const FXG={tDepth:{value:null},uRes:{value:new THREE.Vector2(W,H)},uNear:{value:.05},uFar:{value:200}};
export const KIND={glow:0,map:1,shaft:2,disc:3,star:4,soft:5,ring:6};
export function fx(o={}){ return new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:FXV,fragmentShader:FXF,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,
  blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,
  uniforms:{...FXG,uMap:{value:o.map??dummy},uColor:{value:hex(o.color??'#ffffff')},uOp:{value:o.op??1},uAdd:{value:o.add===false?0:1},uKind:{value:KIND[o.kind??'glow']},uSoft:{value:o.soft??.15},uUvT:{value:new THREE.Vector4(1,1,0,0)}}}); }

const QV=`out vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)); const qs=new THREE.Scene(); qs.add(quad); quad.frustumCulled=false; const qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const qm=(fs,u,x={})=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:QV,fragmentShader:'precision highp float; in vec2 vU; layout(location=0) out vec4 o;\n'+fs,uniforms:u,depthTest:false,depthWrite:false,...x});

export class Pipeline{
  constructor(canvas){
    const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'}); r.setPixelRatio(1); r.setSize(W,H,false); r.outputColorSpace=THREE.LinearSRGBColorSpace; r.autoClear=false; r.toneMapping=THREE.NoToneMapping;
    const gl=r.getContext(); gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_float_blend'); gl.getExtension('OES_texture_float_linear');
    const hf={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
    this.g=new THREE.WebGLRenderTarget(W,H,{count:2,type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthTexture:new THREE.DepthTexture(W,H,THREE.FloatType)});
    this.ink=new THREE.WebGLRenderTarget(W,H,hf); this.acc=new THREE.WebGLRenderTarget(W,H,{...hf,type:THREE.FloatType});
    this.b1=new THREE.WebGLRenderTarget(W/4,H/4,hf); this.b2=new THREE.WebGLRenderTarget(W/4,H/4,hf); this.out=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false});
    const SM=2048; this.sm=new THREE.WebGLRenderTarget(SM,SM,{depthTexture:new THREE.DepthTexture(SM,SM,THREE.FloatType),minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}); this.sc=new THREE.OrthographicCamera(-10,10,10,-10,.1,80);
    FXG.tDepth.value=this.g.depthTexture;
    this.mInk=qm(`uniform sampler2D tC,tN,tD; uniform float uN,uF,uR,uFar0,uFar1; uniform vec3 uInk;
     float lz(float d){ return uN*uF/(uF-d*(uF-uN)); }
     void main(){ vec2 px=1./vec2(${W}.,${H}.); vec4 c=texture(tC,vU); vec4 n=texture(tN,vU); float d=lz(texture(tD,vU).r); float e=0., dm=d, fg=c.a;
      float r0=uR*mix(1.,.42,smoothstep(uFar0,uFar1,d));
      for(int i=0;i<8;i++){ float a=float(i)*.7853982+.3; vec2 q=vU+vec2(cos(a),sin(a))*px*r0; vec4 m=texture(tN,q); if(abs(n.a)>2030.||abs(m.a)>2030.) continue; float dd=lz(texture(tD,q).r);
        if(abs(abs(m.a)-abs(n.a))>.5){ e=1.; if(dd<dm){dm=dd; fg=texture(tC,q).a;} }
        else { if(n.a>0.&&dot(m.xyz,n.xyz)<.62) e=max(e,.92); float k=abs(dd-d)/d; float g=max(.05,abs(n.z)); if(k>.10) e=max(e,1.); } }
      float fade=(1.-fg)*(1.-.45*smoothstep(uFar0,uFar1*1.6,dm)); o=vec4(mix(c.rgb,uInk,e*fade),1.); }`,
      {tC:{value:this.g.textures[0]},tN:{value:this.g.textures[1]},tD:{value:this.g.depthTexture},uN:{value:.05},uF:{value:200},uR:{value:1.75},uFar0:{value:6},uFar1:{value:34},uInk:{value:hex('#1b1428')}});
    this.mAdd=qm(`uniform sampler2D t; uniform float w; void main(){ o=vec4(clamp(texture(t,vU).rgb,0.,3.)*w,w); }`,{t:{value:this.ink.texture},w:{value:1}},{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
    this.mBr=qm(`uniform sampler2D t; void main(){ vec3 s=vec3(0.); vec2 p=1./vec2(${W}.,${H}.); for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++) s+=texture(t,vU+(vec2(i,j)-.5)*p).rgb; s/=16.; float l=max(s.r,max(s.g,s.b)); o=vec4(s*smoothstep(.92,1.5,l),1.); }`,{t:{value:this.acc.texture}});
    this.mBl=qm(`uniform sampler2D t; uniform vec2 d; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-14;i<=14;i++){ float k=exp(-float(i*i)/70.); s+=texture(t,vU+d*float(i)).rgb*k; w+=k; } o=vec4(s/w,1.); }`,{t:{value:null},d:{value:new THREE.Vector2()}});
    this.mFin=qm(`uniform sampler2D t,tB,tO; uniform float uVig,uBloom,uFlash,uLines,uLT,uSat,uBlack,uIris; uniform vec3 uTint,uFlashC; uniform vec2 uLC;
     float h(float x){ return fract(sin(x*127.1)*43758.5453); }
     void main(){ vec3 c=texture(t,vU).rgb+texture(tB,vU).rgb*uBloom; vec2 q=vU-.5; 
      c=c*uTint; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uSat); c=c/(1.+max(c-.82,0.)*.75); c=mix(c,c*c*(3.-2.*c),.22);
      if(uLines>0.){ vec2 p=(vU-uLC)*vec2(${W}./${H}.,1.); float a=atan(p.y,p.x)/6.2832+.5; float r=length(p); float s=0.; for(int k=0;k<2;k++){ float n=k==0?150.:90.; float ce=floor(a*n); float rn=h(ce+floor(uLT*24.)*7.+float(k)*31.); float f=abs(fract(a*n)-.5)*2.; float len=.42+.5*h(ce*3.1+float(k)); s+=step(.80,rn)*smoothstep(.55*smoothstep(len,1.1,r)+.02,0.,f)*smoothstep(len,len+.25,r);} c=mix(c,vec3(.95,.97,1.),clamp(s,0.,1.)*uLines*.55); }
      c*=1.-uVig*smoothstep(.32,.95,length(q*vec2(1.25,1.1))); c=mix(c,uFlashC,uFlash); c*=1.-uBlack;
      vec4 ov=texture(tO,vU); c=c*(1.-ov.a)+ov.rgb; { float ir=length((vU-uLC)*vec2(${W}./${H}.,1.)); c=mix(c,vec3(.02,.015,.03),smoothstep(uIris-.004,uIris+.004,ir)); } 
      float g=h(dot(floor(vU*vec2(${W}.,${H}.)),vec2(.0713,.371))+fract(uLT)*3.)-.5; o=vec4(clamp(c+g*.008,0.,1.),1.); }`,
      {t:{value:this.acc.texture},tB:{value:this.b1.texture},tO:{value:blank},uVig:{value:.38},uBloom:{value:.42},uFlash:{value:0},uFlashC:{value:V3(1,1,1)},uLines:{value:0},uLT:{value:0},uLC:{value:new THREE.Vector2(.5,.5)},uSat:{value:1.06},uTint:{value:V3(1,1,1)},uBlack:{value:0},uIris:{value:9}});
  }
  q(m,t,clear=false){ quad.material=m; this.r.setRenderTarget(t); if(clear){this.r.setClearColor(0,0);this.r.clear(true,false,false);} this.r.render(qs,qc); }
  shadow(scene,center,ext){ const d=G.uKeyDir.value; this.sc.left=-ext;this.sc.right=ext;this.sc.top=ext;this.sc.bottom=-ext;this.sc.near=.1;this.sc.far=80; this.sc.position.copy(center).addScaledVector(d,38); this.sc.up.set(0,1,0); if(Math.abs(d.y)>.98)this.sc.up.set(0,0,1); this.sc.lookAt(center); this.sc.updateProjectionMatrix(); this.sc.updateMatrixWorld(true);
    G.uShadow.value=dummy; G.uPass.value=1; this.r.setRenderTarget(this.sm); this.r.setClearColor(0xffffff,1); this.r.clear(true,true,false); this.r.render(scene,this.sc); G.uPass.value=0; G.uShadow.value=this.sm.depthTexture; G.uShadowM.value.multiplyMatrices(this.sc.projectionMatrix,this.sc.matrixWorldInverse); }
  // step(i,n,frac): sahneyi alt kare zamanına kurar, {cam,focus,aperture,bg} döndürür
  frame({scene,fxScene,n,step,shadowC,shadowE}){
    const r=this.r; const halt=(i,b)=>{let f=1,x=0;i++;while(i>0){f/=b;x+=f*(i%b);i=Math.floor(i/b);}return x;};
    r.setRenderTarget(this.acc); r.setClearColor(0,0); r.clear(true,false,false);
    for(let i=0;i<n;i++){
      const s=step(i,n,(i+.5)/n); const cam=s.cam; scene.updateMatrixWorld(); if(i===0) this.shadow(scene,shadowC,shadowE);
      cam.near=.05; cam.far=200; cam.aspect=W/H; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      const jx=halt(i,2)-.5, jy=halt(i,3)-.5; const e=cam.projectionMatrix.elements; e[8]-=jx*2/W; e[9]-=jy*2/H;
      if(s.ap>0){ const k=(i*7)%n; const rr=Math.sqrt((k+.5)/n)*s.ap, th=k*2.399963; const dx=Math.cos(th)*rr, dy=Math.sin(th)*rr; const X=V3().setFromMatrixColumn(cam.matrixWorld,0), Y=V3().setFromMatrixColumn(cam.matrixWorld,1); cam.position.addScaledVector(X,dx).addScaledVector(Y,dy); cam.updateMatrixWorld(true); e[8]-=e[0]*dx/s.focus; e[9]-=e[5]*dy/s.focus; }
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
      r.setRenderTarget(this.g); r.setClearColor(G.uFog.value,1); r.clear(true,true,false); r.render(scene,cam);
      this.q(this.mInk,this.ink); r.setRenderTarget(this.ink); r.render(fxScene,cam);
      this.mAdd.uniforms.w.value=1/n; this.q(this.mAdd,this.acc);
    }
    this.q(this.mBr,this.b1); for(let k=0;k<2;k++){ this.mBl.uniforms.t.value=this.b1.texture; this.mBl.uniforms.d.value.set(1/(W/4),0); this.q(this.mBl,this.b2); this.mBl.uniforms.t.value=this.b2.texture; this.mBl.uniforms.d.value.set(0,1/(H/4)); this.q(this.mBl,this.b1); }
    this.q(this.mFin,this.out); 
  }
  read(buf){ this.r.readRenderTargetPixels(this.out,0,0,W,H,buf); }
}
