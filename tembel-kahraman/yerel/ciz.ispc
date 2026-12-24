// Yazılımsal toon çizici (ISPC / AVX-512). src/gfx.js'teki WebGL hattının işlemcide çalışan karşılığı.
#define NEAR .05f
struct Mat { float color[3], shade[3], emi[3]; float paint, ps, emiK, rim, crease, gloss, flat_, mapMode; float decal[4], uvt[4]; float pat, patS, patK, bump, vc, inst; };
struct Glob { float keyDir[3], key[3], amb[3], rim[3], rimK, fog[3], fogD; float pl[32], pc[24]; float shm[16]; float shadowOn; float cam[3]; float ax[3], ay[3], az[3]; float tx, ty; float ao; float pxk; };
struct Tex { int w, h, n; const unsigned int32 * uniform mip[14]; };
typedef float<3> f3;
inline float dot3(f3 a, f3 b) { return a.x*b.x+a.y*b.y+a.z*b.z; }
inline float len(f3 a) { return sqrt(dot3(a,a)); }
inline f3 nrm(f3 a) { return a*rsqrt(max(dot3(a,a),1e-12f)); }
inline float sat(float x) { return clamp(x,0.f,1.f); }
inline float sst(float a, float b, float x) { float t=sat((x-a)/(b-a)); return t*t*(3.f-2.f*t); }
inline uniform float sst(uniform float a, uniform float b, uniform float x) { uniform float t=clamp((x-a)/(b-a),0.f,1.f); return t*t*(3.f-2.f*t); }
inline float mixf(float a, float b, float t) { return a+(b-a)*t; }
inline float fr(float x) { return x-floor(x); }
inline f3 mk(float x,float y,float z){ f3 r={x,y,z}; return r; }

// ---------------- köşe dönüşümü: nesne -> kırpma + ekran
export void xform(uniform const float px[], uniform const float py[], uniform const float pz[], uniform int n, uniform const float m[16], uniform float cx[], uniform float cy[], uniform float cw[], uniform float sx[], uniform float sy[], uniform float iw[], uniform float SW, uniform float SH) {
  foreach (i = 0 ... n) {
    float x=px[i],y=py[i],z=pz[i]; float X=m[0]*x+m[4]*y+m[8]*z+m[12], Y=m[1]*x+m[5]*y+m[9]*z+m[13], W=m[3]*x+m[7]*y+m[11]*z+m[15];
    cx[i]=X; cy[i]=Y; cw[i]=W; float q=rcp(W); bool ok=W>NEAR; iw[i]=ok?q:-1.f; sx[i]=(X*q*.5f+.5f)*SW; sy[i]=(Y*q*.5f+.5f)*SH;
  }
}
export void xformO(uniform const float px[], uniform const float py[], uniform const float pz[], uniform int n, uniform const float m[16], uniform float sx[], uniform float sy[], uniform float iw[], uniform float SW, uniform float SH) {
  foreach (i = 0 ... n) { float x=px[i],y=py[i],z=pz[i]; float X=m[0]*x+m[4]*y+m[8]*z+m[12], Y=m[1]*x+m[5]*y+m[9]*z+m[13], Z=m[2]*x+m[6]*y+m[10]*z+m[14]; sx[i]=(X*.5f+.5f)*SW; sy[i]=(Y*.5f+.5f)*SH; iw[i]=1.f-(Z*.5f+.5f)+.0001f; }
}
// ---------------- üçgen eleme: görünür olanları sıkıştır. side 0 ön,1 arka,2 iki yüz. Yakın düzlemi kesenler kes[] listesine
export uniform int cull(uniform const int idx[], uniform int nt, uniform const float sx[], uniform const float sy[], uniform const float iw[], uniform int side, uniform float SW, uniform float SH, uniform int out[], uniform int kes[], uniform int * uniform nk) {
  uniform int no=0, kk=0;
  foreach (t = 0 ... nt) {
    int a=idx[3*t], b=idx[3*t+1], c=idx[3*t+2]; float wa=iw[a], wb=iw[b], wc=iw[c];
    bool na=wa<0,nb=wb<0,nc=wc<0;
    cif (na|nb|nc) { if (!(na&nb&nc)) kk+=packed_store_active(&kes[kk], t); }
    else {
      float ax=sx[a],ay=sy[a],bx=sx[b],by=sy[b],dx=sx[c],dy=sy[c]; float ar=(bx-ax)*(dy-ay)-(dx-ax)*(by-ay);
      float x0=min(ax,min(bx,dx)),x1=max(ax,max(bx,dx)),y0=min(ay,min(by,dy)),y1=max(ay,max(by,dy));
      bool ok=(side==2?ar!=0:(side==0?ar>0:ar<0)) & x1>0 & y1>0 & x0<SW & y0<SH & ceil(x0-.5f)<=floor(x1-.5f) & ceil(y0-.5f)<=floor(y1-.5f);
      if (ok) no+=packed_store_active(&out[no], t);
    }
  }
  *nk=kk; return no;
}
// ---------------- tek üçgen tarama (örnek uzayı). dep: 1/w (büyük = yakın)
static inline void tri(uniform float ax,uniform float ay,uniform float aw,uniform float bx,uniform float by,uniform float bw,uniform float cx,uniform float cy,uniform float cw,uniform int id,uniform float dep[],uniform int tid[],uniform int ST,uniform int SW,uniform int SH) {
  uniform double ar=((uniform double)bx-ax)*((uniform double)cy-ay)-((uniform double)cx-ax)*((uniform double)by-ay); if (ar==0) return;
  uniform float s=ar<0?-1.f:1.f; if (ar<0) ar=-ar;
  uniform int x0=(uniform int)ceil(max(-1.f,min(ax,min(bx,cx))-.5f)), x1=(uniform int)floor(min((uniform float)SW,max(ax,max(bx,cx))-.5f)), y0=(uniform int)ceil(max(-1.f,min(ay,min(by,cy))-.5f)), y1=(uniform int)floor(min((uniform float)SH,max(ay,max(by,cy))-.5f));
  x0=max(x0,0);y0=max(y0,0);x1=min(x1,SW-1);y1=min(y1,SH-1); if (x0>x1||y0>y1) return;
  uniform double X=x0+.5d, Y=y0+.5d;
  uniform float A0=s*(by-cy),B0=s*(cx-bx),A1=s*(cy-ay),B1=s*(ax-cx),A2=s*(ay-by),B2=s*(bx-ax);
  uniform float e0=s*(((uniform double)cx-bx)*(Y-by)-((uniform double)cy-by)*(X-bx)), e1=s*(((uniform double)ax-cx)*(Y-cy)-((uniform double)ay-cy)*(X-cx)), e2=s*(((uniform double)bx-ax)*(Y-ay)-((uniform double)by-ay)*(X-ax));
  uniform float ia=1.d/ar; uniform float d0=(e0*aw+e1*bw+e2*cw)*ia, dx=(A0*aw+A1*bw+A2*cw)*ia, dy=(B0*aw+B1*bw+B2*cw)*ia;
  uniform bool gen=(x1-x0)>64;
  for (uniform int y=y0; y<=y1; y++) {
    uniform int xa=x0, xb=x1; uniform float r=y-y0; uniform float f0=e0+B0*r,f1=e1+B1*r,f2=e2+B2*r,fd=d0+dy*r;
    if (gen) { // geniş üçgen: satır aralığını çöz
      uniform float lo=0, hi=x1-x0;
      #define ARA(A,f) if (A>0) lo=max(lo,-f/A-1.f); else if (A<0) hi=min(hi,-f/A+1.f); else if (f<0) hi=-1;
      ARA(A0,f0) ARA(A1,f1) ARA(A2,f2)
      if (hi<lo) continue; xa=x0+(uniform int)lo; xb=min(x1,x0+(uniform int)hi+1);
    }
    uniform int o=y*ST;
    for (uniform int x=xa; x<=xb; x+=programCount) {
      varying float q=(x-x0)+programIndex; varying float d=fd+dx*q;
      varying bool ic_=(f0+A0*q>=0)&(f1+A1*q>=0)&(f2+A2*q>=0)&(x+programIndex<=xb);
      varying float od=*((varying float * uniform)&dep[o+x]); ic_=ic_&(d>od);
      if (any(ic_)) { *((varying float * uniform)&dep[o+x])=select(ic_,d,od); if (tid!=NULL) { varying int ot=*((varying int * uniform)&tid[o+x]); *((varying int * uniform)&tid[o+x])=select(ic_,id,ot); } }
    }
  }
}
export void rasterList(uniform const int idx[], uniform const int lst[], uniform int n, uniform const float sx[], uniform const float sy[], uniform const float iw[], uniform int id0, uniform float dep[], uniform int tid[], uniform int ST, uniform int SW, uniform int SH) {
  for (uniform int k=0;k<n;k++) { uniform int t=lst[k]*3; uniform int a=idx[t],b=idx[t+1],c=idx[t+2]; tri(sx[a],sy[a],iw[a],sx[b],sy[b],iw[b],sx[c],sy[c],iw[c],id0+k,dep,tid,ST,SW,SH); }
}
export void rasterOne(uniform const float p[9], uniform int id, uniform float dep[], uniform int tid[], uniform int ST, uniform int SW, uniform int SH) { tri(p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7],p[8],id,dep,tid,ST,SW,SH); }
export void temizle(uniform float dep[], uniform int tid[], uniform int n, uniform float d) { foreach(i=0...n) { dep[i]=d; } if (tid!=NULL) foreach(i=0...n) { tid[i]=-1; } }

