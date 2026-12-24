// Node eklentisi: sahne kaydını alır, kareyi çizer, YUV420 döndürür. Tek iş parçacığı; paralellik süreç düzeyinde.
#include <node_api.h>
#include <vector>
#include <cstring>
#include <cmath>
#include <cstdlib>
#include <cstdio>
#include <chrono>
#include "ciz_ispc.h"
using namespace ispc; typedef std::vector<float> VF; typedef std::vector<int> VI;
static double simdi(){ return std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now().time_since_epoch()).count(); }
struct Mesh{ int nv=0,nt=0; VF p[3],n[3],u,v,c; VI idx; float bs[4]={0,0,0,0}; };
struct Doku{ int w=0,h=0; std::vector<std::vector<uint32_t>> m; };
static std::vector<Mesh> MS; static std::vector<Doku> TX;
static int W,H,SW,SH,ST; static const int SM=2048;
static float *dep,*pd,*sm,*ao,*aot,*cr,*cg,*cb,*cf,*nx,*ny,*nz,*oR,*oG,*oB,*q4[14]; static int *tid,*ptid,*pobj,*eno,*lst; static uint8_t *mx;
template<class T> static T* al(size_t n){ void*p; if(posix_memalign(&p,64,(n+64)*sizeof(T))) abort(); memset(p,0,(n+64)*sizeof(T)); return (T*)p; }
#define ARG(n) napi_value a[n]; size_t ac=n; napi_get_cb_info(e,i,&ac,a,0,0)
static int gi(napi_env e,napi_value v){ int32_t r=0; napi_get_value_int32(e,v,&r); return r; }
static void* ta(napi_env e,napi_value v,size_t&n){ napi_valuetype t; napi_typeof(e,v,&t); n=0; if(t!=napi_object) return 0; bool b; napi_is_typedarray(e,v,&b); void*p=0; if(b){ napi_typedarray_type ty; napi_value ab; size_t off; napi_get_typedarray_info(e,v,&ty,&n,&p,&ab,&off); return p; } napi_is_buffer(e,v,&b); if(b) napi_get_buffer_info(e,v,&p,&n); return p; }
static napi_value Init(napi_env e,napi_callback_info i){ ARG(2); W=gi(e,a[0]);H=gi(e,a[1]);SW=2*W;SH=2*H;ST=(SW+63)/64*64+64; size_t S=(size_t)ST*(SH+1),P=(size_t)W*H; dep=al<float>(S);tid=al<int>(S);pd=al<float>(P);ptid=al<int>(P);pobj=al<int>(P);eno=al<int>(P);lst=al<int>(P);mx=al<uint8_t>(P);sm=al<float>((size_t)SM*(SM+1)); ao=al<float>(P/4);aot=al<float>(P/4); for(float**q:{&cr,&cg,&cb,&cf,&nx,&ny,&nz,&oR,&oG,&oB}) *q=al<float>(P); for(auto&q:q4) q=al<float>(P/16+W); return 0; }
static napi_value MeshF(napi_env e,napi_callback_info i){ ARG(6); int id=gi(e,a[0]); if((int)MS.size()<=id) MS.resize(id+1); Mesh&m=MS[id]; size_t n,k; float*p=(float*)ta(e,a[1],n); m.nv=n/3; for(int c=0;c<3;c++){ m.p[c].resize(m.nv+16); m.n[c].resize(m.nv+16);} float lo[3]={1e9,1e9,1e9},hi[3]={-1e9,-1e9,-1e9}; for(int j=0;j<m.nv;j++) for(int c=0;c<3;c++){ float x=p[j*3+c]; m.p[c][j]=x; lo[c]=fminf(lo[c],x);hi[c]=fmaxf(hi[c],x);} float r=0; for(int c=0;c<3;c++){ m.bs[c]=(lo[c]+hi[c])*.5f; r+=(hi[c]-lo[c])*(hi[c]-lo[c]);} m.bs[3]=sqrtf(r)*.5f;
  p=(float*)ta(e,a[2],n); if(p) for(int j=0;j<m.nv;j++) for(int c=0;c<3;c++) m.n[c][j]=p[j*3+c];
  p=(float*)ta(e,a[3],n); if(p){ m.u.resize(m.nv);m.v.resize(m.nv); for(int j=0;j<m.nv;j++){ m.u[j]=p[j*2];m.v[j]=p[j*2+1]; } }
  uint32_t*x=(uint32_t*)ta(e,a[4],k); if(x&&k){ m.idx.assign(x,x+k); } else if(m.idx.empty()){ m.idx.resize(m.nv); for(int j=0;j<m.nv;j++) m.idx[j]=j; } m.nt=m.idx.size()/3;
  p=(float*)ta(e,a[5],n); if(p) m.c.assign(p,p+n); return 0; }
