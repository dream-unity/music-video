#pragma once
// The actor is dressed in unbleached woven cloth and dark work trousers.
// All garment fields live in the rest pose, never in display coordinates.
namespace wardrobe {
inline double noise(unsigned x){
 x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;
 return x/4294967296.;
}
inline double bell(double x){return exp(-x*x);}
inline V pattern(V v,double t,double wind){
 double x=abs(v.x),z=v.z;
 if(z<133||z>241||x>76)return v;
 // Recut the loose hood into a low turned collar. Keep the neck free
 // to move independently as the traveller looks up or bends to the rail.
 double collar=phase(z,214,229)*phase(x,28,13);
 double nape=phase(v.y,-5,14);
 v.y*=1.-collar*(.082+.175*nape);
 v.z-=collar*(3.9+3.2*nape);
 v.x*=1.-.088*collar;
 double torso=phase(x,31,21)*gate(z,132,139,200,220);
 double chest=gate(z,160,195,212,230)*phase(x,45,24);
 double waist=bell((z-161.)/27.);
 double back=phase(v.y,-5,8);
 double sweep=gate(z,139,148,194,217)*phase(x,32,24);
 v.y+=sweep*(back-.5)*(.85*cos(.41*z+.19*v.x+wind)+1.22*sin(.39*v.x-.17*z+.42*wind));
 v.z+=sweep*.87*sin(.33*v.x+wind);
 v.y*=1.-torso*(.044+.15*waist)+.12*chest;
 v.y+=back*gate(z,189,207,221,235)*phase(x,35,17)*1.5;
 v.z+=gate(z,190,214,222,235)*phase(x,45,26)*2.;
 v.x*=1.+.12*chest-.10*waist*torso;
 // The hem billows away from the body, with different phases between
 // the windward and sheltered seams. Its front stays tucked at the belt.
 double loose=phase(z,181,136)*torso;
 v.y+=loose*(back*(1.9+2.1*wind+1.1*sin(.26*v.x-3.5*t))+.7*cos(.41*z-.11*v.x+.65*t));
 v.z+=loose*(3.6-6*back+1.7*sin(v.x*.17+.5*wind)+.9*cos(.42*v.y+.6*t));
 return v;
}
// Face material, evaluated once at bind time so shading cannot swim
// between adjacent UV islands when an arm passes across the torso.
enum Fabric : unsigned char {trouser,boot,shirt,sleeve,collar,palm,portrait};
inline Fabric garment(const Face& f,const Model&m){
 if(f.m==1)return portrait;
 V p=(m.pts[f.i[0]].p+m.pts[f.i[1]].p+m.pts[f.i[2]].p)*(1./3);
 double x=abs(p.x), u=(f.u[0]+f.u[1]+f.u[2])/3;
 double y=550*(1-(f.v[0]+f.v[1]+f.v[2])/3);
 if(p.z<22&&y>247)return boot;
 if(p.z<134||((u<.32||u>.68)&&y<241))return trouser;
 if(x>38||((u<.32||u>.68)&&y<409))return y>388?palm:sleeve;
 return y>419?collar:shirt;
}
struct Swatch {
 float tone,red,green,blue;
};
struct Weave{
 std::vector<unsigned char> mat;
 std::vector<float> cloth;
 std::vector<bool> head;
 Weave(const Model&m):cloth(1024*1024),head(m.pts.size(),false){
  for(auto&f:m.tri){
    mat.push_back(garment(f,m));
    if(f.m==1)for(int i:f.i)head[i]=true;
  }
  for(int j=0;j<1024;j++)for(int i=0;i<1024;i++){
    double x=i*(550./1024),y=j*(550./1024),d=x-275;
    double r=noise(i+1024*j);
    // A fine double weave broken by the folds. The diagonals deepen
    // into the armhole and drift into vertical folds at the waist.
    double weft=sin(2.08*x-.48*y+sin(.16*y))*.33+.36*cos(y*2.19+.25*x);
    double slope=sin(.027*y+.004*x)*.67+cos(.029*x-.006*y);
    double bias=2.5*sin(.067*y+.043*d)+.093*d*slope+1.3*sin(.098*x-.076*y);
    double fold=sin(x*.235+1.43*bias)+.37*sin(x*.62+1.39*bias)+.25*sin(x*1.03-.32*y+.8*bias);
    double tuck=sin(.23*y+sin(d*.04)*5+.09*d+1.8*bias);
    double underarm=bell((abs(d)-60)/24)*std::max(bell((y-268)/70),bell((y-160)/65));
    double creases=std::max(bell((y-344)/41),bell((y-75)/52));
    double val=14*(r-.5)+9*weft+13*fold+(7+9*creases)*tuck;
    val-=19*underarm;
    // Double turned edge at the neck and a short front opening.
    double neck=std::max(0.,11-(y-227)*.26),dist=abs(d)-neck;
    double front=gate(y,220,229,276,278);
    if(dist<2&&front>0)val+=front*(-74*phase(dist,.25,-1)+26*bell((dist-.78)*1.45));
    double placket=gate(y,263,270,316,322)*bell(d*.35);
    val-=31*placket;
    if(y>253&&y<321&&abs(d)<3.3)val-=42*bell(d)*bell(remainder(y,12));
    if((x<169 || x>381) && y<390 && y>345){
      val+=21*sin(y*.62+1.1*sin(.08*x)) + 19*bell((y-379.)/6.);
    }
    cloth[1024*j+i]=val;
  }
 }
};
// Interpolate diffuse colours in material space. Linen gathers sky
// light, while exposed skin picks up the warm tones of the wet rocks.
inline Swatch dye(unsigned col,unsigned char mat,int u,int v,const Weave &m){
 float r=col>>16&255,g=col>>8&255,b=col&255;
 float l=r*.306f+g*.545f+b*.149f;
 switch(mat){
  case shirt:case collar:case sleeve:{
    float paper=m.cloth[1024*v+u];
    float base=mat==collar?157:mat==shirt?168:166;
    float value=std::clamp(base+(l-60)*(mat==shirt?1.10f:1.34f)+paper,56.f,237.f);
    if(mat==sleeve){
      float end=std::clamp((v-672)/22.f,0.f,1.f);
      value+=end*(13.f+9.f*cos(v*.55f));
    }
    return {value,5.f,1.f,-4.f};
  }
  case trouser:return {std::min(l*.76f+9,108.f),-5,-.5f,3.5f};
  case boot:return {std::min(l*.57f+8,74.f),4,0,-1};
  case palm:return {l*.82f,.34f*(r-l),.28f*(g-l),.33f*(b-l)};
  case portrait:{
    // Follow the cheeks and the chin in the face's own UV atlas.
    double x=abs(u*.537109375-275),y=v*.537109375;
    double jaw=gate(y,226-.37*x,237-.32*x,275-.14*x,292-.16*x)*phase(x,124,99);
    double lip=gate(y,203,211,218,223)*phase(x,44,28);
    double beard=std::max(jaw,lip);
    double strand=noise(u+v*1024);
    l*=1.-beard*(.34+.29*strand);
    return {l,.28f*(r-l),.26f*(g-l),.26f*(b-l)};
  }
 }
 return {l,0,0,0};
}
}