// ---------------- piksel seviyesi: temsilci üçgen, 1/w, karışık mı
export void pikselSec(uniform const int tid[], uniform const float dep[], uniform const int triObj[], uniform int W, uniform int H, uniform int ST, uniform int ptid[], uniform int pobj[], uniform float pd[], uniform unsigned int8 mix_[]) {
  for (uniform int y=0;y<H;y++) { uniform const int * uniform a=&tid[2*y*ST]; uniform const int * uniform b=&tid[(2*y+1)*ST]; uniform const float * uniform da=&dep[2*y*ST]; uniform const float * uniform db=&dep[(2*y+1)*ST];
    foreach (x=0...W) {
      int t0=a[2*x],t1=a[2*x+1],t2=b[2*x],t3=b[2*x+1]; float d0=da[2*x],d1=da[2*x+1],d2=db[2*x],d3=db[2*x+1];
      int t=t0; float d=d0; if (d3>d) { d=d3; t=t3; } if (d1>d) { d=d1; t=t1; } if (d2>d) { d=d2; t=t2; }
      int o=-1; if (t>=0) o=triObj[t]; bool m=false;
      cif (t0!=t1|t0!=t2|t0!=t3) { int o0=-1,o1=-1,o2=-1,o3=-1; if(t0>=0)o0=triObj[t0]; if(t1>=0)o1=triObj[t1]; if(t2>=0)o2=triObj[t2]; if(t3>=0)o3=triObj[t3]; m=(o0!=o)|(o1!=o)|(o2!=o)|(o3!=o); }
      ptid[y*W+x]=t; pobj[y*W+x]=o; pd[y*W+x]=d; mix_[y*W+x]=m?1:0;
    } }
}
// ---------------- AO: 1/w ekranda doğrusaldır; karşılıklı iki örneğin ortalaması merkezden yakınsa köşe karanlıktır
export void aoHesap(uniform const float pd[], uniform int W, uniform int H, uniform float ao[], uniform int w2, uniform int h2, uniform float foc, uniform float rad) {
  static const uniform float ox[6]={1.f,.5f,-.5f,.45f,-.1f,-.62f}, oy[6]={0.f,.866f,.866f,.25f,.52f,.3f};
  for (uniform int y=0;y<h2;y++) foreach (x=0...w2) {
    int X=2*x,Y=2*y; float d=pd[Y*W+X]; float R=clamp(rad*foc*d,3.f,70.f); float s=0; float rot=((x&1)*2+(uniform int)(y&1))*.13f; float cs=1.f-rot*rot*.5f, sn=rot;
    for (uniform int k=0;k<6;k++) { float dx=(ox[k]*cs-oy[k]*sn)*R, dy=(ox[k]*sn+oy[k]*cs)*R; int x1=clamp(X+(int)dx,0,W-1),y1=clamp(Y+(int)dy,0,H-1),x2=clamp(X-(int)dx,0,W-1),y2=clamp(Y-(int)dy,0,H-1);
      #pragma ignore warning(perf)
      float a=pd[y1*W+x1],b=pd[y2*W+x2]; float q=((a+b)*.5f-d)/d; float lim=rad*d*1.6f; // görece derinlik farkı
      s+=q>0?sat(q/(lim+1e-5f)*2.2f)*sat(2.f-q/(lim+1e-5f)*.8f):0; }
    ao[y*w2+x]=d>0.006f?sat(s/6.f*1.5f):0;
  }
}
export void bulanik3(uniform float a[], uniform float t[], uniform int w, uniform int h) {
  for (uniform int y=0;y<h;y++) foreach(x=0...w) { int l=max(x-1,0),r=min(x+1,w-1),l2=max(x-2,0),r2=min(x+2,w-1);
    #pragma ignore warning(perf)
    t[y*w+x]=(a[y*w+x]*.3f+(a[y*w+l]+a[y*w+r])*.23f+(a[y*w+l2]+a[y*w+r2])*.12f); }
  for (uniform int y=0;y<h;y++) { uniform int u=max(y-1,0)*w,d=min(y+1,h-1)*w,u2=max(y-2,0)*w,d2=min(y+2,h-1)*w; foreach(x=0...w) a[y*w+x]=t[y*w+x]*.3f+(t[u+x]+t[d+x])*.23f+(t[u2+x]+t[d2+x])*.12f; }
}