static napi_value TexF(napi_env e,napi_callback_info i){ ARG(5); int id=gi(e,a[0]),w=gi(e,a[1]),h=gi(e,a[2]); size_t n; uint32_t*p=(uint32_t*)ta(e,a[3],n); int mip=gi(e,a[4]); if((int)TX.size()<=id) TX.resize(id+1); Doku&t=TX[id]; t.w=w;t.h=h; int nl=1; if(mip){ int k=w>h?w:h; while(k>1&&nl<12){k>>=1;nl++;} } t.m.resize(nl); t.m[0].resize((size_t)w*h); for(int y=0;y<h;y++) memcpy(&t.m[0][(size_t)y*w],p+(size_t)(mip?h-1-y:y)*w,w*4);
  for(int l=1;l<nl;l++){ int pw=w>>(l-1)>0?w>>(l-1):1,ph=h>>(l-1)>0?h>>(l-1):1,nw=w>>l>0?w>>l:1,nh=h>>l>0?h>>l:1; t.m[l].resize((size_t)nw*nh); const uint32_t*s=t.m[l-1].data(); uint32_t*d=t.m[l].data(); for(int y=0;y<nh;y++){ int y0=y*2<ph?y*2:ph-1,y1=y*2+1<ph?y*2+1:ph-1; for(int x=0;x<nw;x++){ int x0=x*2<pw?x*2:pw-1,x1=x*2+1<pw?x*2+1:pw-1; uint32_t A=s[y0*pw+x0],B=s[y0*pw+x1],C=s[y1*pw+x0],D=s[y1*pw+x1]; uint32_t lo=((A&0xff00ff)+(B&0xff00ff)+(C&0xff00ff)+(D&0xff00ff)+0x20002)>>2&0xff00ff, hi=(((A>>8)&0xff00ff)+((B>>8)&0xff00ff)+((C>>8)&0xff00ff)+((D>>8)&0xff00ff)+0x20002)>>2&0xff00ff; d[y*nw+x]=lo|hi<<8; } } }
  return 0; }
