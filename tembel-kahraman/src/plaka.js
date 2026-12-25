// PLAKA MOTORU: ekran kartı olmayan makinede uzun film. Set, pahalı hatla (kontur+gölge+alan derinliği+AA) çekim başına BİR kez çizilir;
// kişiler ve eşyalar her karede gerçek 3D, ucuz toon malzeme + ters kabuk kontur + 4x MSAA ile üstüne çizilir. Ön plan ikinci plakadır (saydam).
import * as THREE from 'three';
import { Pipeline, G, V3, hex, setLights, W, H, toon } from './gfx.js';
import { M, cl, lerp, ss, rnd, Sprites, Inst, canvasTex } from './kit.js';
import { sph, U, mesh } from './sdf.js';
import { Overlay } from './overlay.js';
const q_ = new URLSearchParams(location.search), S = Math.sin, C = Math.cos, PI = Math.PI;
export const OW = +(q_.get('ow') || 1920), OH = +(q_.get('oh') || 1080), OK = OH / 1080;
export const E = { io: u => u * u * (3 - 2 * u), in: u => u * u * u, out: u => 1 - Math.pow(1 - u, 3), lin: u => u, back: u => 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2), expo: u => u >= 1 ? 1 : 1 - Math.pow(2, -10 * u) };
export const mixv = (a, b, u) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u);
export const kf = (t, ...k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return mixv(k[i - 1][1], k[i][1], E[k[i][2] ?? 'io']((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; };
export const blink = (t, t0) => { const u = (t - t0) / .16; return u > 0 && u < 1 ? Math.sin(u * PI) : 0; };
export const imp = (t, t0, d = 6) => t < t0 ? 0 : Math.exp(-(t - t0) * d);
export const spring = (t, t0, f = 16, d = 7) => t < t0 ? 0 : 1 - Math.exp(-(t - t0) * d) * C((t - t0) * f);
export const nz = (t, s) => S(t * 1.7 + s) * .5 + S(t * 2.9 + s * 2.3) * .3 + S(t * 5.3 + s * 4.1) * .2;
export const PAL = { gece: ['#5a5796', '#7485cc', '#262b66', .012, [1, 1, 1], '#8fa4ff'], sicak: ['#7d6d9c', '#b9a6c4', '#4b3f70', .012, [1.05, 1, .95], '#ffd9b0'], gun: ['#8f8cb8', '#e6cfae', '#9fc6e8', .008, [1.03, 1.01, .98], '#fff0d0'], ic: ['#8580ae', '#c9b8b4', '#5a5588', .010, [1.03, 1, .98], '#dfe6ff'], tehlike: ['#5b6590', '#8f9cc0', '#2a2f55', .016, [1.0, 1.0, 1.02], '#8fd0ff'], safak: ['#8f7a9a', '#f0b078', '#e8a088', .010, [1.05, 1, .95], '#ffd9a0'], kabin: ['#7f86b4', '#cfd0dc', '#5f74a8', .010, [1.0, 1.01, 1.03], '#e6f0ff'], sinema: ['#3d3a72', '#4f5aa0', '#14153a', .016, [1, 1, 1.05], '#7fa0ff'], altin: ['#80688e', '#e2ae74', '#6a4468', .012, [1.06, 1, .93], '#ffd890'] };

// ---- canlı (ucuz) malzeme: toon() ile aynı seçenekler ve AYNI uniform nesneleri
const GR = `uniform vec3 uTint; uniform float uSat,uVg; uniform vec2 uRes; vec3 grade(vec3 c){ c*=uTint; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uSat); c=c/(1.+max(c-.82,0.)*.75); return mix(c,c*c*(3.-2.*c),.22); } float vig(){ vec2 q=gl_FragCoord.xy/uRes-.5; return 1.-uVg*smoothstep(.32,.95,length(q*vec2(1.25,1.1))); }`;
export const GG = { uTint: { value: V3(1, 1, 1) }, uSat: { value: 1.06 }, uVg: { value: .34 }, uRes: { value: new THREE.Vector2(OW, OH) } };
const INS = `
#ifdef USE_INSTANCING
 p=instanceMatrix*p; n=mat3(instanceMatrix)*n; sd=float(gl_InstanceID)*.618;
 #ifdef USE_INSTANCING_COLOR
 vCol=instanceColor.rgb;
 #endif
#endif
`;
const LV = `uniform vec4 uUvT; out vec3 vO,vN,vNO,vWp,vCol; out vec2 vU; flat out float vS;
void main(){ vec4 p=vec4(position,1.); vec3 n=normal; vO=position; vNO=normal; vCol=vec3(1.); vU=uv*uUvT.xy+uUvT.zw; float sd=0.; ${INS}
 vS=sd; vec4 w=modelMatrix*p; vWp=w.xyz; vN=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*w; }`;
const LF = `precision highp float; layout(location=0) out vec4 o; in vec3 vO,vN,vNO,vWp,vCol; in vec2 vU; flat in float vS;
uniform vec3 uColor,uShade,uEmi,uKeyDir,uKey,uAmb,uRim,uFog; uniform float uPaint,uPaintS,uEmiK,uRimM,uGloss,uFlat,uRimK,uFogD; uniform sampler2D uMap,uNz; uniform vec4 uDecal; uniform int uNL; uniform vec4 uPL[8]; uniform vec3 uPC[8]; ${GR}
void main(){ vec3 base=uColor*vCol; float ad=0.;
#if MM==1
 { vec4 m=texture(uMap,vU); base=mix(base,base*m.rgb,m.a); }
#elif MM==3
 { vec4 m=texture(uMap,vU); base=mix(base,m.rgb,m.a); }
#elif MM==2
 if(vNO.z>.05){ vec2 uv=(vO.xy-uDecal.xy)/uDecal.zw+.5; if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){ vec4 m=texture(uMap,uv); if(m.a>.002) base=mix(base,m.rgb/max(m.a,.001),m.a); ad=m.a; } }
#endif
#ifdef TUP
 vec3 q3=vec3(vU.x*.5,vU.y*.45,0.);
#else
 vec3 q3=vO;
#endif
 vec2 nq=(q3.xy+q3.z*vec2(.7,.4))*uPaintS+vS*13.; float pn=textureLod(uNz,nq/256.,0.).r*.6+textureLod(uNz,nq*2.7/256.+.3,0.).r*.4; base*=1.+uPaint*(pn-.5)*1.15*(1.-ad*.8);
#if defined(KUM)||defined(TUP)
 { vec2 kq=vec2(q3.x+q3.z*.8,q3.y)*640.; float fw=length(fwidth(kq)); base*=1.+(.13*sin(kq.x)*sin(kq.y+sin(kq.x)*.8)+.10*(textureLod(uNz,kq*.045,0.).g-.5))*smoothstep(2.6,.5,fw)*(1.-ad*.6); }
#endif
#ifdef SAC
 { float hq=atan(vO.x,vO.z+.03)*46.+pn*7.+vO.y*3.; float fw=fwidth(hq); base*=1.+(.12*sin(hq)+.08*sin(hq*2.3+1.))*smoothstep(1.8,.4,fw); }
#endif
 vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 V=normalize(cameraPosition-vWp); float ndl=dot(n,uKeyDir), lit=smoothstep(-.03,.05,ndl+(pn-.5)*.10);
 vec3 L=uAmb*(.86+.2*n.y)*uShade+uKey*lit*(.86+.14*smoothstep(0.,1.,ndl));
 for(int i=0;i<uNL;i++){ vec3 d=uPL[i].xyz-vWp; float l=length(d), at=clamp(1.-l/uPL[i].w,0.,1.); at*=at; float nl=dot(n,d/l); L+=uPC[i]*at*(smoothstep(-.12,.10,nl)*.75+.25*max(nl,0.)+.08); }
 L=mix(L,vec3(1.),uFlat); vec3 c=base*L; float fr=1.-max(dot(n,V),0.); c+=uRim*uRimK*uRimM*smoothstep(.62,.78,fr)*(.35+.65*smoothstep(-.2,.5,ndl))*(base*.6+.25);
#ifdef GL
 { vec3 h=normalize(V+uKeyDir); c+=uGloss*smoothstep(.955,.975,dot(n,h))*vec3(1.,.97,.9); }
#endif
 c+=uEmi*uEmiK; float ds=length(cameraPosition-vWp); c=mix(c,uFog,(1.-exp(-pow(ds*uFogD,1.6)))*(1.-.75*clamp(uEmiK,0.,1.)));
 o=vec4(clamp(grade(c)*vig(),0.,1.),1.); }`;
const ESLER = new WeakMap();
export function canli(f) { // tam malzemenin canlı eşi
  let l = ESLER.get(f); if (l) return l; const o = f.userData.o; if (!o) return f;
  l = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: LV, fragmentShader: LF, side: o.side ?? THREE.FrontSide, defines: { MM: o.map ? (o.mode ?? 1) : 0, ...(o.gloss ? { GL: 1 } : {}), ...(o.dk ? { [o.dk]: 1 } : {}) }, uniforms: f.uniforms }); Object.assign(l.uniforms, GG); l.userData.tam = f; ESLER.set(f, l); return l;
}
const HV = `uniform float uPx; uniform vec2 uRes; void main(){ vec4 p=vec4(position,1.); vec3 n=normal; float sd; vec3 vCol; ${INS} vec4 w=modelMatrix*p; vec3 N=normalize(mat3(modelMatrix)*n); vec4 c=projectionMatrix*viewMatrix*w; vec3 v=mat3(viewMatrix)*N; vec2 d=v.xy; d=d/max(length(d),.25); float k=uPx*clamp(2.6/c.w,.42,1.6)*uRes.y/1080.; c.xy+=d*k*2./uRes*c.w; c.z+=.0004*c.w; gl_Position=c; }`;
const HULL = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: HV, fragmentShader: `precision mediump float; layout(location=0) out vec4 o; void main(){ o=vec4(.106,.078,.157,1.); }`, side: THREE.BackSide, uniforms: { uPx: { value: 2.9 }, uRes: GG.uRes } });
const HULLS = [];
export function kabuk(root) { const L = []; root.traverse(m => { if (m.isMesh && !m.userData.kabuk && m.material?.userData?.o && m.material.userData.o.hull !== false && !m.userData.kv) L.push(m); }); for (const m of L) { m.userData.kv = 1; let h; if (m.isInstancedMesh) { h = new THREE.InstancedMesh(m.geometry, HULL, m.count); h.instanceMatrix = m.instanceMatrix; } else h = new THREE.Mesh(m.geometry, HULL); h.userData.kabuk = 1; h.frustumCulled = false; h.layers.set(2); m.add(h); HULLS.push([m, h]); } return root; }
export function cevir(root, ca) { root.traverse(m => { if (!m.isMesh || m.userData.kabuk) return; const t = m.material; if (ca) { if (t.userData.o && !t.userData.tam) m.material = canli(t); } else if (t.userData.tam) m.material = t.userData.tam; }); root.userData.ca = ca; }