// ---------------- gürültü ve doku
inline float h3(float x,float y,float z){ x=fr(x*.3183099f+.1f)*17.f; y=fr(y*.3183099f+.1f)*17.f; z=fr(z*.3183099f+.1f)*17.f; return fr(x*y*z*(x+y+z)); }
static float vn(f3 p){ float ix=floor(p.x),iy=floor(p.y),iz=floor(p.z); float fx=p.x-ix,fy=p.y-iy,fz=p.z-iz; fx=fx*fx*(3.f-2.f*fx);fy=fy*fy*(3.f-2.f*fy);fz=fz*fz*(3.f-2.f*fz);
  return mixf(mixf(mixf(h3(ix,iy,iz),h3(ix+1,iy,iz),fx),mixf(h3(ix,iy+1,iz),h3(ix+1,iy+1,iz),fx),fy),mixf(mixf(h3(ix,iy,iz+1),h3(ix+1,iy,iz+1),fx),mixf(h3(ix,iy+1,iz+1),h3(ix+1,iy+1,iz+1),fx),fy),fz); }
struct C4 { float r,g,b,a; };
static inline C4 bil(const uniform Tex * uniform T, float u, float v, int lv) {
  int w=max(T->w>>lv,1),h=max(T->h>>lv,1); float x=(u-floor(u))*w-.5f,y=(v-floor(v))*h-.5f; float fx=floor(x),fy=floor(y); float ax=x-fx,ay=y-fy; int x0=(int)fx,y0=(int)fy; x0=x0<0?w-1:x0; y0=y0<0?h-1:y0; int x1=x0+1>=w?0:x0+1,y1=y0+1>=h?0:y0+1; C4 o;
  unsigned int32 a,b,c,d;
  foreach_unique (l in lv) { uniform const unsigned int32 * uniform m=T->mip[l];
    #pragma ignore warning(perf)
    a=m[y0*w+x0];
    #pragma ignore warning(perf)
    b=m[y0*w+x1];
    #pragma ignore warning(perf)
    c=m[y1*w+x0];
    #pragma ignore warning(perf)
    d=m[y1*w+x1]; }
  float wa=(1-ax)*(1-ay),wb=ax*(1-ay),wc=(1-ax)*ay,wd=ax*ay; const uniform float k=1.f/255;
  #define CH(s) (((float)(int)((a>>s)&255)*wa+(float)(int)((b>>s)&255)*wb+(float)(int)((c>>s)&255)*wc+(float)(int)((d>>s)&255)*wd)*k)
  o.r=CH(0);o.g=CH(8);o.b=CH(16);o.a=CH(24); return o;
}
static C4 texs(const uniform Tex * uniform T, float u, float v, float ux, float vx, float uy, float vy) { // anizotropik: uzun eksen boyunca en çok 6 örnek
  float lx=sqrt(ux*ux*T->w*T->w+vx*vx*T->h*T->h), ly=sqrt(uy*uy*T->w*T->w+vy*vy*T->h*T->h); bool k=lx>ly; float M=max(max(lx,ly),1e-4f); float m=max(min(lx,ly),M/6.f); float du=k?ux:uy, dv=k?vx:vy;
  int lv=clamp((int)floor(log(max(m,1.f))*1.442695f+.35f),0,T->n-1); int n=clamp((int)ceil(M/max(m,1.f)-.1f),1,6); C4 s={0,0,0,0};
  for (uniform int i=0;i<6;i++) { if (none(i<n)) break; if (i<n) { float q=((i+.5f)/n-.5f); C4 c=bil(T,u+du*q,v+dv*q,lv); s.r+=c.r;s.g+=c.g;s.b+=c.b;s.a+=c.a; } }
  float r=rcp((float)n); s.r*=r;s.g*=r;s.b*=r;s.a*=r; return s;
}
inline float kayaH(f3 p) { return vn(p)*.55f+vn(p*2.3f+3.1f)*.3f+vn(p*5.1f+7.7f)*.18f; }

