// SDF -> surface nets: organik formlar (kafa, saç, el, terlik, skarabe...) koddan yontulur
import * as THREE from 'three';
const L=Math.hypot, mx=Math.max, mn=Math.min;
export const sph=(x,y,z,r)=>(a,b,c)=>L(a-x,b-y,c-z)-r;
export const ell=(x,y,z,rx,ry,rz)=>(a,b,c)=>{a-=x;b-=y;c-=z;const k0=L(a/rx,b/ry,c/rz),k1=L(a/rx/rx,b/ry/ry,c/rz/rz);return k1<1e-9?-mn(rx,ry,rz):k0*(k0-1)/k1;};
export const box=(x,y,z,hx,hy,hz,r=.02)=>(a,b,c)=>{const qx=Math.abs(a-x)-hx+r,qy=Math.abs(b-y)-hy+r,qz=Math.abs(c-z)-hz+r;return L(mx(qx,0),mx(qy,0),mx(qz,0))+mn(mx(qx,qy,qz),0)-r;};
export const cap=(p,q,r1,r2=r1)=>{const bx=q[0]-p[0],by=q[1]-p[1],bz=q[2]-p[2],bb=bx*bx+by*by+bz*bz;return(a,b,c)=>{const px=a-p[0],py=b-p[1],pz=c-p[2];const h=mx(0,mn(1,(px*bx+py*by+pz*bz)/bb));return L(px-bx*h,py-by*h,pz-bz*h)-(r1+(r2-r1)*h);};};
export const cyl=(x,y,z,r,h,rd=.01,taper=0)=>(a,b,c)=>{const rr=r+taper*(b-y);const d1=L(a-x,c-z)-rr+rd,d2=Math.abs(b-y)-h+rd;return mn(mx(d1,d2),0)+L(mx(d1,0),mx(d2,0))-rd;};
export const tor=(x,y,z,R,r,ax='y')=>(a,b,c)=>{a-=x;b-=y;c-=z;if(ax==='y')return L(L(a,c)-R,b)-r;if(ax==='z')return L(L(a,b)-R,c)-r;return L(L(b,c)-R,a)-r;};
export const smin=(a,b,k)=>{if(k<=0)return mn(a,b);const h=mx(k-Math.abs(a-b),0)/k;return mn(a,b)-h*h*k*.25;};
export const U=(k,...f)=>(a,b,c)=>{let d=f[0](a,b,c);for(let i=1;i<f.length;i++)d=smin(d,f[i](a,b,c),k);return d;};
export const sub=(f,g,k=.01)=>(a,b,c)=>-smin(-f(a,b,c),g(a,b,c),k);
export const isect=(f,g,k=.01)=>(a,b,c)=>-smin(-f(a,b,c),-g(a,b,c),k);
export const rotd=(f,ax,ang,o=[0,0,0])=>{const C=Math.cos(ang),S=Math.sin(ang);return(a,b,c)=>{a-=o[0];b-=o[1];c-=o[2];let x=a,y=b,z=c;if(ax==='x'){y=C*b+S*c;z=-S*b+C*c;}else if(ax==='y'){x=C*a-S*c;z=S*a+C*c;}else{x=C*a+S*b;y=-S*a+C*b;}return f(x+o[0],y+o[1],z+o[2]);};};
export const mirX=f=>(a,b,c)=>f(Math.abs(a),b,c);
// Ayrıntı çarpanı ve disk önbelleği: aynı biçim ikinci kez yontulmaz (parmak izi = biçimin örneklenmiş değerleri)
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
let DET=1; export const detay=x=>{DET=x;}; const ONB=path.resolve(import.meta.dirname,'../.onbellek');
export function mesh(f,b,res=56){
  res=Math.max(8,Math.round(res*DET)); const im=new Float64Array(263); for(let i=0;i<6;i++)im[i]=b[i]; im[6]=res; for(let i=0;i<256;i++){const r=k=>{const s=Math.sin(i*k+1.7)*4375.8545;return s-Math.floor(s);};im[7+i]=f(b[0]+(b[3]-b[0])*r(12.9898),b[1]+(b[4]-b[1])*r(78.233),b[2]+(b[5]-b[2])*r(37.719));}
  const an=path.join(ONB,crypto.createHash('sha1').update(new Uint8Array(im.buffer)).digest('hex').slice(0,20)+'.bin'); if(fs.existsSync(an)){const q=fs.readFileSync(an),B=q.buffer.slice(q.byteOffset,q.byteOffset+q.length),h=new Uint32Array(B,0,2),nv=h[0],nt=h[1];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(B,8,nv*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(B,8+nv*12,nv*3),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(B,8+nv*24,nv*2),2));g.setIndex(new THREE.BufferAttribute(new Uint32Array(B,8+nv*32,nt*3),1));return g;}
  const g=yont(f,b,res),P=g.attributes.position.array,N=g.attributes.normal.array,Uv=g.attributes.uv.array,X=Uint32Array.from(g.index.array); fs.mkdirSync(ONB,{recursive:true}); fs.writeFileSync(an+'.'+process.pid,Buffer.concat([new Uint32Array([P.length/3,X.length/3]),P,N,Uv,X].map(a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)))); fs.renameSync(an+'.'+process.pid,an); return g;}