static void mul(const float*a,const float*b,float*o){ for(int c=0;c<4;c++) for(int r=0;r<4;r++) o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]; }
// başlık: 0 VP16 | 16 gölgeVP16 | 32 kam3 | 35 nDraw,nFx,gölge,kare,ovTex | 40 key 3+3, amb3, rim3, rimK, fog3, fogD, pl32, pc24 | sonra fin
enum { D_=80 };
static VF Cx,Cy,Cw,Sx,Sy,Iw,oM,oS,oC,oId; static VI triV,triObj,oDr,oVB,lst2,kes,say,pts,ptr_; static VF Px,Py; static VF er,eg,eb,ef,t1,t2,t3;
static double TT[12];
static Tex texOf(int id){ Tex t; memset(&t,0,sizeof t); if(id>=0&&id<(int)TX.size()){ t.w=TX[id].w;t.h=TX[id].h;t.n=TX[id].m.size(); for(int k=0;k<t.n;k++) t.mip[k]=TX[id].m[k].data(); } return t; }
static void dokum(int n,const float*dr,const int*PT,const int*TR,const float*X,const float*Y,float*R,float*G,float*B,float*Fg,float*N0,float*N1,float*N2,const int*of,int nD,const Glob&g){
  for(int d=0;d<nD;d++){ int c=of[d+1]-of[d]; if(!c) continue; const float*q=dr+d*D_; const Mesh&m=MS[(int)q[0]]; Mat M; memcpy(&M,q+28,sizeof M); Tex T=texOf((int)q[8]); if(!T.n) M.mapMode=0;
    golgele(PT+of[d],TR+of[d],X+of[d],Y+of[d],c,triV.data(),triObj.data(),Cx.data(),Cy.data(),Cw.data(),m.p[0].data(),m.p[1].data(),m.p[2].data(),m.n[0].data(),m.n[1].data(),m.n[2].data(),m.u.empty()?0:m.u.data(),m.v.empty()?0:m.v.data(),(M.vc>.5f&&!m.c.empty())?m.c.data():0,oM.data(),oVB.data(),oS.data(),oC.data(),&M,&g,&T,sm,SM,ao,W/2,H/2,R,G,B,Fg,N0,N1,N2,W,H); } }