// ---------------- gölgelendirme: aynı çizim çağrısına ait nokta listesi
export void golgele(uniform const int pts[], uniform const int ptri[], uniform const float pxs[], uniform const float pys[], uniform int n,
  uniform const int triV[], uniform const int triObj[], uniform const float cx[], uniform const float cy[], uniform const float cw[],
  uniform const float * uniform px, uniform const float * uniform py, uniform const float * uniform pz, uniform const float * uniform nx, uniform const float * uniform ny, uniform const float * uniform nz, uniform const float * uniform uu, uniform const float * uniform vv, uniform const float * uniform vc,
  uniform const float objM[], uniform const int objVB[], uniform const float objSeed[], uniform const float objCol[], const uniform Mat * uniform m, const uniform Glob * uniform g, const uniform Tex * uniform tex, uniform const float sm[], uniform int SMN, uniform const float ao[], uniform int w2, uniform int h2,
  uniform float cr[], uniform float cg[], uniform float cb[], uniform float cf[], uniform float onx[], uniform float ony[], uniform float onz[], uniform int W, uniform int H) {
  uniform bool inst=m->inst>.5f; uniform int obj0=triObj[ptri[0]]; uniform float M0[12]; for(uniform int k=0;k<12;k++) M0[k]=objM[obj0*12+k];
  uniform f3 kd={g->keyDir[0],g->keyDir[1],g->keyDir[2]};
  foreach (i = 0 ... n) {
    int t=ptri[i]; float X=pxs[i]*(2.f/W)-1.f, Y=pys[i]*(2.f/H)-1.f; int ob=triObj[t]; int vb=inst?objVB[ob]:objVB[obj0];
    #pragma ignore warning(perf)
    int a=triV[3*t],b=triV[3*t+1],c=triV[3*t+2];
    #pragma ignore warning(perf)
    float xa=cx[a],ya=cy[a],wa=cw[a],xb=cx[b],yb=cy[b],wb=cw[b],xc=cx[c],yc=cy[c],wc=cw[c];
    // homojen kenar fonksiyonları: perspektif doğru ağırlıklar, türevleri de doğrusal
    float a0=yb*wc-yc*wb,b0=xc*wb-xb*wc,c0=xb*yc-xc*yb, a1=yc*wa-ya*wc,b1=xa*wc-xc*wa,c1=xc*ya-xa*yc, a2=ya*wb-yb*wa,b2=xb*wa-xa*wb,c2=xa*yb-xb*ya;
    float e0=a0*X+b0*Y+c0,e1=a1*X+b1*Y+c1,e2=a2*X+b2*Y+c2; float es=e0+e1+e2; float is_=rcp(es); float l0=e0*is_,l1=e1*is_,l2=e2*is_;
    // kenar piksellerinde üçgen dışına taşmayı sınırla
    l0=clamp(l0,-.5f,1.5f);l1=clamp(l1,-.5f,1.5f);l2=1.f-l0-l1; a-=vb;b-=vb;c-=vb;
    #pragma ignore warning(perf)
    f3 O={px[a]*l0+px[b]*l1+px[c]*l2,py[a]*l0+py[b]*l1+py[c]*l2,pz[a]*l0+pz[b]*l1+pz[c]*l2};
    #pragma ignore warning(perf)
    f3 NO={nx[a]*l0+nx[b]*l1+nx[c]*l2,ny[a]*l0+ny[b]*l1+ny[c]*l2,nz[a]*l0+nz[b]*l1+nz[c]*l2};
    f3 P,N; float seed=0; f3 base={m->color[0],m->color[1],m->color[2]};
    if (inst) { const int q=ob*12;
      #pragma ignore warning(perf)
      float m0=objM[q],m1=objM[q+1],m2=objM[q+2],m3=objM[q+3],m4=objM[q+4],m5=objM[q+5],m6=objM[q+6],m7=objM[q+7],m8=objM[q+8],m9=objM[q+9],m10=objM[q+10],m11=objM[q+11];
      P=mk(m0*O.x+m1*O.y+m2*O.z+m3,m4*O.x+m5*O.y+m6*O.z+m7,m8*O.x+m9*O.y+m10*O.z+m11); N=mk(m0*NO.x+m1*NO.y+m2*NO.z,m4*NO.x+m5*NO.y+m6*NO.z,m8*NO.x+m9*NO.y+m10*NO.z);
      #pragma ignore warning(perf)
      seed=objSeed[ob];
      #pragma ignore warning(perf)
      f3 ic={objCol[ob*3],objCol[ob*3+1],objCol[ob*3+2]}; base=base*ic; }
    else { P=mk(M0[0]*O.x+M0[1]*O.y+M0[2]*O.z+M0[3],M0[4]*O.x+M0[5]*O.y+M0[6]*O.z+M0[7],M0[8]*O.x+M0[9]*O.y+M0[10]*O.z+M0[11]); N=mk(M0[0]*NO.x+M0[1]*NO.y+M0[2]*NO.z,M0[4]*NO.x+M0[5]*NO.y+M0[6]*NO.z,M0[8]*NO.x+M0[9]*NO.y+M0[10]*NO.z); }
    if (vc!=NULL) {
      #pragma ignore warning(perf)
      f3 k={vc[a*3]*l0+vc[b*3]*l1+vc[c*3]*l2,vc[a*3+1]*l0+vc[b*3+1]*l1+vc[c*3+1]*l2,vc[a*3+2]*l0+vc[b*3+2]*l1+vc[c*3+2]*l2}; base=base*k; }
    N=nrm(N); f3 cam={g->cam[0],g->cam[1],g->cam[2]}; f3 Vd=cam-P; float dist=len(Vd); f3 V=Vd*rcp(dist);
    float dn=dot3(N,V); // yüzeyin arkası görünüyorsa normali çevir (geometrik yön yaklaşık olarak bakıştan)
    if (es<0) N=N*-1.f;
    float al=0; float foot=dist*g->pxk;
    uniform int mode=(uniform int)m->mapMode;
    if (mode>0) {
      if (mode==2) { float u=(O.x-m->decal[0])/m->decal[2]+.5f,v=(O.y-m->decal[1])/m->decal[3]+.5f; cif (NO.z>.05f & u>0 & u<1 & v>0 & v<1) { float d=foot/m->decal[2]*1.1f; float d2=foot/m->decal[3]*1.1f; C4 q=texs(tex,u,v,d,0,0,d2); if (q.a>.002f) { float r=rcp(q.a); base=base*(1-q.a)+mk(q.r,q.g,q.b); } al=q.a; } }
      else if (uu!=NULL) {
        #pragma ignore warning(perf)
        float ua=uu[a],ub=uu[b],uc=uu[c],va=vv[a],vb_=vv[b],vc_=vv[c]; float u=(ua*l0+ub*l1+uc*l2)*m->uvt[0]+m->uvt[2],v=(va*l0+vb_*l1+vc_*l2)*m->uvt[1]+m->uvt[3];
        uniform float hx=2.f/W,hy=2.f/H; float ax=a0*hx,bx=a1*hx,cxx=a2*hx; float sx=(ax+bx+cxx); float ay=b0*hy,by=b1*hy,cyy=b2*hy; float sy=ay+by+cyy; float U0=(ua*l0+ub*l1+uc*l2),V0=(va*l0+vb_*l1+vc_*l2);
        float ux=((ua*ax+ub*bx+uc*cxx)-U0*sx)*is_*m->uvt[0],vx=((va*ax+vb_*bx+vc_*cxx)-V0*sx)*is_*m->uvt[1],uy=((ua*ay+ub*by+uc*cyy)-U0*sy)*is_*m->uvt[0],vy=((va*ay+vb_*by+vc_*cyy)-V0*sy)*is_*m->uvt[1];
        C4 q=texs(tex,u,v,ux,vx,uy,vy); if (mode==1) base=base*(1-q.a)+base*mk(q.r,q.g,q.b); else base=base*(1-q.a)+mk(q.r,q.g,q.b); }
    }
    // ---- boya lekesi + fırça izi
    f3 pp=O*m->ps+seed*13.f; float pn=vn(pp)*.6f+vn(pp*2.7f+5.f)*.3f+vn(mk(pp.x*9.f,pp.y*1.3f,pp.z*9.f))*.25f; base=base*(1.f+m->paint*(pn-.58f)*(1.f-al*.8f));
    // ---- malzeme deseni
    uniform int pat=(uniform int)m->pat;
    if (pat>0) { uniform float S=m->patS,K=m->patK; f3 q=O*S+seed*7.f; float fd=sat(1.6f-foot*S*3.f), fd2=sat(1.4f-foot*S*14.f);
      if (pat==1||pat==7||pat==8) { f3 w=pat==1?mk(q.x*7.f,q.y*.5f,q.z*7.f):(pat==7?mk(q.x*.5f,q.y*7.f,q.z*7.f):mk(q.x*7.f,q.y*7.f,q.z*.5f)); float n1=vn(w*.5f); float r=fr(n1*5.f+w.x*.15f+w.y*.15f); float ln=sst(.0f,.18f,r)*sst(1.f,.75f,r); float f2=vn(mk(w.x*4.f,w.y*4.f,w.z*4.f)); base=base*(1.f-K*fd*((1.f-ln)*.38f+(f2-.45f)*.45f*fd2+(n1-.5f)*.3f)); }
      else if (pat==2) { float hN=kayaH(q); float ck=abs(vn(q*.9f+11.f)-.5f); float cr_=sst(.035f,.0f,ck)*sst(.35f,.6f,vn(q*.5f+3.f)); float sp=vn(q*13.f); base=base*(1.f+K*((hN-.5f)*1.0f+(sp-.5f)*.35f*fd2-cr_*.55f*fd));
        uniform float e=.22f; float hx=kayaH(q+mk(e,0,0)),hy=kayaH(q+mk(0,e,0)),hz=kayaH(q+mk(0,0,e)); f3 gr={hx-hN,hy-hN,hz-hN}; f3 gw=inst?gr:mk(M0[0]*gr.x+M0[1]*gr.y+M0[2]*gr.z,M0[4]*gr.x+M0[5]*gr.y+M0[6]*gr.z,M0[8]*gr.x+M0[9]*gr.y+M0[10]*gr.z); N=nrm(N-gw*(m->bump*3.2f*fd)); }
      else if (pat==3) { float w1=sin(q.x*62.f)*sin(q.y*62.f+q.z*62.f); float fo=vn(mk(q.x*3.f,q.y*1.2f,q.z*3.f)); base=base*(1.f+K*(w1*.16f*sat(1.3f-foot*S*30.f)+(fo-.5f)*.5f)); }
      else if (pat==4) { float s1=vn(mk(q.x*5.f,q.y*70.f,q.z*5.f)),s2=vn(q*2.2f),s3=vn(mk(q.x*40.f+q.y*24.f,q.y*2.f,q.z*30.f)); base=base*(1.f+K*((s1-.5f)*.5f*fd2+(s2-.5f)*.6f-sst(.78f,.86f,s3)*.4f*fd2)); }
      else if (pat==5) { f3 r1=mk(q.x*.80f+q.z*.60f,q.y+3.1f,q.z*.80f-q.x*.60f),r2=mk(q.x*.42f-q.z*.91f,q.y+7.7f,q.z*.42f+q.x*.91f); float n1=.5f*(vn(r1*.35f)+vn(r2*.61f+5.f)),n2=.5f*(vn(r2*1.7f+3.f)+vn(r1*2.9f)),n3=.5f*(vn(r1*9.f)+vn(r2*14.f)); base=base*(1.f+K*((n1-.5f)*1.1f+(n2-.5f)*.8f*fd+(n3-.5f)*.9f*fd2)); }
      else if (pat==6) { float n1=vn(q*.6f),n2=vn(q*6.f),n3=vn(q*19.f); base=base*(1.f+K*((n1-.5f)*.55f+(n2-.5f)*.3f*fd+(n3-.5f)*.35f*fd2)); }
    }
    // ---- ışık
    float ndl=N.x*kd.x+N.y*kd.y+N.z*kd.z; float sh=1.f;
    if (g->shadowOn>.5f) { float wx=P.x+N.x*.03f,wy=P.y+N.y*.03f,wz=P.z+N.z*.03f; float sx=(g->shm[0]*wx+g->shm[4]*wy+g->shm[8]*wz+g->shm[12])*.5f+.5f,sy=(g->shm[1]*wx+g->shm[5]*wy+g->shm[9]*wz+g->shm[13])*.5f+.5f,sz=1.f-((g->shm[2]*wx+g->shm[6]*wy+g->shm[10]*wz+g->shm[14])*.5f+.5f)+.0001f;
      cif (sx>.002f&sy>.002f&sx<.998f&sy<.998f&sz<1.f&sz>0&ndl>-.1f) { float fx=sx*SMN-.5f,fy=sy*SMN-.5f; int ix=(int)floor(fx),iy=(int)floor(fy); float ax=fx-ix,ay=fy-iy; float r=0;
        for (uniform int v=-1;v<=2;v++) for (uniform int u=-1;u<=2;u++) { float wu=u==-1?1.f-ax:(u==2?ax:1.f), wv=v==-1?1.f-ay:(v==2?ay:1.f);
          #pragma ignore warning(perf)
          float z=sm[clamp(iy+v,0,SMN-1)*SMN+clamp(ix+u,0,SMN-1)]; r+=wu*wv*(sz+.0014f>=z?1.f:0.f); }
        sh=sst(.22f,.78f,r/9.f); } }
    float lit=sst(-.03f,.05f,ndl+(pn-.55f)*.10f)*sh;
    int ax=clamp((int)(pxs[i]*.5f),0,w2-1),ay=clamp((int)(pys[i]*.5f),0,h2-1);
    #pragma ignore warning(perf)
    float aoV=ao[ay*w2+ax]*g->ao;
    float am=(.86f+.2f*N.y)*(1.f-aoV), kk=lit*(.86f+.14f*sst(0.f,1.f,ndl))*(1.f-aoV*.35f);
    f3 Lc={g->amb[0]*am*m->shade[0]+g->key[0]*kk,g->amb[1]*am*m->shade[1]+g->key[1]*kk,g->amb[2]*am*m->shade[2]+g->key[2]*kk};
    for (uniform int k=0;k<8;k++) { if (g->pc[k*3]+g->pc[k*3+1]+g->pc[k*3+2]<=0) continue; f3 d={g->pl[k*4]-P.x,g->pl[k*4+1]-P.y,g->pl[k*4+2]-P.z}; float l=len(d); float at=sat(1.f-l/g->pl[k*4+3]); at*=at; float nl=dot3(N,d)*rcp(l+1e-4f); at*=(sst(-.12f,.10f,nl)*.75f+.25f*max(nl,0.f)+.08f)*(1.f-aoV*.5f); Lc.x+=g->pc[k*3]*at;Lc.y+=g->pc[k*3+1]*at;Lc.z+=g->pc[k*3+2]*at; }
    uniform float fl=m->flat_; Lc=Lc*(1.f-fl)+fl; f3 col=base*Lc;
    float fre=1.f-max(dot3(N,V),0.f); float rk=g->rimK*m->rim*sst(.62f,.78f,fre)*(.35f+.65f*sst(-.2f,.5f,ndl)); col.x+=g->rim[0]*rk*(base.x*.6f+.25f);col.y+=g->rim[1]*rk*(base.y*.6f+.25f);col.z+=g->rim[2]*rk*(base.z*.6f+.25f);
    if (m->gloss>0) { f3 hh=nrm(mk(V.x+kd.x,V.y+kd.y,V.z+kd.z)); float s=m->gloss*sst(.955f,.975f,dot3(N,hh))*(.3f+.7f*sh); col=col+mk(s,s*.97f,s*.9f); float dd=2.f*dot3(N,V); f3 r=N*dd-V; float q=m->gloss*.35f*sst(.25f,.3f,sin(r.y*9.f+r.x*3.f))*.8f; col=col+base*q; }
    col.x+=m->emi[0]*m->emiK;col.y+=m->emi[1]*m->emiK;col.z+=m->emi[2]*m->emiK;
    float fg=1.f-exp(-pow(max(dist*g->fogD,1e-4f),1.6f)); float fk=fg*(1.f-.75f*clamp(m->emiK,0.f,1.f)); if (m->pat==9.f) fk=0.f; 
    int o=pts[i];
    #pragma ignore warning(perf)
    cr[o]=mixf(col.x,g->fog[0],fk);
    #pragma ignore warning(perf)
    cg[o]=mixf(col.y,g->fog[1],fk);
    #pragma ignore warning(perf)
    cb[o]=mixf(col.z,g->fog[2],fk);
    #pragma ignore warning(perf)
    cf[o]=fg;
    if (onx!=NULL) {
      #pragma ignore warning(perf)
      onx[o]=N.x;
      #pragma ignore warning(perf)
      ony[o]=N.y;
      #pragma ignore warning(perf)
      onz[o]=N.z; }
  }
}
// ---------------- kontur adayları: 5x5 komşulukta kimlik, derinlik ya da normal farkı
export uniform int aday(uniform const int pobj[], uniform const float pd[], uniform const unsigned int8 mx[], uniform const float nx[], uniform const float ny[], uniform const float nz[], uniform const float objId[], uniform int W, uniform int H, uniform int lst[]) {
  static const uniform int ox[8]={2,-2,0,0,1,-1,1,-1}, oy[8]={0,0,2,-2,1,-1,-1,1}; uniform int n=0;
  for (uniform int y=2;y<H-2;y++) { uniform int o=y*W;
    foreach (x=2 ... W-2) { int i=o+x; int a=pobj[i]; float d=pd[i],X=nx[i],Y=ny[i],Z=nz[i]; int e=mx[i]!=0?1:0;
      for (uniform int k=0;k<8;k++) { int q=i+oy[k]*W+ox[k]; float db=pd[q]; float dt=X*nx[q]+Y*ny[q]+Z*nz[q]; if (a!=pobj[q] || abs(db-d)>.085f*max(d,db) || dt<.68f) e=1; }
      if (e!=0) n+=packed_store_active(&lst[n],i); } }
  return n;
}
// kontur: her aday pikselin 4 örneği için 12 yönlü arama. Sonuç: örnek başına mürekkep; renkler ek (kenar) noktalarla birleşir
export void kontur(uniform const int lst[], uniform int n, uniform const int tid[], uniform const float dep[], uniform int ST, uniform int SW, uniform int SH, uniform const int triObj[], uniform const float objId[], uniform const float nx[], uniform const float ny[], uniform const float nz[], uniform const float cf[], uniform int W, uniform float R, uniform const float ink[3], uniform const float er[], uniform const float eg[], uniform const float eb[], uniform const int eno[], uniform float cr[], uniform float cg[], uniform float cb[], uniform const float bg[3], uniform float tr[], uniform float tg[], uniform float tb[]) {
  static const uniform float co[12]={1.f,.866f,.5f,0.f,-.5f,-.866f,-1.f,-.866f,-.5f,0.f,.5f,.866f}, si[12]={0.f,.5f,.866f,1.f,.866f,.5f,0.f,-.5f,-.866f,-1.f,-.866f,-.5f};
  foreach (i=0...n) { int p=lst[i]; int px=p%W,py=p/W; float sr=0,sg=0,sb=0;
    #pragma ignore warning(perf)
    float r0=cr[p],g0=cg[p],b0=cb[p],fg0=cf[p]; int en=eno[p];
    #pragma ignore warning(perf)
    float NX=nx[p],NY=ny[p],NZ=nz[p];
    for (uniform int s=0;s<4;s++) { int X=2*px+(s&1),Y=2*py+(s>>1);
      #pragma ignore warning(perf)
      int t=tid[Y*ST+X];
      #pragma ignore warning(perf)
      float iv=dep[Y*ST+X]; float d=rcp(max(iv,.004f)); float id=0; if (t>=0) {
        #pragma ignore warning(perf)
        id=objId[triObj[t]]; }
      float e=0,dm=d,fg=fg0; float rr=2.f*R*mixf(1.f,.42f,sst(6.f,34.f,d));
      for (uniform int k=0;k<12;k++) { int x=clamp((int)round(X+co[k]*rr),0,SW-1),y=clamp((int)round(Y+si[k]*rr),0,SH-1);
        #pragma ignore warning(perf)
        int t2=tid[y*ST+x];
        #pragma ignore warning(perf)
        float d2=rcp(max(dep[y*ST+x],.004f)); float i2=0; if (t2>=0) {
          #pragma ignore warning(perf)
          i2=objId[triObj[t2]]; }
        cif (abs(id)<2030.f & abs(i2)<2030.f) {
          if (abs(abs(i2)-abs(id))>.5f) { e=1; if (d2<dm) { dm=d2;
              #pragma ignore warning(perf)
              fg=cf[(y>>1)*W+(x>>1)]; } }
          else { if (id>0) { int q=(y>>1)*W+(x>>1);
              #pragma ignore warning(perf)
              float dt=NX*nx[q]+NY*ny[q]+NZ*nz[q]; e=max(e,.92f*sst(.68f,.56f,dt)); }
            e=max(e,sst(.08f,.11f,abs(d2-d)/d)); } } }
      float fade=(1.f-fg)*(1.f-.45f*sst(6.f,54.4f,dm)); e*=fade; float r=r0,g=g0,b=b0;
      if (en>=0) {
        #pragma ignore warning(perf)
        r=er[en*4+s];
        #pragma ignore warning(perf)
        g=eg[en*4+s];
        #pragma ignore warning(perf)
        b=eb[en*4+s]; }
      sr+=mixf(r,ink[0],e);sg+=mixf(g,ink[1],e);sb+=mixf(b,ink[2],e); }
    tr[i]=sr*.25f;tg[i]=sg*.25f;tb[i]=sb*.25f; }
  foreach (i=0...n) { int p=lst[i];
    #pragma ignore warning(perf)
    cr[p]=tr[i];
    #pragma ignore warning(perf)
    cg[p]=tg[i];
    #pragma ignore warning(perf)
    cb[p]=tb[i]; }
}
// ---------------- FX kartı (ışık, duman, parıltı): q = 4 köşe kırpma uzayı (x,y,w) uv: (0,1)(1,1)(0,0)(1,0)
export void fxkart(uniform const float q[12], uniform const float col[4], uniform int kind, uniform bool add, uniform float soft, const uniform Tex * uniform tex, uniform const float pd[], uniform float cr[], uniform float cg[], uniform float cb[], uniform int W, uniform int H) {
  uniform float x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for (uniform int k=0;k<4;k++) { if (q[k*3+2]<NEAR) return; uniform float x=(q[k*3]/q[k*3+2]*.5f+.5f)*W,y=(q[k*3+1]/q[k*3+2]*.5f+.5f)*H; x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y); }
  uniform int X0=max(0,(uniform int)floor(x0)),X1=min(W-1,(uniform int)ceil(x1)),Y0=max(0,(uniform int)floor(y0)),Y1=min(H-1,(uniform int)ceil(y1)); if (X0>X1||Y0>Y1) return;
  for (uniform int T=0;T<2;T++) { uniform int ia=T==0?0:2,ib=T==0?2:3,ic=1; uniform float ua=T==0?0:0,va=T==0?1:0,ub=T==0?0:1,vb=0,uc=1,vc=1;
    uniform float xa=q[ia*3],ya=q[ia*3+1],wa=q[ia*3+2],xb=q[ib*3],yb=q[ib*3+1],wb=q[ib*3+2],xc=q[ic*3],yc=q[ic*3+1],wc=q[ic*3+2];
    uniform float a0=yb*wc-yc*wb,b0=xc*wb-xb*wc,c0=xb*yc-xc*yb, a1=yc*wa-ya*wc,b1=xa*wc-xc*wa,c1=xc*ya-xa*yc, a2=ya*wb-yb*wa,b2=xb*wa-xa*wb,c2=xa*yb-xb*ya;
    for (uniform int y=Y0;y<=Y1;y++) { uniform float Y=(y+.5f)*2.f/H-1.f; foreach (x=X0...X1+1) { float X=(x+.5f)*(2.f/W)-1.f; float e0=a0*X+b0*Y+c0,e1=a1*X+b1*Y+c1,e2=a2*X+b2*Y+c2; float s=e0+e1+e2; bool ic_=s>0?(e0>=0&e1>=0&(T==0?e2>=0:e2>=0)):(e0<=0&e1<=0&e2<=0);
      cif (ic_) { float is_=rcp(s); float l0=e0*is_,l1=e1*is_,l2=e2*is_; float u=ua*l0+ub*l1+uc*l2,v=va*l0+vb*l1+vc*l2; float dz=wa*l0+wb*l1+wc*l2; float qx=u*2-1,qy=v*2-1; float r=sqrt(qx*qx+qy*qy); float a=1; float R=col[0],G=col[1],B=col[2];
        if (kind==0) { float k=max(1.f-r,0.f); a=k*k*(1.f+.0f*k); } else if (kind==1) { C4 m=bil(tex,u,v,0); a=m.a; R*=m.r;G*=m.g;B*=m.b; } else if (kind==2) { float ax=abs(qx); a=(1.f-sst(.2f,1.f,v))*sst(0.f,.06f,v+.06f)*(1.f-ax*ax*ax); } else if (kind==3) a=1.f-sst(.82f,.98f,r); else if (kind==4) { float ax=abs(qx),ay=abs(qy); float s2=max(0.f,1.f-ax*14.f)*pow(max(0.f,1.f-ay),1.5f)+max(0.f,1.f-ay*14.f)*pow(max(0.f,1.f-ax),1.5f); float k=max(1.f-r*2.6f,0.f); a=min(1.f,s2+k*k); } else if (kind==5) a=1.f-sst(.3f,1.f,r); else a=sst(.80f,.86f,r)*(1.f-sst(.93f,.99f,r));
        int o=y*W+x; float ds=rcp(max(pd[o],.004f)); a*=sat((ds-dz)/soft)*sat((dz-.1f)*3.f)*col[3]; float ia=add?1.f:1.f-a; cr[o]=cr[o]*ia+R*a; cg[o]=cg[o]*ia+G*a; cb[o]=cb[o]*ia+B*a; } } } }
}
// ---------------- son işlem
export void kucult(uniform const float cr[], uniform const float cg[], uniform const float cb[], uniform const float pd[], uniform int W, uniform int H, uniform float foc, uniform float ap, uniform float ifoc, uniform float br[], uniform float bg[], uniform float bb[], uniform float dr[], uniform float dg[], uniform float db[], uniform float dw[]) {
  uniform int w=W/4,h=H/4; for (uniform int y=0;y<h;y++) foreach (x=0...w) { float r=0,g=0,b=0,qr=0,qg=0,qb=0,qw=0; for (uniform int j=0;j<4;j++) for (uniform int i=0;i<4;i++) { int o=(y*4+j)*W+x*4+i;
      #pragma ignore warning(perf)
      float R=min(cr[o],3.f),G=min(cg[o],3.f),B=min(cb[o],3.f),d=pd[o]; r+=R;g+=G;b+=B; float c=sat(abs(d-ifoc)*foc*ap*.6f-.25f)+.0005f; qr+=R*c;qg+=G*c;qb+=B*c;qw+=c; }
    int o=y*w+x; r*=.0625f;g*=.0625f;b*=.0625f; float l=max(r,max(g,b)); float k=sst(.92f,1.5f,l); br[o]=r*k;bg[o]=g*k;bb[o]=b*k; dr[o]=qr;dg[o]=qg;db[o]=qb;dw[o]=qw; }
}
export void gauss(uniform float a[], uniform float t[], uniform int w, uniform int h, uniform int R, uniform float s) {
  uniform float k[32]; uniform float S=0; for (uniform int i=-R;i<=R;i++) S+=(k[i+R]=exp(-(uniform float)(i*i)/s)); for (uniform int i=0;i<=2*R;i++) k[i]/=S;
  uniform float row[2200]; for (uniform int y=0;y<h;y++) { for (uniform int i=0;i<R;i++) { row[i]=a[y*w]; row[R+w+i]=a[y*w+w-1]; } foreach (x=0...w) row[R+x]=a[y*w+x]; foreach (x=0...w) { float v=0; for (uniform int i=0;i<=2*R;i++) v+=row[x+i]*k[i]; t[y*w+x]=v; } }
  for (uniform int y=0;y<h;y++) foreach (x=0...w) { float v=0; for (uniform int i=-R;i<=R;i++) v+=t[clamp(y+i,0,h-1)*w+x]*k[i+R]; a[y*w+x]=v; }
}
struct Fin { float tint[3]; float vig, bloom, flash; float flashC[3]; float lines, lt; float lc[2]; float sat, black, iris; float foc, ap, ifoc; float wake; };
inline float bi(uniform const float a[], uniform int w, int x0, int x1, uniform int y0, uniform int y1, float ax, uniform float ay) {
  #pragma ignore warning(perf)
  float p=a[y0*w+x0],q=a[y0*w+x1],r=a[y1*w+x0],s=a[y1*w+x1]; return mixf(mixf(p,q,ax),mixf(r,s,ax),ay); }