// ---- canlı ışık/duman kartları (yumuşak derinlik yok)
const FXV = `out vec2 vU; out vec4 vC; in vec4 aFx; void main(){ vU=uv; vC=aFx; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`;
const FXF = k => `precision highp float; layout(location=0) out vec4 o; in vec2 vU; in vec4 vC; void main(){ vec2 q=vU*2.-1.; float r=length(q),a=1.; ${{ glow: 'a=pow(max(1.-r,0.),2.2);', soft: 'a=1.-smoothstep(.3,1.,r);', star: 'float s=max(0.,1.-abs(q.x)*14.)*pow(1.-abs(q.y),1.5)+max(0.,1.-abs(q.y)*14.)*pow(1.-abs(q.x),1.5); a=min(1.,s+pow(max(1.-r*2.6,0.),2.));', ring: 'a=smoothstep(.80,.86,r)*(1.-smoothstep(.93,.99,r));', kalp: 'vec2 p=q*vec2(1.25,-1.25); p.y=-p.y+.25; float A=p.x*p.x+p.y*p.y-.55; float d=A*A*A-p.x*p.x*p.y*p.y*p.y; a=1.-smoothstep(-.01,.01,d); ', golge: 'a=(1.-smoothstep(.45,1.,r));' }[k]} a*=vC.a; if(a<.004) discard; o=vec4(vC.rgb*a,${k === 'glow' || k === 'star' || k === 'ring' ? '0.' : 'a'}); }`;
const kart = (sc, n, k) => { const s = new Sprites(sc, n, { kind: 'glow' }); s.o.material = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FXV, fragmentShader: FXF(k), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); s.o.layers.set(3); s.o.renderOrder = k === 'golge' ? 5 : 20; return s; };

