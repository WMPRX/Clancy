// Toon render hattı: MRT (renk + normal/kimlik) -> mürekkep konturu -> FX -> alt kare birikimi (hareket bulanıklığı + DOF + AA) -> final
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
const _q = new URLSearchParams(location.search);
export const W = +(_q.get('w') || 1920), H = +(_q.get('h') || 1080); // ikisi de 4'e tam bölünmeli
export const V3 = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const hex = h => new THREE.Color(h);
const NL = 8;
const NLv = { value: 0 };
const dummy = new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1); dummy.needsUpdate = true; const blank = new THREE.DataTexture(new Uint8Array([0,0,0,0]),1,1); blank.needsUpdate = true;
export const G = {
  uKeyDir:{value:V3(-.5,.9,.4).normalize()}, uKey:{value:hex('#b9c6ff')}, uAmb:{value:hex('#6a66a8')},
  uRim:{value:hex('#7f9cff')}, uRimK:{value:.35},
  uFog:{value:hex('#232a5c')}, uFogD:{value:.018},
  uPL:{value:Array.from({length:NL},()=>new THREE.Vector4(0,-99,0,1))}, uPC:{value:Array.from({length:NL},()=>V3())},
  uShadow:{value:null}, uShadowM:{value:new THREE.Matrix4()}, uShPx:{value:1/2048}, uTime:{value:0}, uNPL:NLv, uFogY:{value:1},
};
export function setLights(list){ const L=list.filter(Boolean).slice(0,NL); NLv.value=L.length; L.forEach((l,i)=>{ G.uPL.value[i].set(l.p[0],l.p[1],l.p[2],l.r); const c=hex(l.c), k=l.k??1; G.uPC.value[i].set(c.r*k,c.g*k,c.b*k); }); }