inline float hs(float x) { return fr(sin(x*127.1f)*43758.5453f); }
export void bitir(uniform const float cr[], uniform const float cg[], uniform const float cb[], uniform const float pd[], uniform const float br[], uniform const float bg[], uniform const float bb[], uniform const float dr[], uniform const float dg[], uniform const float db[], uniform const float dw[], uniform int W, uniform int H, const uniform Fin * uniform f, uniform const unsigned int32 * uniform ov, uniform int kare, uniform float oR[], uniform float oG[], uniform float oB[]) {
  uniform int w=W/4,h=H/4; uniform float as=(uniform float)W/H;
  for (uniform int y=0;y<H;y++) { uniform float vy=(y+.5f)/H; uniform float fy=(y+.5f)*.25f-.5f; uniform int y0=clamp((uniform int)floor(fy),0,h-1); uniform int y1=min(y0+1,h-1); uniform float ay=clamp(fy-y0,0.f,1.f);
    foreach (x=0...W) { int o=y*W+x; float vx=(x+.5f)/W; float fx=(x+.5f)*.25f-.5f; int x0=clamp((int)floor(fx),0,w-1); int x1=min(x0+1,w-1); float ax=sat(fx-x0);
      float R=cr[o],G=cg[o],B=cb[o];
      if (f->ap>0) { float c=abs(pd[o]-f->ifoc)*f->foc*f->ap; float k=sat(c*.42f-.35f); cif (k>0) { float q=rcp(bi(dw,w,x0,x1,y0,y1,ax,ay)+1e-5f); R=mixf(R,bi(dr,w,x0,x1,y0,y1,ax,ay)*q,k);G=mixf(G,bi(dg,w,x0,x1,y0,y1,ax,ay)*q,k);B=mixf(B,bi(db,w,x0,x1,y0,y1,ax,ay)*q,k); } }
      R=(R+bi(br,w,x0,x1,y0,y1,ax,ay)*f->bloom)*f->tint[0];G=(G+bi(bg,w,x0,x1,y0,y1,ax,ay)*f->bloom)*f->tint[1];B=(B+bi(bb,w,x0,x1,y0,y1,ax,ay)*f->bloom)*f->tint[2];
      float l=R*.3f+G*.59f+B*.11f; R=mixf(l,R,f->sat);G=mixf(l,G,f->sat);B=mixf(l,B,f->sat);
      #define TM(C) C=max(C,0.f); C=C/(1.f+max(C-.82f,0.f)*.75f); C=mixf(C,C*C*(3.f-2.f*C),.22f);
      TM(R) TM(G) TM(B)
      if (f->lines>0) { float px=(vx-f->lc[0])*as,py=vy-f->lc[1]; float a=atan2(py,px)*.159155f+.5f,r=sqrt(px*px+py*py),s=0; for (uniform int k=0;k<2;k++) { uniform float n=k==0?150.f:90.f; float ce=floor(a*n); float rn=hs(ce+floor(f->lt*24.f)*7.f+k*31.f); float ff=abs(fr(a*n)-.5f)*2.f; float le=.42f+.5f*hs(ce*3.1f+k); if (rn>=.80f) s+=sst(.55f*sst(le,1.1f,r)+.02f,0.f,ff)*sst(le,le+.25f,r); } float q=sat(s)*f->lines*.55f; R=mixf(R,.95f,q);G=mixf(G,.97f,q);B=mixf(B,1.f,q); }
      float qx=(vx-.5f)*1.25f,qy=(vy-.5f)*1.1f; float vg=1.f-f->vig*sst(.32f,.95f,sqrt(qx*qx+qy*qy)); R*=vg;G*=vg;B*=vg;
      R=mixf(R,f->flashC[0],f->flash);G=mixf(G,f->flashC[1],f->flash);B=mixf(B,f->flashC[2],f->flash); uniform float bk=1.f-f->black; R*=bk;G*=bk;B*=bk;
      if (ov!=NULL) { unsigned int32 c=ov[(H-1-y)*W+x]; float a=1.f-(float)(int)(c>>24)*(1.f/255); R=R*a+(float)(int)(c&255)*(1.f/255);G=G*a+(float)(int)((c>>8)&255)*(1.f/255);B=B*a+(float)(int)((c>>16)&255)*(1.f/255); }
      if (f->iris<4) { float px=(vx-f->lc[0])*as,py=vy-f->lc[1]; float k=sst(f->iris-.004f,f->iris+.004f,sqrt(px*px+py*py)); R=mixf(R,.02f,k);G=mixf(G,.015f,k);B=mixf(B,.03f,k); }
      unsigned int32 hh=(unsigned int32)(o*(unsigned int32)2654435761)^(unsigned int32)(kare*(uniform unsigned int32)40503); hh^=hh>>15; hh*=0x2c1b3c6d; hh^=hh>>12; float gn=((float)(int)(hh&0xffff)*(1.f/65535)-.5f)*.012f; int yy=(H-1-y)*W+x; oR[yy]=sat(R+gn);oG[yy]=sat(G+gn);oB[yy]=sat(B+gn); } }
}
export void yuv(uniform const float R[], uniform const float G[], uniform const float B[], uniform int W, uniform int H, uniform unsigned int8 Y[], uniform unsigned int8 U[], uniform unsigned int8 V[]) {
  foreach (i=0...W*H) Y[i]=(unsigned int8)(int)(16.5f+219.f*(.2126f*R[i]+.7152f*G[i]+.0722f*B[i]));
  for (uniform int y=0;y<H/2;y++) foreach (x=0...W/2) { int a=(2*y)*W+2*x; int b=a+W;
    #pragma ignore warning(perf)
    float r=(R[a]+R[a+1]+R[b]+R[b+1])*.25f,g=(G[a]+G[a+1]+G[b]+G[b+1])*.25f,bl=(B[a]+B[a+1]+B[b]+B[b+1])*.25f; float l=.2126f*r+.7152f*g+.0722f*bl; U[y*(W/2)+x]=(unsigned int8)(int)(128.5f+224.f*(bl-l)/1.8556f); V[y*(W/2)+x]=(unsigned int8)(int)(128.5f+224.f*(r-l)/1.5748f); }
}
