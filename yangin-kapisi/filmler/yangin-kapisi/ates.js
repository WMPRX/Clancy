// ATEŞ ve DUMAN: konturdan sonra çizilen, çizgi film tarzı bantlı alev ve duman kartları (yalnız t'ye bağlı)
import * as THREE from 'three';
import { FXG, G } from '../../src/gfx.js';
import { Sprites } from '../../src/kit.js';
const VS = `in vec4 aFx; out vec2 vU; out vec4 vF; void main(){ vU=uv; vF=aFx; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`;
const BAS = `precision highp float; precision highp sampler3D; layout(location=0) out vec4 o; in vec2 vU; in vec4 vF; uniform sampler2D tDepth; uniform sampler3D uN3; uniform float uTime,uNear,uFar,uSoft; uniform vec2 uRes;
float lz(float d){ return uNear*uFar/(uFar-d*(uFar-uNear)); }
float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return textureLod(uN3,(i+f+.5)/32.,0.).r; }
float der(){ return clamp((lz(texture(tDepth,gl_FragCoord.xy/uRes).r)-lz(gl_FragCoord.z))/uSoft,0.,1.); }
`;
// aFx: r = ısı (0 kızıl, 1 akkor), g = tohum, b = hız, a = saydamlık
const ALEV = BAS + `void main(){ float x=vU.x*2.-1., y=vU.y, s=vF.g*29., t=uTime*(1.+vF.b);
 float n=vn(vec3(x*1.7+s, y*2.4-t*3.4, s+t*.7)), m=vn(vec3(x*3.9-s, y*5.2-t*5.6, s*1.7+t));
 float w=.80*pow(max(1.-y,0.),.62)*sqrt(smoothstep(-.03,.24,y)); float d=w-abs(x+(n-.5)*1.05*y+(m-.5)*.30*y)+(m-.5)*.42*y-.03;
 if(d<=0.) discard; float a=smoothstep(0.,.03,d);
 vec3 c=mix(vec3(.50,.07,.10),vec3(.93,.23,.09),smoothstep(.030,.055,d)); c=mix(c,vec3(1.,.52,.10),smoothstep(.15,.175,d+vF.r*.10)); c=mix(c,vec3(1.,.82,.27),smoothstep(.30,.325,d+vF.r*.16-y*.10)); c=mix(c,vec3(1.,.97,.78),smoothstep(.47,.50,d+vF.r*.20-y*.25));
 c*=1.04+.10*(m-.5); a*=vF.a*der(); if(a<.004) discard; o=vec4(c*a,a); }`;
// aFx: r = koyuluk (0 siyah, 1 açık), g = tohum, b = sıcak parlama, a = saydamlık
const DUMAN = BAS + `void main(){ vec2 q=vU*2.-1.; float r=length(q), s=vF.g*31.; if(r>1.) discard;
 float n=vn(vec3(q*1.9+s, s+uTime*.55))*.62+vn(vec3(q*4.3-s, s-uTime*.8))*.38; float d=1.-r-(1.-n)*.62;
 float a=smoothstep(0.,.32,d); if(a<=0.) discard; float isik=dot(q,vec2(-.35,.75))*.55+(n-.5)*1.5;
 vec3 c=mix(vec3(.10,.085,.13),vec3(.62,.58,.66),vF.r); c*=mix(.66,1.,smoothstep(-.20,.04,isik)); c*=mix(1.,1.28,smoothstep(.26,.50,isik)); c+=vec3(1.,.38,.08)*vF.b*(.45+.55*smoothstep(.1,-.5,q.y));
 a*=vF.a*der(); if(a<.004) discard; o=vec4(c*a,a); }`;
const mat = (fs, soft) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: fs, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, uniforms: { ...FXG, uN3: G.uN3, uTime: G.uTime, uSoft: { value: soft } } });
const kart = (fxs, n, fs, soft) => { const s = new Sprites(fxs, n, {}); s.o.material = mat(fs, soft); return s; };
export const alevKart = (fxs, n) => kart(fxs, n, ALEV, .08), dumanKart = (fxs, n) => kart(fxs, n, DUMAN, .55);