export async function plakaMotoru({ film, setKur = null }) {
  const al = async f => (await fetch(`./filmler/${film}/${f}`)).json(); await document.fonts.load('40px Anton'); for (const f of document.fonts) if (/Noto/.test(f.family)) await f.load().catch(() => {});
  const ayar = await al('film.json'), data = await al('words.json'), zarf = await al('zarf.json'), DUR = ayar.sure, Q = Object.fromEntries(data.lines.map((l, i) => [l.id, { ...l, i }]));
  const wd = (l, s) => { if (!Q[l]) throw new Error(`"${l}" satırı yok`); const w = data.words.find(w => w.l === Q[l].i && w.w.toLocaleLowerCase('tr').replace(/^[^\p{L}\p{N}]+/u, '').startsWith(s)); if (!w) { console.error(`EKSİK "${l}" satırında "${s}" yok: ${Q[l].text}`); return Q[l].a; } return w.a; };
  const pl = new Pipeline(document.getElementById('c')), r = pl.r, gl = r.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info'); window.GPU = gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  const sc = new THREE.Scene(), bos = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, OW / OH, .05, 200), pcam = new THREE.PerspectiveCamera(35, W / H, .05, 200), F = pl.mFin.uniforms; cam.layers.enable(1); cam.layers.enable(2); cam.layers.enable(3); pcam.layers.enable(1); F.uVig.value = 0; F.uLT.value = .37;
  const hedef = new THREE.WebGLRenderTarget(OW, OH, { samples: 4, generateMipmaps: false }), pt = () => new THREE.WebGLRenderTarget(W, H, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), arkaT = pt(), onT = pt(), accB = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false, type: THREE.HalfFloatType });
  // plaka kartları dünya uzayında durur: kamera kayınca/yakınlaşınca perspektif kendiliğinden doğru olur
  const pm = (t, on) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: `out vec2 vU; uniform vec2 uK; void main(){ vU=uv+uK; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `precision highp float; layout(location=0) out vec4 o; in vec2 vU; uniform sampler2D t; ${GR} void main(){ vec4 c=texture(t,vU); o=vec4(c.rgb*vig(),${on ? 'c.a' : '1.'}); }`, uniforms: { t: { value: t.texture }, uK: { value: new THREE.Vector2() }, ...GG }, depthTest: false, depthWrite: false, transparent: on, blending: on ? THREE.CustomBlending : THREE.NoBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const kartM = (m, ro) => { const o = M(new THREE.PlaneGeometry(2, 2), m, null, sc); o.layers.set(3); o.renderOrder = ro; return o; }, arkaQ = kartM(pm(arkaT, false), -1000), onQ = kartM(pm(onT, true), 60);
  const QV = `out vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }`, qs = new THREE.Scene(), qq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); qq.frustumCulled = false; qs.add(qq); const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), cop = (m, t) => { qq.material = m; r.setRenderTarget(t); r.render(qs, qc); };
  const mCopy = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QV, fragmentShader: `precision highp float; in vec2 vU; layout(location=0) out vec4 o; uniform sampler2D t; void main(){ o=vec4(texture(t,vU).rgb,1.); }`, uniforms: { t: { value: null } }, depthTest: false, depthWrite: false });
  const mMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QV, fragmentShader: `precision highp float; in vec2 vU; layout(location=0) out vec4 o; uniform sampler2D b,w; ${GR} void main(){ vec3 B=texture(b,vU).rgb,Q=texture(w,vU).rgb; float a=clamp(1.-dot(Q-B,vec3(.3333)),0.,1.); o=vec4(grade(B/max(a,.01))*a,a); }`, uniforms: { b: { value: accB.texture }, w: { value: pl.acc.texture }, ...GG }, depthTest: false, depthWrite: false });
  const fx = { golge: kart(sc, 60, 'golge'), glow: kart(sc, 200, 'glow'), soft: kart(sc, 120, 'soft'), star: kart(sc, 30, 'star'), ring: kart(sc, 16, 'ring'), kalp: kart(sc, 24, 'kalp') };
  const pufG = mesh(U(.05, sph(0, 0, 0, .27), sph(.26, .02, .06, .19), sph(-.25, -.02, -.05, .20), sph(.10, .22, .02, .20), sph(-.12, .18, .08, .18), sph(.06, .04, .26, .19)), [-.5, -.36, -.5, .5, .46, .5], 22), puffs = new Inst(sc, pufG, toon({ color: '#e6dccb', paint: .12, ps: 3, lift: [1.35, 1.3, 1.35] }), 50);
  const chips = new Inst(sc, new THREE.BoxGeometry(1, 1, 1), toon({ color: '#ffffff', paint: .1, hull: false, flat: .4 }), 160); chips.o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(480).fill(1), 3); kabuk(puffs.o); for (const i of [puffs, chips]) cevir(i.o, true);
  const KR = ['#ff5a5f', '#ffd24a', '#4ac0ff', '#7cdc69', '#fd98cc', '#ffffff'].map(hex);

  // ---- ışık havası
  let mode = ''; const mood = m => { if (m === mode) return; mode = m; const A = PAL[m]; if (!A) throw new Error('palet yok ' + m); G.uAmb.value.set(A[0]); G.uKey.value.set(A[1]); G.uFog.value.set(A[2]); G.uFogD.value = A[3]; F.uTint.value.set(...A[4]); GG.uTint.value.set(...A[4]); G.uRim.value.set(A[5]); };
  // ---- durum
  const SH = [], nesneler = new Set(), setler = {}; let cur = -1, bake = false, T = 0, sh = null, imza = '';
  const kayit = o => { nesneler.add(o); o.visible = false; if (!o.parent) sc.add(o); return o; };
  const goster = (o, ca) => { if (!nesneler.has(o)) kayit(o); if (o.userData.ca !== ca) { if (ca) kabuk(o); cevir(o, ca); } o.visible = true; };
  const put = (o, p, ry = 0, rx = 0, rz = 0, s = 1) => { o.position.set(...p); o.rotation.set(rx, ry, rz, 'YXZ'); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); };
  // e: canlı eşya, d: plakaya gömülü eşya
  const e = (o, p, ry, rx, rz, s) => { if (bake) return; goster(o, true); if (p) put(o, p, ry, rx, rz, s); }, d = (o, p, ry, rx, rz, s) => { if (!bake) return; goster(o, false); if (p) put(o, p, ry, rx, rz, s); };
  // konuşan: o an sesi çıkan rol ve ağız açıklığı
  const env = (t = T) => zarf[Math.min(zarf.length - 1, Math.max(0, Math.round(t * 60)))] ?? 0; let li = 0;
  const satir = (t = T) => { const L = data.lines; if (li >= L.length || L[li].a > t) li = 0; while (li < L.length - 1 && L[li + 1].a <= t) li++; const l = L[li]; return t >= l.a && t <= l.b ? l : null; };
  const golge = (p, s = .3, a = .62) => { if (bake) return; const i = fx.golge.c; fx.golge.add([p[0], .012 + (p[1] ?? 0), p[2]], [1, 1], [.08, .05, .16], a); _gm.compose(_gp.set(p[0], .012 + (p[1] ?? 0), p[2]), _gq, _gs.set(s * 3.6, s * 2.9, 1)); fx.golge.o.setMatrixAt(i, _gm); };
  const _gm = new THREE.Matrix4(), _gp = V3(), _gs = V3(), _gq = new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -PI / 2);
  // ---- parçacıklar
  const toz = (t, c, n = 40, R = [6, 3, 6], col = [1, .92, .75], a = .5) => { if (!bake) for (let i = 0; i < n; i++) fx.glow.add([c[0] + (((rnd(i) + t * .012 * (1 + rnd(i * 3))) % 1) - .5) * R[0], c[1] + (((rnd(i * 5) + t * .02) % 1) - .5) * R[1], c[2] + (rnd(i * 7) - .5) * R[2]], .025 + .035 * rnd(i * 9), col, a * (.5 + .5 * S(t * 2 + i))); };
  const buhar = (t, p, col = [1, 1, 1], a = .16, n = 7, h = .34) => { if (!bake) for (let i = 0; i < n; i++) { const u = (t * .55 + i / n) % 1; fx.soft.add([p[0] + S(u * 6 + i) * .035 * (1 + u), p[1] + u * h, p[2]], .07 + u * .15, col, a * S(u * PI)); } };
  const boom = (t, t0, p, n = 8, R = .5, s = .4, seed = 0) => { const u = (t - t0) / .75; if (bake || u < 0 || u > 1) return; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + seed, q = E.out(u), k = S(Math.min(1, u * 1.15 + .12) * PI); puffs.add([p[0] + C(a) * R * q * (.7 + .5 * rnd(i + seed)), p[1] + .05 + .30 * q * rnd(i * 3 + seed), p[2] + S(a) * R * q], [a, a * 2 + u, 0], s * Math.max(.001, k) * (.6 + .6 * rnd(i * 7 + seed))); } };
  const parca = (t, t0, p, n, v, s = .05, renk = null, seed = 0, yer = 0) => { const u = t - t0; if (bake || u < 0 || u > 2.2) return; for (let i = 0; i < n; i++) { const a = rnd(i + seed) * 6.283, q = v * (.4 + .8 * rnd(i * 3 + seed)); if (chips.c < chips.n) chips.o.instanceColor.set((renk ? hex(renk) : KR[i % 6]).toArray(), chips.c * 3); chips.add([p[0] + C(a) * q * u, Math.max(yer + .02, p[1] + q * 1.3 * u - (renk ? 4.9 : 2.2) * u * u), p[2] + S(a) * q * u], [u * 9 + i, u * 7, i], [s * (.5 + rnd(i)), s * (renk ? .5 : .12), s * (.6 + rnd(i * 5))]); } };
  const konfeti = (t, c, n = 90, R = [8, 5, 5]) => { if (!bake) for (let i = 0; i < n; i++) { const y = ((rnd(i * 5) - t * (.16 + .1 * rnd(i))) % 1 + 1) % 1; if (chips.c < chips.n) chips.o.instanceColor.set(KR[i % 6].toArray(), chips.c * 3); chips.add([c[0] + (rnd(i) - .5) * R[0] + S(t * 2 + i) * .1, c[1] + (y - .5) * R[1], c[2] + (rnd(i * 7) - .5) * R[2]], [t * 5 + i, t * 3 + i, i], [.07, .008, .045]); } };
  const yildiz = (t, t0, p, s = .5, d = .45) => { const u = (t - t0) / d; if (!bake && u > 0 && u < 1) fx.star.add(p, s * S(u * PI), [1, .95, .7], 1, u * 1.2); };
  const halka = (t, t0, p, s = .8, col = [1, .95, .8], d = .5) => { const u = (t - t0) / d; if (!bake && u > 0 && u < 1) fx.ring.add(p, s * E.out(u), col, .7 * (1 - u)); };

  // ---- ekran kartları (altyazı, HUD, balon, video arayüzü): küçük dokular bir kez çizilir, kart olarak canlandırılır
  const ovG = new THREE.Group(); sc.add(ovG); const OV = {}, ovM = t => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: `out vec2 vU; uniform vec4 uP; uniform vec3 uR; void main(){ vU=uv; vec2 q=position.xy*uP.zw*.5*uR.x; float c=cos(uR.y),s=sin(uR.y); q=vec2(c*q.x-s*q.y,s*q.x+c*q.y)+uP.xy; gl_Position=vec4(q.x/960.-1.,1.-q.y/540.,0.,1.); gl_Position.y=1.-(uP.y-(s*position.x*uP.z+c*position.y*uP.w)*.5*uR.x)/540.; }`, fragmentShader: `precision highp float; layout(location=0) out vec4 o; in vec2 vU; uniform sampler2D t; uniform vec3 uR; void main(){ o=texture(t,vU)*uR.z; }`, uniforms: { t: { value: t }, uP: { value: new THREE.Vector4() }, uR: { value: V3(1, 0, 1) } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  // yazi(anahtar, en, boy, çizim(x), {x,y merkez; s ölçek; a saydamlık; r dönüş; z sıra})
  const yazi = (key, w, h, draw, { x = 960, y = 540, s = 1, a = 1, r: ro = 0, z = 0 } = {}) => { if (bake || a <= 0 || s <= 0) return; let o = OV[key]; if (!o) { const c = document.createElement('canvas'), k = Math.max(.5, Math.min(1, OK * 1.0)); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.scale(k, k); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; o = OV[key] = M(new THREE.PlaneGeometry(2, 2), ovM(t), null, ovG); o.layers.set(3); o.userData.t = t; } o.material.uniforms.uP.value.set(x, y, w, h); o.material.uniforms.uR.value.set(s, ro, a); o.renderOrder = 1000 + z; o.visible = true; o.userData.son = T; };
  const ekran = p => { const v = V3(...p).project(cam); return [(v.x + 1) * 960, (1 - v.y) * 540]; };

  // ---- kamera
  const KV = (s, u) => { const a = s.k, b = s.k2 ?? [lerp(a[0], a[3], .035), lerp(a[1], a[4], .035), lerp(a[2], a[5], .035), a[3], a[4], a[5], a[6]]; return a.map((v, i) => lerp(v, b[i], u)); };
  const kur = (c, v, roll = 0, shk = [0, 0, 0]) => { c.fov = v[6]; c.position.set(v[0] + shk[0], v[1] + shk[1], v[2]); c.up.set(S(roll), C(roll), 0); c.lookAt(v[3] + shk[0] * .5, v[4] + shk[1] * .5, v[5]); c.updateProjectionMatrix(); c.updateMatrixWorld(true); c.matrixWorldInverse.copy(c.matrixWorld).invert(); };
  const KU = (s, t) => { const u = cl((t - s.a) / (s.b - s.a)); return s.kf ? s.kf(t, t - s.a, u) : KV(s, E[s.e ?? 'io'](cl((t - s.a - (s.k0 ?? 0)) / ((s.kd ?? (s.b - s.a)) )))); };
  const plakaKur = s => {
    const v = KU(s, (s.a + s.b) / 2), D = Math.hypot(v[0] - v[3], v[1] - v[4], v[2] - v[5]) * (s.dz ?? 1); kur(pcam, v); pcam.aspect = W / H; let m = 1; const fw = V3(), P = V3(), I = pcam.matrixWorldInverse.clone(), th = Math.tan(v[6] * PI / 360), q = V3();
    for (let i = 0; i <= 8; i++) { const t = lerp(s.a, s.b, i / 8); cam.aspect = OW / OH; kur(cam, KU(s, t), s.roll ? s.roll(t, t - s.a) : 0); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { q.set(x, y, .5).unproject(cam).sub(cam.position).applyMatrix4(new THREE.Matrix4().extractRotation(I)); P.copy(cam.position).applyMatrix4(I); const k = (-D - P.z) / q.z; m = Math.max(m, Math.abs(P.x + q.x * k) / (D * th * OW / OH), Math.abs(P.y + q.y * k) / (D * th)); } }
    m = Math.min(m, 3.2) * (s.sh ? 1.03 : 1.004); pcam.fov = Math.atan(th * m) * 360 / PI; pcam.updateProjectionMatrix(); pcam.updateMatrixWorld(true); s.D = D; s.th = th * m;
    const koy = (o, dd) => { pcam.getWorldDirection(fw); o.position.copy(pcam.position).addScaledVector(fw, dd); o.quaternion.copy(pcam.quaternion); o.scale.set(s.th * dd * W / H, s.th * dd, 1); o.updateMatrixWorld(true); }; koy(arkaQ, D); koy(onQ, D * (s.onz ?? .55));
  };
  const gizle = () => { nesneler.forEach(o => o.visible = false); for (const k in setler) { setler[k].g.visible = false; if (setler[k].on) setler[k].on.visible = false; } ovG.children.forEach(o => o.visible = false); };
  const kart0 = b => { for (const k in fx) fx[k].o.visible = b; puffs.o.visible = chips.o.visible = b; arkaQ.visible = onQ.visible = b; };
  const NP = +(q_.get('np') || 9); let pn = 0; const onb = new Map();
  const pisir = s => {
    plakaKur(s); const st = setler[s.set] ?? setKur?.(s.set); if (!st) throw new Error('set yok: ' + s.set); bake = true; gizle(); kart0(false); T = s.bt ?? (s.a + s.b) / 2; mood(s.mod ?? st.mod ?? 'ic'); setLights((s.isik ?? st.isik ?? []).map(l => Array.isArray(l) ? { p: l.slice(0, 3), r: l[3], c: l[4], k: l[5] ?? 1 } : l)); G.uKeyDir.value.set(...(st.yon ?? [.34, .74, .66])).normalize();
    st.g.visible = true; if (st.on?.userData.ca) cevir(st.on, false); st.hazir?.(s); s.fn(T, T - s.a); const n = s.n ?? NP, ap = s.ap ?? .012, g = st.golge ?? [0, 0, 0, 6], sC = V3(...(s.gm ?? g).slice(0, 3)), sE = (s.gm ?? g)[3]; const adim = () => ({ cam: pcam, ap, focus: s.D });
    const onVar = st.on && s.on !== false; pl.bg = null; if (onVar) st.on.visible = false; pl.frame({ scene: sc, fxScene: bos, n, shadowC: sC, shadowE: sE, step: adim }); mCopy.uniforms.t.value = pl.out.texture; cop(mCopy, arkaT);
    s.onVar = onVar; if (onVar) { gizle(); st.on.visible = true; const nn = Math.max(4, n - 3); pl.bg = 0x000000; pl.frame({ scene: sc, fxScene: bos, n: nn, shadowC: sC, shadowE: sE, step: adim }); mCopy.uniforms.t.value = pl.acc.texture; cop(mCopy, accB); pl.bg = 0xffffff; pl.frame({ scene: sc, fxScene: bos, n: nn, shadowC: sC, shadowE: sE, step: adim }); cop(mMat, onT); pl.bg = null; }
    gizle(); bake = false; pn++;
  };
  const cek = (a, o, fn) => { SH.push({ a, ...o, fn }); };
  const buf = new Uint8Array(OW * OH * 4), flasM = yy => (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); };
  const basla = ({ ustte = () => {} } = {}) => {
    SH.sort((x, y) => x.a - y.a); if (SH[0].a > 0) SH[0].a = 0; SH.forEach((s, i) => s.b = SH[i + 1]?.a ?? DUR); window.SHOTS = SH.map(s => ({ a: +s.a.toFixed(3), b: +s.b.toFixed(3), ad: s.ad ?? s.set }));
    const ov = new Overlay(data, ayar), T_ = SH.map(s => s.a); ov.g.forEach(g => { const c = T_.find(q => q > g.b - .03 && q < g.e); if (c) g.e = c + .015; }); window.CAPS = ov.g.map(g => [+g.a.toFixed(3), +g.e.toFixed(3), g.s]); let gi = 0;
    window.renderFrame = Tt => { const Pb = performance.now();
      T = Math.min(Tt, DUR - 1e-4); let i = 0, j = SH.length - 1; while (i < j) { const m = (i + j + 1) >> 1; SH[m].a <= T + 1e-6 ? i = m : j = m - 1; } const s = SH[i]; if (i !== cur) { pisir(s); cur = i; for (const k in OV) if (!k.startsWith('_') && Math.abs(OV[k].userData.son - Tt) > 1) { OV[k].userData.t.dispose(); OV[k].material.dispose(); ovG.remove(OV[k]); delete OV[k]; } }
      T = Math.min(Tt, DUR - 1e-4); const t = T, lt = t - s.a; gizle(); kart0(true); onQ.visible = !!s.onVar; G.uTime.value = t; cam.aspect = OW / OH; kur(cam, KU(s, t), s.roll ? s.roll(t, lt) : 0, s.sh ? s.sh(t, lt) : undefined);
      for (const k in fx) fx[k].begin(cam); puffs.begin(); chips.begin(); const sk = s.kay ? s.kay(t, lt) : [0, 0]; arkaQ.material.uniforms.uK.value.set(...sk);
      s.fn(t, lt); ustte(t, s); 
      const g = ov.g; if (gi >= g.length || g[gi].a > t + .1) gi = 0; while (gi < g.length - 1 && g[gi + 1].a - .02 <= t) gi++; const q = g[gi]; if (q && t >= q.a - .02 && t < q.e - .02 && !s.altsiz) { const u = (t - q.a + .02) / .14, bk = z => { z = cl(z); const c = 1.9; return 1 + (c + 1) * Math.pow(z - 1, 3) + c * Math.pow(z - 1, 2); }; yazi('c' + gi, 1500, 170, (x, w, h) => { x.font = '92px Anton'; x.textAlign = 'center'; x.letterSpacing = '1px'; const m = x.measureText(q.s).width, k = Math.min(1, 1420 / m); x.translate(w / 2, 118); x.scale(k, k); x.lineJoin = 'miter'; x.miterLimit = 2.5; x.strokeStyle = '#1b1628'; x.lineWidth = 18; x.strokeText(q.s, 0, 7); x.strokeText(q.s, 0, 0); x.fillStyle = q.c ?? '#fff'; x.fillText(q.s, 0, 0); }, { y: s.altY ?? 950, s: .74 + .28 * bk(u) - (u > 1 ? .02 : 0), a: Math.min(1, u * 3 + .35), z: 40 }); }
      if (s.flas) for (const [a, k, dd] of s.flas(s)) if (t >= a) yazi('_flas', 8, 8, flasM(), { s: 260, a: k * imp(t, a, dd ?? 14), z: 30 });
      if (T > DUR - .5) { const u = cl((DUR - .04 - T) / .46); yazi('_iris', 960, 540, (x, w, h) => { x.fillStyle = '#05040a'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(w / 2, h / 2, 60, 0, 7); x.fill(); }, { x: s.iris?.[0] ?? 960, y: s.iris?.[1] ?? 500, s: Math.max(4, 40 * u * u), z: 90 }); if (u <= .01) yazi('_siyah', 8, 8, (x, w, h) => { x.fillStyle = '#05040a'; x.fillRect(0, 0, w, h); }, { s: 300, z: 91 }); }
      for (const k in fx) { fx[k].end(); fx[k].o.count = Math.max(1, fx[k].c); } puffs.end(); chips.end(); puffs.o.visible = puffs.c > 0; chips.o.visible = chips.c > 0; chips.o.instanceColor.needsUpdate = true; for (const [m, h] of HULLS) if (h.geometry !== m.geometry) h.geometry = m.geometry;
      const P0 = performance.now(); r.setRenderTarget(hedef); r.setClearColor(0, 1); r.clear(true, true, false); r.render(sc, cam); const P1 = performance.now(); r.readRenderTargetPixels(hedef, 0, 0, OW, OH, buf); window.OLC = [P0 - Pb, P1 - P0, performance.now() - P1, r.info.render.triangles, r.info.render.calls]; return buf;
    };
  };
  return { ayar, data, Q, wd, DUR, sc, cam, pl, setler, cek, basla, e, d, put, goster, kayit, env, satir, golge, toz, buhar, boom, parca, konfeti, yildiz, halka, yazi, ekran, fx, puffs, chips, get T() { return T; }, get bake() { return bake; }, SH };
}