const VS = `
uniform float uIdBase,uIdMode; uniform vec4 uUvT;
varying vec3 vO; varying vec3 vN; varying vec3 vNO; varying vec3 vWp; varying vec2 vUv2; varying float vSeed; varying vec3 vCol; flat varying float vId;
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
  vec4 w = modelMatrix*p; vWp = w.xyz; vN = normalize(mat3(modelMatrix)*n);
  vId = uIdMode>1.5 ? 2040. : 1. + mod(uIdBase*53. + (uIdMode>.5?0.:idd), 1999.);
  gl_Position = projectionMatrix*viewMatrix*w;
}`;
// Boya dokusu tek bir döşenebilir 3B gürültü dokusundan okunur (R: iri+orta leke, G: düz gürültü). Piksel başına 24 karma yerine 3 okuma.
const NOISE = (() => {
  const N = 64, P = 16, d = new Uint8Array(N * N * N * 2), h = (x, y, z, s) => { const q = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s * 19.19) * 43758.5453; return q - Math.floor(q); };
  const vn = (x, y, z, per, s) => { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let fx = x - xi, fy = y - yi, fz = z - zi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz); const g = (i, j, k) => h((xi + i) % per, (yi + j) % per, (zi + k) % per, s), l = (a, b, t) => a + (b - a) * t; return l(l(l(g(0, 0, 0), g(1, 0, 0), fx), l(g(0, 1, 0), g(1, 1, 0), fx), fy), l(l(g(0, 0, 1), g(1, 0, 1), fx), l(g(0, 1, 1), g(1, 1, 1), fx), fy), fz); };
  for (let k = 0, i = 0; k < N; k++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++, i += 2) { const x = l / N * P, y = j / N * P, z = k / N * P; d[i] = 255 * (.67 * vn(x, y, z, P, 1) + .33 * vn(x * 2, y * 2, z * 2, P * 2, 2)); d[i + 1] = 255 * vn(x, y, z, P, 3); }
  const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapNearestFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; return t;
})();
G.uNoise = { value: NOISE };
const FS = `
precision highp float; precision highp sampler3D; precision highp sampler2DShadow;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN;
varying vec3 vO; varying vec3 vN; varying vec3 vNO; varying vec3 vWp; varying vec2 vUv2; varying float vSeed; varying vec3 vCol; flat varying float vId;
uniform vec3 uColor, uShade, uEmi; uniform float uFogM, uPaint, uPaintS, uEmiK, uRimM, uCrease, uGloss, uFlat;
uniform vec3 uKeyDir,uKey,uAmb,uRim,uFog; uniform float uRimK,uFogD,uTime; uniform vec4 uPL[${NL}]; uniform vec3 uPC[${NL}]; uniform int uNPL; uniform float uFogY;
uniform sampler2DShadow uShadow; uniform mat4 uShadowM; uniform float uShPx; uniform sampler3D uNoise;
#if MAPMODE>0
uniform sampler2D uMap; uniform vec4 uDecal;
#endif
#ifdef SU
uniform float uSuK; uniform vec4 uGir;
#endif
float shadow(vec3 wp, vec3 n){
  vec3 c=(uShadowM*vec4(wp+n*.035,1.)).xyz*.5+.5; if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.) return 1.; c.z-=.0010; float e=uShPx;
  float r=texture(uShadow,c+vec3(-e*.4,-e,0.))+texture(uShadow,c+vec3(e,-e*.4,0.))+texture(uShadow,c+vec3(e*.4,e,0.))+texture(uShadow,c+vec3(-e,e*.4,0.));
  return smoothstep(.2,.8,r*.25);
}
vec2 octE(vec3 n){ n/=(abs(n.x)+abs(n.y)+abs(n.z)); return n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.); }
void main(){
  vec3 base=uColor*vCol; vec3 vd=cameraPosition-vWp; float dist=length(vd); vec3 V=vd/dist;
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float ad=0.;
  #if MAPMODE==1
   { vec4 m=texture(uMap,vUv2); base=mix(base,base*m.rgb,m.a); }
  #elif MAPMODE==3
   { vec4 m=texture(uMap,vUv2); base=mix(base,m.rgb,m.a); }
  #elif MAPMODE==2
   { vec2 uv=(vO.xy-uDecal.xy)/uDecal.zw+.5; vec4 m=texture(uMap,uv); float k=step(.05,vNO.z)*step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.); m*=k; base=base*(1.-m.a)+m.rgb; ad=m.a; }
  #endif
  // boya: iri lekeler + fırça izi + ince tuval dokusu
  vec3 pp=vO*uPaintS+vSeed*13.; vec2 bb=texture(uNoise,pp*.0625).rg; float b0=bb.x, b2=bb.y, b1=texture(uNoise,vec3(pp.x*9.,pp.y*1.3,pp.z*9.)*.0625).g;
  float pn=b0*.9+b1*.27; base*=1.+uPaint*(pn-.60+(b2-.5)*.34)*(1.-ad*.8);
  #ifdef SU
   { // deniz: hareketli açık renk çizgiler
     vec3 q=vec3(vWp.x*.16+uTime*.035,uTime*.05,vWp.z*.34); float a=texture(uNoise,q).r, b=texture(uNoise,q.zyx*1.7+vec3(.3,uTime*.03,.1)).r; float w=abs(a-b); float f=smoothstep(.085,.0,w)*uSuK*smoothstep(60.,8.,dist); base+=f*vec3(.10,.16,.20);
     if(uGir.w>.01){ vec2 d=vWp.xz-uGir.xy; float r=length(d), k=min(1.,uGir.w*.6), e=exp(-r*r/(uGir.z*uGir.z)), an=atan(d.y,d.x), sp=sin(an*4.+log(r+.2)*9.+uTime*7.+(b2-.5)*2.), s2=sin(an*7.+log(r+.2)*13.+uTime*9.+(b1-.5)*4.); base*=1.-.72*k*e*e; float ln=smoothstep(.62,.80,sp)+.6*smoothstep(.80,.92,s2); base+=ln*smoothstep(.03,.22,e)*k*vec3(.30,.40,.46); } }
  #endif
  float ndl=dot(n,uKeyDir); float sh=shadow(vWp,n); float lit=smoothstep(-.03,.05,ndl+(pn-.58)*.10)*sh;
  vec3 L=uAmb*(.86+.2*n.y)*uShade+uKey*lit*(.86+.14*smoothstep(0.,1.,ndl));
  for(int i=0;i<uNPL;i++){ vec3 d=uPL[i].xyz-vWp; float l=length(d); float at=clamp(1.-l/uPL[i].w,0.,1.); at*=at; float nl=dot(n,d)/l; L+=uPC[i]*at*(smoothstep(-.12,.10,nl)*.75+.25*max(nl,0.)+.08); }
  L=mix(L,vec3(1.),uFlat); vec3 c=base*L;
  float fr=1.-max(dot(n,V),0.); c+=uRim*uRimK*uRimM*smoothstep(.62,.78,fr)*(.35+.65*smoothstep(-.2,.5,ndl))*(base*.6+.25);
  #ifdef GLOSS
   { vec3 h=normalize(V+uKeyDir); c+=uGloss*smoothstep(.955,.975,dot(n,h))*vec3(1.,.97,.9); vec3 r=reflect(-V,n); c+=uGloss*.35*smoothstep(.25,.3,sin(r.y*9.+r.x*3.))*(base*.8); }
  #endif
  c+=uEmi*uEmiK;
  float x=dist*uFogD; float fg=(1.-exp(-x*sqrt(x)*uFogY))*uFogM; c=mix(c,uFog,fg*(1.-.75*clamp(uEmiK,0.,1.)));
  oC=vec4(c,fg); oN=vec4(octE(n),uCrease>.5?vId:-vId,dist);
}`;
let idc=1;
export function toon(o={}){
  const mm=o.map?(o.mode??1):0, def={MAPMODE:mm}; if(o.gloss) def.GLOSS=1; if(o.su) def.SU=1;
  return new THREE.ShaderMaterial({ glslVersion:THREE.GLSL3, vertexShader:VS.replace(/varying/g,'out'), fragmentShader:FS.replace(/varying/g,'in'), side:o.side??THREE.FrontSide, vertexColors:!!o.vc, defines:def,
    uniforms:{ ...G, uIdBase:{value:idc++}, uIdMode:{value:o.idm??0}, uColor:{value:hex(o.color??'#ffffff')}, uShade:{value:o.lift?V3(...o.lift):o.shade?hex(o.shade):V3(1,1,1)}, uFogM:{value:o.sis??1}, uEmi:{value:hex(o.emi??'#000000')}, uEmiK:{value:o.emiK??(o.emi?1:0)},
      uPaint:{value:o.paint??.22}, uPaintS:{value:o.ps??5}, uRimM:{value:o.rim??1}, uCrease:{value:o.crease===false?0:1}, uGloss:{value:o.gloss??0}, uFlat:{value:o.flat??0}, uSuK:{value:o.su??0}, uGir:{value:new THREE.Vector4(0,0,1,0)},
      uMap:{value:o.map??dummy}, uDecal:{value:new THREE.Vector4(...(o.decal??[0,0,1,1]))}, uUvT:{value:new THREE.Vector4(...(o.uvt??[1,1,0,0]))} } });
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
 float ds=texelFetch(tDepth,ivec2(gl_FragCoord.xy),0).w, dz=lz(gl_FragCoord.z); a*=clamp((ds-dz)/uSoft,0.,1.);
 a*=uOp*vA; if(a<.002) discard; o=vec4(c*a, uAdd>.5?0.:a); }`;
export const FXG={tDepth:{value:null},uRes:{value:new THREE.Vector2(W,H)},uNear:{value:.05},uFar:{value:200}};
export const KIND={glow:0,map:1,shaft:2,disc:3,star:4,soft:5,ring:6};
export function fx(o={}){ return new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:FXV,fragmentShader:FXF,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,
  blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
  uniforms:{...FXG,uMap:{value:o.map??dummy},uColor:{value:hex(o.color??'#ffffff')},uOp:{value:o.op??1},uAdd:{value:o.add===false?0:1},uKind:{value:KIND[o.kind??'glow']},uSoft:{value:o.soft??.15},uUvT:{value:new THREE.Vector4(1,1,0,0)}}}); }

const QV=`out vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)); const qs=new THREE.Scene(); qs.add(quad); quad.frustumCulled=false; const qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const qm=(fs,u,x={})=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:QV,fragmentShader:'precision highp float; in vec2 vU; layout(location=0) out vec4 o;\n'+fs,uniforms:u,depthTest:false,depthWrite:false,...x});