static napi_value Render(napi_env e,napi_callback_info i){ ARG(5); size_t n; float*h=(float*)ta(e,a[0],n),*dr=(float*)ta(e,a[1],n),*in=(float*)ta(e,a[2],n),*fx=(float*)ta(e,a[3],n); uint8_t*out=(uint8_t*)ta(e,a[4],n);
  const float*VP=h,*SV=h+16; int nD=(int)h[35],nF=(int)h[36]; bool golge=h[37]>.5f; int kare=(int)h[38],ovT=(int)h[39]; const float*gp=h+40; double T0=simdi(),T1;
  #define SURE(k) T1=simdi();TT[k]+=T1-T0;T0=T1
  Glob g; memcpy(g.keyDir,gp,12);memcpy(g.key,gp+3,12);memcpy(g.amb,gp+6,12);memcpy(g.rim,gp+9,12);g.rimK=gp[12];memcpy(g.fog,gp+13,12);g.fogD=gp[16];memcpy(g.pl,gp+17,128);memcpy(g.pc,gp+49,96); memcpy(g.shm,SV,64); g.shadowOn=golge; memcpy(g.cam,h+32,12); const float*fp=gp+73; g.ao=fp[20]; g.pxk=fp[21];
  Fin f; memcpy(f.tint,fp,12); f.vig=fp[3];f.bloom=fp[4];f.flash=fp[5];memcpy(f.flashC,fp+6,12);f.lines=fp[9];f.lt=fp[10];f.lc[0]=fp[11];f.lc[1]=fp[12];f.sat=fp[13];f.black=fp[14];f.iris=fp[15];f.foc=fp[16];f.ap=fp[17];f.ifoc=fp[18];
  // ---- nesneler
  temizle(dep,tid,ST*SH,0.f); if(golge) temizle(sm,0,SM*SM,0.f);
  oM.clear();oS.clear();oC.clear();oId.clear();oDr.clear();oVB.clear();triV.clear();triObj.clear(); int vb=0; if(Cx.size()<16) for(VF*v:{&Cx,&Cy,&Cw,&Sx,&Sy,&Iw}) v->resize(1<<16);
  float pl[5][4]; for(int k=0;k<4;k++){ float s=k&1?-1:1; int r=k>>1; for(int c=0;c<4;c++) pl[k][c]=VP[c*4+3]+s*VP[c*4+r]; } for(int c=0;c<4;c++) pl[4][c]=VP[c*4+3]; for(auto&p:pl){ float l=1/sqrtf(p[0]*p[0]+p[1]*p[1]+p[2]*p[2]); for(int c=0;c<4;c++)p[c]*=l; }
  for(int d=0;d<nD;d++){ const float*q=dr+d*D_; const Mesh&m=MS[(int)q[0]]; int off=(int)q[1],ni=(int)q[2],side=(int)q[4]; bool cast=q[3]>.5f&&golge,inst=ni>=0; const float*B=q+10; if((int)lst2.size()<m.nt+32){ lst2.resize(m.nt+32);kes.resize(m.nt+32);}
    for(int k=0;k<(inst?ni:1);k++){ float M[16]; const float*I=in+(size_t)(off+k)*20; if(inst){ if(I[0]==0&&I[1]==0&&I[2]==0&&I[5]==0) continue; mul(B,I,M);} else memcpy(M,B,64);
      float c[3]; for(int r=0;r<3;r++) c[r]=M[r]*m.bs[0]+M[4+r]*m.bs[1]+M[8+r]*m.bs[2]+M[12+r]; float s2=0; for(int z=0;z<3;z++){ float s=M[z*4]*M[z*4]+M[z*4+1]*M[z*4+1]+M[z*4+2]*M[z*4+2]; s2=fmaxf(s2,s);} float R=m.bs[3]*sqrtf(s2)+.001f; if(!(R>0.0011f)) continue;
      float det=M[0]*(M[5]*M[10]-M[6]*M[9])-M[4]*(M[1]*M[10]-M[2]*M[9])+M[8]*(M[1]*M[6]-M[2]*M[5]); int sd=side; if(det<0&&sd<2) sd=1-sd;
      if((int)Cx.size()<vb+m.nv+32) for(VF*v:{&Cx,&Cy,&Cw,&Sx,&Sy,&Iw}) v->resize((vb+m.nv+32)*3/2);
      if(cast){ float sx=SV[0]*c[0]+SV[4]*c[1]+SV[8]*c[2]+SV[12],sy=SV[1]*c[0]+SV[5]*c[1]+SV[9]*c[2]+SV[13],rs=R*sqrtf(SV[0]*SV[0]+SV[4]*SV[4]+SV[8]*SV[8]); if(fabsf(sx)<1+rs&&fabsf(sy)<1+rs&&rs*SM*.5f>.8f){ float X[16]; mul(SV,M,X); xformO(m.p[0].data(),m.p[1].data(),m.p[2].data(),m.nv,X,&Sx[vb],&Sy[vb],&Iw[vb],SM,SM); int nk; int c2=cull(m.idx.data(),m.nt,&Sx[vb],&Sy[vb],&Iw[vb],sd,SM,SM,lst2.data(),kes.data(),&nk); rasterList(m.idx.data(),lst2.data(),c2,&Sx[vb],&Sy[vb],&Iw[vb],0,sm,0,SM,SM,SM); } }
      bool vis=true; for(auto&p:pl) if(p[0]*c[0]+p[1]*c[1]+p[2]*c[2]+p[3]<-R){vis=false;break;} if(!vis) continue;
      float X[16]; mul(VP,M,X); xform(m.p[0].data(),m.p[1].data(),m.p[2].data(),m.nv,X,&Cx[vb],&Cy[vb],&Cw[vb],&Sx[vb],&Sy[vb],&Iw[vb],SW,SH); int nk; int c2=cull(m.idx.data(),m.nt,&Sx[vb],&Sy[vb],&Iw[vb],sd,SW,SH,lst2.data(),kes.data(),&nk); if(!c2&&!nk) continue;
      int ob=oDr.size(),id0=triObj.size(); size_t v0=triV.size(); triV.resize(v0+(c2+nk)*3); triObj.resize(id0+c2+nk,ob); for(int t=0;t<c2+nk;t++){ int s=t<c2?lst2[t]:kes[t-c2]; for(int z=0;z<3;z++) triV[v0+t*3+z]=m.idx[s*3+z]+vb; }
      rasterList(m.idx.data(),lst2.data(),c2,&Sx[vb],&Sy[vb],&Iw[vb],id0,dep,tid,ST,SW,SH);
      for(int t=0;t<nk;t++){ int*v=&triV[v0+(c2+t)*3]; float P[4][3]; int np=0; for(int z=0;z<3;z++){ int p=v[z],r=v[(z+1)%3]; float wa=Cw[p]-.0501f,wb=Cw[r]-.0501f; if(wa>0){ P[np][0]=Cx[p];P[np][1]=Cy[p];P[np++][2]=Cw[p]; } if((wa>0)!=(wb>0)&&np<4){ float u=wa/(wa-wb); P[np][0]=Cx[p]+(Cx[r]-Cx[p])*u;P[np][1]=Cy[p]+(Cy[r]-Cy[p])*u;P[np++][2]=.0501f; } }
        for(int z=2;z<np;z++){ float T[9]; int ix[3]={0,z-1,z}; for(int y=0;y<3;y++){ float iw=1/P[ix[y]][2]; T[y*3]=(P[ix[y]][0]*iw*.5f+.5f)*SW;T[y*3+1]=(P[ix[y]][1]*iw*.5f+.5f)*SH;T[y*3+2]=iw; } double ar=((double)T[3]-T[0])*((double)T[7]-T[1])-((double)T[6]-T[0])*((double)T[4]-T[1]); if(sd<2&&(sd==0?ar<=0:ar>=0)) continue; rasterOne(T,id0+c2+t,dep,tid,ST,SW,SH); } }
      oDr.push_back(d);oVB.push_back(vb); for(int r=0;r<3;r++) for(int z=0;z<4;z++) oM.push_back(M[z*4+r]); oS.push_back(inst?k*.6180339f:0); oC.push_back(inst?I[16]:1);oC.push_back(inst?I[17]:1);oC.push_back(inst?I[18]:1);
      float vid=q[6]>1.5f?2040.f:1+fmodf(q[5]*53+(q[6]>.5f||!inst?0:k*37),1999.f); oId.push_back(q[7]>.5f?vid:-vid); vb+=m.nv; } }
  SURE(0); int nO=oDr.size(); if(!nO){ oDr.push_back(0);oVB.push_back(0);oId.push_back(1); }
  pikselSec(tid,dep,triObj.data(),W,H,ST,ptid,pobj,pd,mx); SURE(1);
  if(g.ao>0){ aoHesap(pd,W,H,ao,W/2,H/2,f.foc,.22f); bulanik3(ao,aot,W/2,H/2); } else memset(ao,0,W*H); SURE(2);
  // ---- ana noktalar: çizim çağrısına göre kovala
  int P=W*H; static VI pD; pD.resize(P); say.assign(nD+2,0); Px.resize(P+32);Py.resize(P+32);pts.resize(P+32);ptr_.resize(P+32); int bgN=0; for(int p=0;p<P;p++){ int o=pobj[p]; if(o<0){ cr[p]=g.fog[0];cg[p]=g.fog[1];cb[p]=g.fog[2];cf[p]=1;nx[p]=ny[p]=0;nz[p]=1; continue; } say[oDr[o]+1]++; } for(int d=0;d<nD;d++) say[d+1]+=say[d]; VI yer(say.begin(),say.end()); for(int y=0;y<H;y++) for(int x=0;x<W;x++){ int p=y*W+x,o=pobj[p]; if(o<0) continue; int k=yer[oDr[o]]++; pts[k]=p;ptr_[k]=ptid[p];Px[k]=x+.5f;Py[k]=y+.5f; }
  SURE(3); dokum(P,dr,pts.data(),ptr_.data(),Px.data(),Py.data(),cr,cg,cb,cf,nx,ny,nz,say.data(),nD,g); SURE(4);
  // ---- kenar pikselleri: 4 örneğin her biri ayrı gölgelenir
  int nA=aday(pobj,pd,mx,nx,ny,nz,oId.data(),W,H,lst); int nE=0; for(int k=0;k<nA;k++){ int p=lst[k]; eno[p]=mx[p]?nE++:-1; } for(VF*v:{&er,&eg,&eb,&ef}) v->assign(nE*4+32,0); say.assign(nD+2,0); auto st=[&](int p,int s){ int x=2*(p%W)+(s&1),y=2*(p/W)+(s>>1); return tid[(size_t)y*ST+x]; };
  for(int k=0;k<nA;k++){ int p=lst[k],E=eno[p]; if(E<0) continue; for(int s=0;s<4;s++){ int t=st(p,s); if(t<0){ er[E*4+s]=g.fog[0];eg[E*4+s]=g.fog[1];eb[E*4+s]=g.fog[2]; } else say[oDr[triObj[t]]+1]++; } } for(int d=0;d<nD;d++) say[d+1]+=say[d]; yer.assign(say.begin(),say.end()); int nS=say[nD]; if((int)pts.size()<nS+32){ pts.resize(nS+32);ptr_.resize(nS+32);Px.resize(nS+32);Py.resize(nS+32); }
  for(int k=0;k<nA;k++){ int p=lst[k],E=eno[p]; if(E<0) continue; for(int s=0;s<4;s++){ int t=st(p,s); if(t<0) continue; int j=yer[oDr[triObj[t]]]++; pts[j]=E*4+s;ptr_[j]=t;Px[j]=p%W+.25f+.5f*(s&1);Py[j]=p/W+.25f+.5f*(s>>1); } }
  dokum(nS,dr,pts.data(),ptr_.data(),Px.data(),Py.data(),er.data(),eg.data(),eb.data(),ef.data(),0,0,0,say.data(),nD,g); SURE(5);
  t1.resize(nA+32);t2.resize(nA+32);t3.resize(nA+32); float ink[3]={fp[22],fp[23],fp[24]}; kontur(lst,nA,tid,dep,ST,SW,SH,triObj.data(),oId.data(),nx,ny,nz,cf,W,fp[19]*H/1080.f,ink,er.data(),eg.data(),eb.data(),eno,cr,cg,cb,g.fog,t1.data(),t2.data(),t3.data()); SURE(6);
  for(int k=0;k<nF;k++){ const float*q=fx+k*21; Tex T=texOf((int)q[19]); fxkart(q,q+12,(int)q[16],q[17]>.5f,q[18],&T,pd,cr,cg,cb,W,H); } SURE(7);
  kucult(cr,cg,cb,pd,W,H,f.foc,f.ap,f.ifoc,q4[0],q4[1],q4[2],q4[3],q4[4],q4[5],q4[6]); float k4=(H/1080.f); int R1=(int)(14*k4+.5f); for(int k=0;k<3;k++){ gauss(q4[k],q4[13],W/4,H/4,R1<4?4:R1,90*k4*k4); } if(f.ap>0) for(int k=3;k<7;k++) gauss(q4[k],q4[13],W/4,H/4,4,5.f*k4*k4+.5f);
  const uint32_t*ov=ovT>=0&&ovT<(int)TX.size()&&TX[ovT].w==W?TX[ovT].m[0].data():0; bitir(cr,cg,cb,pd,q4[0],q4[1],q4[2],q4[3],q4[4],q4[5],q4[6],W,H,&f,ov,kare,oR,oG,oB); yuv(oR,oG,oB,W,H,out,out+(size_t)W*H,out+(size_t)W*H*5/4); SURE(8); TT[9]+=triObj.size();TT[10]+=nA;TT[11]+=nS; return 0; }
static napi_value Olc(napi_env e,napi_callback_info i){ napi_value r; napi_create_array(e,&r); for(int k=0;k<12;k++){ napi_value v; napi_create_double(e,TT[k],&v); napi_set_element(e,r,k,v); TT[k]=0; } return r; }
static napi_value Kur(napi_env e,napi_value x){ struct{const char*n;napi_callback f;} F[]={{"init",Init},{"mesh",MeshF},{"tex",TexF},{"render",Render},{"olc",Olc}}; for(auto&q:F){ napi_value v; napi_create_function(e,q.n,NAPI_AUTO_LENGTH,q.f,0,&v); napi_set_named_property(e,x,q.n,v); } return x; }
NAPI_MODULE(ciz,Kur)