function yont(f,b,res){ // b=[x0,y0,z0,x1,y1,z1]
  const sx=b[3]-b[0],sy=b[4]-b[1],sz=b[5]-b[2],h=mx(sx,sy,sz)/res;const nx=Math.ceil(sx/h)+2,ny=Math.ceil(sy/h)+2,nz=Math.ceil(sz/h)+2;const v=new Float32Array(nx*ny*nz);const I=(i,j,k)=>i+nx*(j+ny*k);
  const x0=b[0]-h*.5,y0=b[1]-h*.5,z0=b[2]-h*.5;
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)v[I(i,j,k)]=f(x0+i*h,y0+j*h,z0+k*h);
  const idx=new Int32Array(nx*ny*nz).fill(-1),P=[],N=[],T=[];const e=h*.05;
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;const c=[];for(let q=0;q<8;q++){const w=v[I(i+(q&1),j+((q>>1)&1),k+(q>>2))];c.push(w);if(w<0)m|=1<<q;}if(m===0||m===255)continue;
    let X=0,Y=0,Z=0,n=0;for(let a=0;a<8;a++)for(const bt of[1,2,4]){if(a&bt)continue;const q=a|bt;if((c[a]<0)===(c[q]<0))continue;const t=c[a]/(c[a]-c[q]);X+=(a&1)+(bt===1?t:0);Y+=((a>>1)&1)+(bt===2?t:0);Z+=(a>>2)+(bt===4?t:0);n++;}
    let px=x0+(i+X/n)*h,py=y0+(j+Y/n)*h,pz=z0+(k+Z/n)*h,gx,gy,gz,gl;
    for(let it=0;it<2;it++){gx=f(px+e,py,pz)-f(px-e,py,pz);gy=f(px,py+e,pz)-f(px,py-e,pz);gz=f(px,py,pz+e)-f(px,py,pz-e);gl=L(gx,gy,gz)||1;gx/=gl;gy/=gl;gz/=gl;const d=mx(-h*.6,mn(h*.6,f(px,py,pz)));px-=gx*d*.8;py-=gy*d*.8;pz-=gz*d*.8;}
    idx[I(i,j,k)]=P.length/3;P.push(px,py,pz);N.push(gx,gy,gz);}
  const quad=(a,b2,c,d,fl)=>{if(a<0||b2<0||c<0||d<0)return;fl?T.push(a,b2,c,a,c,d):T.push(a,c,b2,a,d,c);};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=v[I(i,j,k)]<0;
    if(s!==(v[I(i+1,j,k)]<0))quad(idx[I(i,j-1,k-1)],idx[I(i,j,k-1)],idx[I(i,j,k)],idx[I(i,j-1,k)],s);
    if(s!==(v[I(i,j+1,k)]<0))quad(idx[I(i-1,j,k-1)],idx[I(i-1,j,k)],idx[I(i,j,k)],idx[I(i,j,k-1)],s);
    if(s!==(v[I(i,j,k+1)]<0))quad(idx[I(i-1,j-1,k)],idx[I(i,j-1,k)],idx[I(i,j,k)],idx[I(i-1,j,k)],s);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));const uv=new Float32Array(P.length/3*2);for(let i=0;i<uv.length/2;i++){uv[i*2]=P[i*3];uv[i*2+1]=P[i*3+1];}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(T);return g;}