export class Pipeline{
  constructor(canvas){
    const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:false,powerPreference:'high-performance'}); r.setPixelRatio(1); r.setSize(16,16,false); r.outputColorSpace=THREE.LinearSRGBColorSpace; r.autoClear=false; r.toneMapping=THREE.NoToneMapping;
    const gl=this.gl=r.getContext(); gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_float_blend'); gl.getExtension('OES_texture_float_linear');
    const hf={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
    this.g=new THREE.WebGLRenderTarget(W,H,{count:2,type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true}); this.g.textures[0].minFilter=this.g.textures[0].magFilter=THREE.LinearFilter;
    this.ink=new THREE.WebGLRenderTarget(W,H,hf); this.acc=null;
    this.b1=new THREE.WebGLRenderTarget(W/4,H/4,hf); this.b2=new THREE.WebGLRenderTarget(W/4,H/4,hf); this.d1=new THREE.WebGLRenderTarget(W/4,H/4,hf); this.d2=new THREE.WebGLRenderTarget(W/4,H/4,hf); this.out=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false});
    const SM=2048, dt=new THREE.DepthTexture(SM,SM,THREE.UnsignedIntType); dt.compareFunction=THREE.LessEqualCompare; dt.minFilter=dt.magFilter=THREE.LinearFilter; this.sm=new THREE.WebGLRenderTarget(SM,SM,{depthTexture:dt,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}); this.sc=new THREE.OrthographicCamera(-10,10,10,-10,.1,80); G.uShPx.value=1.1/SM; G.uShadow.value=dt;
    this.smM=new THREE.ShaderMaterial({vertexShader:'void main(){ vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\n p=instanceMatrix*p;\n#endif\n gl_Position=projectionMatrix*modelViewMatrix*p; }',fragmentShader:'void main(){ gl_FragColor=vec4(1.); }'}); this.smM.colorWrite=false;
    FXG.tDepth.value=this.g.textures[1];
    // mürekkep: 8 komşu, tek okuma (octa normal + kimlik + uzaklık); kapsama oranıyla yumuşatılmış çizgi
    this.mInk=qm(`uniform sampler2D tC,tN; uniform float uR,uFar0,uFar1; uniform vec3 uInk;
     vec3 oct(vec2 f){ vec3 n=vec3(f,1.-abs(f.x)-abs(f.y)); float t=max(-n.z,0.); n.xy+=vec2(n.x>=0.?-t:t,n.y>=0.?-t:t); return normalize(n); }
     void main(){ ivec2 P=ivec2(gl_FragCoord.xy), M=ivec2(${W-1},${H-1}); vec4 c=texelFetch(tC,P,0), n=texelFetch(tN,P,0); float d=n.w, id=abs(n.z), e=0., cr=0., dm=d, fg=c.a; vec3 N=oct(n.xy);
      float r0=uR*mix(1.,.40,smoothstep(uFar0,uFar1,d)); vec2 D[8]=vec2[8](vec2(1.,0.),vec2(-1.,0.),vec2(0.,1.),vec2(0.,-1.),vec2(.72,.72),vec2(-.72,.72),vec2(.72,-.72),vec2(-.72,-.72));
      for(int i=0;i<8;i++){ vec4 m=texelFetch(tN,clamp(P+ivec2(floor(D[i]*r0+.5)),ivec2(0),M),0); float mi=abs(m.z), ok=step(max(id,mi),2030.); float df=step(.5,abs(mi-id))*ok; float dp=step(.10,(abs(m.w-d))/d)*ok; float ck=step(0.,n.z)*(1.-df)*ok*step(dot(oct(m.xy),N),.62); float h=max(df,dp); e+=h; cr+=ck; if(h>.5&&m.w<dm){ dm=m.w; } }
      float k=max(smoothstep(.2,2.4,e),.9*smoothstep(.2,2.6,cr)); if(dm<d-.01){ float x=dm; fg=min(fg,1.-(1.-fg)); }
      float fade=(1.-fg)*(1.-.45*smoothstep(uFar0,uFar1*1.6,dm)); o=vec4(mix(c.rgb,uInk,k*fade),min(1.,e+cr)); }`,
      {tC:{value:this.g.textures[0]},tN:{value:this.g.textures[1]},uR:{value:2.25},uFar0:{value:6},uFar1:{value:34},uInk:{value:hex('#1b1428')}});
    this.mAdd=qm(`uniform sampler2D t; uniform float w; void main(){ o=vec4(clamp(texelFetch(t,ivec2(gl_FragCoord.xy),0).rgb,0.,3.)*w,w*texelFetch(t,ivec2(gl_FragCoord.xy),0).a); }`,{t:{value:this.ink.texture},w:{value:1}},{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
    const box4=`vec3 s=vec3(0.); vec2 p=1./vec2(${W}.,${H}.); s=texture(t,vU+vec2(-1.,-1.)*p).rgb+texture(t,vU+vec2(1.,-1.)*p).rgb+texture(t,vU+vec2(-1.,1.)*p).rgb+texture(t,vU+vec2(1.,1.)*p).rgb; s*=.25;`;
    this.mBr=qm(`uniform sampler2D t; void main(){ ${box4} float l=max(s.r,max(s.g,s.b)); o=vec4(s*smoothstep(.92,1.5,l),1.); }`,{t:{value:null}});
    this.mDf=qm(`uniform sampler2D t,tN; uniform vec2 uDof; void main(){ ${box4} float d=texture(tN,vU).w; float k=smoothstep(.6,4.,uDof.x*abs(1./uDof.y-1./max(d,.05)))+.004; o=vec4(min(s,vec3(2.))*k,k); }`,{t:{value:null},tN:{value:this.g.textures[1]},uDof:{value:new THREE.Vector2(0,1)}});
    this.mBl=qm(`uniform sampler2D t; uniform vec2 d; uniform float S; void main(){ vec4 s=texture(t,vU); float w=1.; for(int i=1;i<=5;i++){ float x=float(i)*2.-.5; float k=2.*exp(-x*x/S); s+=(texture(t,vU+d*x)+texture(t,vU-d*x))*k; w+=2.*k; } o=s/w; }`,{t:{value:null},d:{value:new THREE.Vector2()},S:{value:70}});
    this.mFin=qm(`uniform sampler2D t,tB,tO,tF,tN; uniform vec2 uDof; uniform float uVig,uBloom,uFlash,uLines,uLT,uSat,uBlack,uIris,uAA; uniform vec3 uTint,uFlashC; uniform vec2 uLC;
     float h(float x){ return fract(sin(x*127.1)*43758.5453); }
     void main(){ vec2 px=1./vec2(${W}.,${H}.); vec4 c4=texelFetch(t,ivec2(gl_FragCoord.xy),0); vec3 c=c4.rgb;
      for(int it=0;it<(uAA*c4.a>.01?1:0);it++){ // FXAA: yalnız mürekkep geçidinin işaretlediği kenar piksellerinde (döngü, yazılımsal çizimde gerçekten atlanır)
        const vec3 Y=vec3(.3,.59,.11); vec3 cc=min(c,vec3(1.)); float lM=dot(cc,Y), a=dot(min(texture(t,vU+vec2(-.5,-.5)*px).rgb,vec3(1.)),Y), b=dot(min(texture(t,vU+vec2(.5,-.5)*px).rgb,vec3(1.)),Y), d=dot(min(texture(t,vU+vec2(-.5,.5)*px).rgb,vec3(1.)),Y), f=dot(min(texture(t,vU+vec2(.5,.5)*px).rgb,vec3(1.)),Y);
        float mn=min(lM,min(min(a,b),min(d,f))), mx=max(lM,max(max(a,b),max(d,f))); vec2 q=vec2(-((a+b)-(d+f)),(a+d)-(b+f)); float rd=max((a+b+d+f)*.03125,.0078); q=clamp(q/(min(abs(q.x),abs(q.y))+rd),-6.,6.)*px;
        vec3 A=.5*(texture(t,vU-q*.1667).rgb+texture(t,vU+q*.1667).rgb), B=A*.5+.25*(texture(t,vU-q*.5).rgb+texture(t,vU+q*.5).rgb); float lB=dot(min(B,vec3(1.)),Y); vec3 z=(lB<mn||lB>mx)?A:B; c=mix(c,z,step(max(.04,mx*.09),mx-mn)); }
      for(int it=0;it<(uDof.x>0.?1:0);it++){ float d=texelFetch(tN,ivec2(gl_FragCoord.xy),0).w; vec4 f=texture(tF,vU); float k=smoothstep(.6,4.,uDof.x*abs(1./uDof.y-1./max(d,.05))); c=mix(c,f.rgb/max(f.a,.001),k); }
      c+=texture(tB,vU).rgb*uBloom; vec2 q=vU-.5;
      c=c*uTint; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uSat); c=c/(1.+max(c-.82,0.)*.75); c=mix(c,c*c*(3.-2.*c),.22);
      #ifdef CIZGI
      { vec2 p=(vU-uLC)*vec2(${W}./${H}.,1.); float a=atan(p.y,p.x)/6.2832+.5; float r=length(p); float s=0.; for(int k=0;k<2;k++){ float n=k==0?150.:90.; float ce=floor(a*n); float rn=h(ce+floor(uLT*24.)*7.+float(k)*31.); float f=abs(fract(a*n)-.5)*2.; float len=.42+.5*h(ce*3.1+float(k)); s+=step(.80,rn)*smoothstep(.55*smoothstep(len,1.1,r)+.02,0.,f)*smoothstep(len,len+.25,r);} c=mix(c,vec3(.95,.97,1.),clamp(s,0.,1.)*uLines*.55); }
      #endif
      c*=1.-uVig*smoothstep(.32,.95,length(q*vec2(1.25,1.1))); c=mix(c,uFlashC,min(uFlash,1.)); c*=1.-uBlack;
      vec4 ov=texelFetch(tO,ivec2(gl_FragCoord.xy),0); c=c*(1.-ov.a)+ov.rgb; { float ir=length((vU-uLC)*vec2(${W}./${H}.,1.)); c=mix(c,vec3(.02,.015,.03),smoothstep(uIris-.004,uIris+.004,ir)); }
      float g=h(dot(floor(vU*vec2(${W}.,${H}.)),vec2(.0713,.371))+fract(uLT)*3.)-.5; o=vec4(clamp(c+g*.008,0.,1.),1.); }`,
      {t:{value:null},tB:{value:this.b1.texture},tO:{value:blank},tF:{value:this.d1.texture},tN:{value:this.g.textures[1]},uDof:{value:new THREE.Vector2(0,1)},uAA:{value:1},uVig:{value:.38},uBloom:{value:.42},uFlash:{value:0},uFlashC:{value:V3(1,1,1)},uLines:{value:0},uLT:{value:0},uLC:{value:new THREE.Vector2(.5,.5)},uSat:{value:1.08},uTint:{value:V3(1,1,1)},uBlack:{value:0},uIris:{value:9}});
    this.mFinC=this.mFin.clone(); this.mFinC.defines={CIZGI:1}; this.mFinC.uniforms=this.mFin.uniforms;
  }
  tik(ad){ if(!window.PROF) return; const gl=this.gl; const f=this.r.getRenderTarget(); if(f){ if(f===this.out) gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4)); else if(f!==this.sm) gl.readPixels(0,0,1,1,gl.RGBA,gl.FLOAT,new Float32Array(4)); else gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4)); } const n=performance.now(); (window.PROF[ad]??=[]).push(Math.round(n-(this._t??n))); this._t=performance.now(); }
  q(m,t,clear=false){ quad.material=m; this.r.setRenderTarget(t); if(clear){this.r.setClearColor(0,0);this.r.clear(true,false,false);} this.r.render(qs,qc); }
  shadow(scene,center,ext){ const d=G.uKeyDir.value, c=this.sc; c.left=-ext;c.right=ext;c.top=ext;c.bottom=-ext;c.near=.1;c.far=80; c.position.copy(center).addScaledVector(d,38); c.up.set(0,1,0); if(Math.abs(d.y)>.98)c.up.set(0,0,1); c.lookAt(center); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    // gölge haritası çizilirken doku okunmasın diye geçici malzeme kullanılır; doku birimi boşaltılır
    scene.overrideMaterial=this.smM; this.r.setRenderTarget(this.sm); this.r.clear(true,true,false); this.r.render(scene,c); this.gt=this.r.info.render.triangles; scene.overrideMaterial=null; G.uShadowM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse); }
  // step(i,n,frac): sahneyi alt kare zamanına kurar, {cam,focus,aperture,bg} döndürür
  frame({scene,fxScene,n,step,shadowC,shadowE}){
    const r=this.r, gl=this.gl, halt=(i,b)=>{let f=1,x=0;i++;while(i>0){f/=b;x+=f*(i%b);i=Math.floor(i/b);}return x;}; let s;
    if(n>1&&!this.acc) this.acc=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
    if(n>1){ r.setRenderTarget(this.acc); r.setClearColor(0,0); r.clear(true,false,false); }
    for(let i=0;i<n;i++){
      this.tik('bas'); s=step(i,n,(i+.5)/n); const cam=s.cam; scene.updateMatrixWorld(); this.tik('js'); if(i===0) this.shadow(scene,shadowC,shadowE); this.tik('golge');
      cam.near=.05; cam.far=400; cam.aspect=W/H; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      if(n>1){ const jx=halt(i,2)-.5, jy=halt(i,3)-.5, e=cam.projectionMatrix.elements; e[8]-=jx*2/W; e[9]-=jy*2/H; }
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
      r.setRenderTarget(this.g); r.state.buffers.color.setMask(true); r.state.buffers.depth.setMask(true); const f=G.uFog.value; r.setClearColor(f,1); r.clear(false,true,false); gl.clearBufferfv(gl.COLOR,0,[f.r,f.g,f.b,1]); gl.clearBufferfv(gl.COLOR,1,[0,0,2040,300]); r.render(scene,cam); window.PL=this; window.TRI={ana:r.info.render.triangles,cagri:r.info.render.calls,golge:this.gt};
      this.tik('ana'); this.q(this.mInk,this.ink); this.tik('murekkep'); r.setRenderTarget(this.ink); r.render(fxScene,cam); this.tik('fx');
      if(n>1){ this.mAdd.uniforms.w.value=1/n; this.q(this.mAdd,this.acc); }
    }
    const src=(n>1?this.acc:this.ink).texture, F=this.mFin.uniforms, bl=(a,b,S)=>{ const u=this.mBl.uniforms; u.S.value=S; u.t.value=a.texture; u.d.value.set(1/(W/4),0); this.q(this.mBl,b); u.t.value=b.texture; u.d.value.set(0,1/(H/4)); this.q(this.mBl,a); };
    F.t.value=src; this.mBr.uniforms.t.value=src; this.q(this.mBr,this.b1); bl(this.b1,this.b2,70);
    if(s.ap>0){ const k=s.ap*s.cam.projectionMatrix.elements[0]*W*.5; this.mDf.uniforms.t.value=src; this.mDf.uniforms.uDof.value.set(k,s.focus); F.uDof.value.set(k,s.focus); this.q(this.mDf,this.d1); bl(this.d1,this.d2,12); } else F.uDof.value.set(0,1);
    F.uAA.value=n>2?0:1; this.tik('bulanik');
  }
  bitir(){ this.q(this.mFin.uniforms.uLines.value>0?this.mFinC:this.mFin,this.out); this.tik('final'); }
  read(buf){ this.r.readRenderTargetPixels(this.out,0,0,W,H,buf); this.tik('oku'); }
}
