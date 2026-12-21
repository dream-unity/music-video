#pragma once
#include "common.hpp"
namespace man {
using namespace std;
constexpr double pi=M_PI,D=pi/180.;
inline double phase(double t,double a,double b){double q=clamp((t-a)/(b-a),0.,1.);return q*q*(3-2*q);}
inline double gate(double t,double a,double b,double c,double d){return phase(t,a,b)*phase(t,d,c);}
#include "cue.h"
struct V{
 double x=0,y=0,z=0;
 V operator + (V a) const {return {x+a.x,y+a.y,z+a.z};}
 V operator - (V a) const {return {x-a.x,y-a.y,z-a.z};}
 V operator * (double s) const {return {x*s,y*s,z*s};}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 double dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 double len()const{return sqrt(dot(*this));}
 V unit()const{return *this*(1./max(1.e-9,len()));}
};
const V Z{0,0,1},F{0,-1,0},L{1,0,0};
V lerp(V p,V q,double u){return p+(q-p)*u;}
struct M{
 V x=L,y={0,1,0},z=Z;
 V operator*(V a)const{return x*a.x+y*a.y+z*a.z;}
 M operator*(M a)const{return {*this*a.x,*this*a.y,*this*a.z};}
 M inv()const{return {{x.x,y.x,z.x},{x.y,y.y,z.y},{x.z,y.z,z.z}};}
};
M rot(V a,double d){
 double s=sin(d*D),c=cos(d*D);
 auto r=[&](V v){return v*c+a.cross(v)*s+a*((1-c)*a.dot(v));};
 return {r(L),r(V{0,1,0}),r(Z)};
}
M frame(V v,V o){v=v.unit();V z=v.cross(o).unit();return {v,z.cross(v),z};}
M match(V v,V w,V a,V b){return frame(a,b)*frame(v,w).inv();}
M swing(V v,V w){V a=v.cross(w);return rot(a.unit(),atan2(a.len(),v.dot(w))/D);}
struct Point{V p;vector<pair<int,double>> weights;};
struct Face{int m,i[3];double u[3],v[3];};
struct Model{
 V rest[80];vector<Point> pts;vector<Face> tri;unsigned* tex[2];
 Model(){
  ifstream f("figure/traveller.mesh");int n,a,b;f>>n>>a>>b;if(!f||n!=80)abort();
  for(V&r:rest){string name;f>>name>>r.x>>r.y>>r.z;}
  pts.resize(a);tri.resize(b);
  for(auto&v:pts){
   f>>v.p.x>>v.p.y>>v.p.z>>n;double sum=0;v.weights.resize(n);
   for(auto&[j,w]:v.weights){f>>j>>w;sum+=w;}
   for(auto&[j,w]:v.weights)w/=sum;
  }
  for(auto&v:tri){f>>v.m>>v.i[0]>>v.i[1]>>v.i[2];for(int j=0;j<3;j++)f>>v.u[j]>>v.v[j];}
  for(int i:{0,1})tex[i]=(unsigned*)cairo_image_surface_get_data(loadPNG(i?"figure/head.png":"figure/body.png"));
 }
};
Model& model(){static Model m;return m;}
constexpr double floorY=418,sl=.118;
Pt project(V a){return {a.x,floorY-a.z-sl*a.y};}
V target(double x,double screenY,double depth){return {x,depth,floorY-screenY-sl*depth};}
struct Stride{
 V feet[2];double rolls[2]={},center=142,z=0,depth=0,swing=0,moving=0,armDrive=0,yaw=0;
 double angle[2]={98,84},sidelean=0;
 Stride(double t){
  // A sequence of absolute footholds. Each move begins and ends in double
  // support. In between, transfer the pelvis over the load-bearing foot.
  struct Travel{double start,end,to;int count;};
  // Each crossing has a weight transfer, heel strike and settling
  // half step. The holds between crossings leave time for a reaction.
  static constexpr Travel tracks[]={
   {.18,3.19,318,4},{10.96,12.34,360,2},
   {29.99,31.29,325,2},{32.06,33.51,360,2},
   {39.71,41.08,409,2},{44.96,46.66,367,2},{51.7,54.65,518,4},
   {57.74,59.37,433,2},{71.16,72.61,493,2},{80.63,83.18,379,4},
   {86.35,87.69,418,2},{99.5,102.35,535,4},{109.97,111.67,447,2},
   {142.83,144.28,358,2},{150.11,153.36,516,4},{165.32,166.87,449,2},
   {173.84,175.22,502,2},{195.26,196.83,412,2},{198.79,201.73,528,4},
   {221.64,223.4,441,2},{235.71,238.67,531,4},{242.55,244.13,563,2},
   {248.73,250.24,575,2},{259.67,261.18,590,2}};
  double pos[2]={center+14,center-14},lift[2]={};
  for(auto s:tracks){
   if(t<=s.start)break;
   double from=center,d=s.to-from,step=d/s.count;bool back=d<0;
   if(t>=s.end){center=s.to;pos[0]=center+14;pos[1]=center-14;continue;}
   double elapsed=(t-s.start)/(s.end-s.start);
   // Ease into the first step and settle faster onto the final mark.
   double u=s.count*elapsed-.037*sin(pi*elapsed)-.012*sin(2*pi*elapsed);
   double p=u/s.count,ramp=.33/s.count,brake=1.-p;
   double path=p<ramp?.5*p*p/ramp:(brake<ramp?1.-ramp-.5*brake*brake/ramp:p-.5*ramp);
   center=from+d*path/(1.-ramp);
   double amount=clamp(abs(step)/44.,.24,1.),drive=phase(u,0,.61)*phase(s.count-u,0,.52);
   moving=drive;
   armDrive=phase(u,0,.93)*phase(s.count-u,0,.99);
   const double dir=back?-1.:1.;
   for(int j=0;j<s.count;j++){
    if(u<=j)break;
    int i=(j+!back)%2;
    double r=clamp(u-j,0.,1.);
    // When repositioning by less than one shoe length the leading
    // foot opens the stance and the trailing one closes, never crosses.
    if (abs(d)<46) i=1-i;
    double mark=from+step*(j+1.43);
    if(j>=s.count-2)mark=s.to+(i?-14:14);
    double land=phase(r,.087,.915);
    double weight=gate(r,0,.35,.64,1);
    double up=sin(pi*phase(r,.083,.904));
    // The contact pivot travels from the ball of the foot to the heel.
    // Backing away lands toe-first, with a lower and more guarded arc.
    double pitch=(17.8*gate(r,.008,.293,.312,.674)-10.6*gate(r,.57,.8,.831,.994))*amount*dir;
    if(back)pitch*=.77;
    rolls[i]=pitch;
    double at=pitch*D,hinge=pitch>0?23.8:-10.1;
    double pivot=hinge*(1-cos(at))+15.35*sin(at);
    pos[i]+=(mark-pos[i])*land+pivot;
    lift[i]=15.35*(cos(at)-1.)+hinge*sin(at)+(7.1+2.86*cos(pi*r))*amount*up;
    // The stance hip abductors limit pelvic drop. Body mass rolls onto
    // the planted leg before the other foot clears the ground.
    double shift=(i?1.:-1.)*weight;
    depth+=shift*8.65;sidelean+=shift*2.4;
    z+=amount*2.2*up;
   }
   z-=amount*2.1*drive*(.5+.5*cos(2*pi*(u-.028)));
   // Opposite arm and foot swing forward together. The shoulder line
   // rotates against the pelvis, with the hand trailing by ~80 ms.
   double leading=abs(d)<46?-1.:1.;
   swing=-cos(pi*(u-.088))*drive*amount*leading;
   yaw=-7.6*cos(pi*(u+.012))*drive*amount*leading;
   break;
  }
  // A short backing step makes room for a deeper squat. It ends before
  // the fingers arrive, then bears weight through the rise.
  auto hold=[&](double a,double b,double c,double d){return gate(t,a,b,c,d);};
  double brace=.5*hold(33.98,34.87,38.43,39.28)+hold(89.37,90.36,94.86,95.82)+
    1.08*hold(121.68,122.59,126.4,127.45)+1.44*hold(181.32,182.39,185.87,187.02)+
    .83*hold(252.63,253.58,257.69,258.85);
  double heel=hold(89.37,90.36,94.86,95.82)+hold(121.68,122.59,126.4,127.45)+
    hold(181.32,182.39,185.87,187.02)+hold(252.63,253.58,257.69,258.85);
  pos[1]-=brace*20;angle[1]-=brace*11;
  lift[1]+=9*sin(pi*heel)+3*hold(34,34.35,34.46,34.87)+3*hold(38.43,38.8,38.91,39.28);
  depth+=brace*3;
  for(int i:{0,1})feet[i]={pos[i],i?-18.-brace*4:18.,15.35+lift[i]};
 }
};
// Analytic intersection of two link lengths. The projected pole allows the
// elbow to move out of the plane of the image as the forearm approaches.
V joint(V a,V b,V pole,double l,double m){
 V v=b-a;double d=clamp(v.len(),abs(l-m)+.02,l+m-.02);V u=v.unit();
 double h=(l*l-m*m+d*d)/(2*d);
 return a+u*h+(pole-u*u.dot(pole)).unit()*sqrt(max(0.,l*l-h*h));
}
struct Pose{
 V p[80],index[2],footprint[2],breast,footlight,root;M r[80];
 V*o=model().rest; double time;
 V map(int j,V v){return p[j]+r[j]*(v-o[j]);}
 void child(int i,int parent,M rot){p[i]=map(parent,o[i]);r[i]=rot;}
 Pose(double t):time(t){
  Stride w(t);Cue c=motion(t);double x=w.center;
  auto g=[&](double a,double b,double c,double d){return gate(t,a,b,c,d);};
  auto a=[&](double u,double v){return phase(t,u,v);};
  double salt=g(18.91,20.04,23.36,24.59),sprout=g(34.13,35.71,37.81,39.81),moss=g(122.14,124.14,125.87,127.3);
  double tide=g(89.3,92.8,93.4,95.9)+g(181.1,184.43,185,187.3)+g(252.7,255.83,256.55,258.95);
  double recoil=g(142.12,143.25,144.04,146.92),drift=g(204.47,206.15,211.82,213.77),end=a(263.58,266.92);
  double crouch=sprout+moss+tide+recoil*.64;
  double wind=sin(.7*t+.52*sin(1.57*t)),breath=sin(1.65*t+.55*sin(.51*t)),slow=sin(.44*t);
  double turn=32*g(0,3,14.6,19.9)+46*g(24,28.6,31,34.8)+36*g(40,43,45,49)+37*g(54.3,58.6,62,66.8)+58*g(69,75,79,86)+24*g(97,100,104,109)+30*g(126.9,130,132,135.7)+49*g(138,141,142,145)+54*g(150,155,158,163)+51*g(165,170,177,181)+40*g(185,188.9,191,195)+31*g(198,203,211.4,215)+14*g(203.91,205.46,206.85,208.82)+40*g(218,222,225,229)+49*g(232,238,242,249);
  // Separate the repeated choruses. The first follows the arc of the
  // swell. The second looks down at the survivors, then out to the herd.
  // The third opens toward the answering figure.
  double rim=g(4.21,5.79,8.52,10.88),name=g(16.04,16.88,17.63,18.83);
  double shell=g(56.5,58.72,59.22,61.19),lift=g(62.32,63.97,66.81,68.56);
  double moon=g(103.8,107.31,108.98,111.92),after=g(146.1,148.67,150.63,153.22);
  double thaw=g(154.3,156.53,161.72,163.85),wild=g(174.3,177.64,179.7,182.03);
  double flood=g(194.65,195.78,196.88,198.55),kin=g(222.9,225.92,227.38,230.4);
  double greet=g(238.12,239.74,240.66,242.47),answer=g(261.16,264.23,266.31,270.44);
  double crown=g(268.63,272.32,274.38,276.79);
  double pine=g(111.22,112.93,115.56,117.73);
  // Change the loaded leg in response to the moving world. Feet stay
  // planted as pressure rolls from the inside of one boot to the other.
  double pressure=gate(t,4.04,4.97,8.65,10.46)+gate(t,19.17,20.27,22.57,23.67)
      +gate(t,30.8,31.81,32.28,33.6)+gate(t,44.91,46.22,47.48,48.52)
      +gate(t,57.8,59.47,61.6,63.39)+gate(t,64.62,66.34,68.69,70.77)
      +gate(t,100.12,102.94,105.17,106.88)+gate(t,112.46,113.67,116.48,117.94)
      +gate(t,127.16,128.31,130.62,132.48)+gate(t,153.24,154.82,156.17,157.68)
      +gate(t,169.2,170.3,172.94,174.03)+gate(t,187.32,188.67,191.1,193.26)
      +gate(t,200.27,202.25,203.37,204.27)+gate(t,228.12,230.33,232.45,235.06)
      +gate(t,239.04,240.03,242.26,243.32)+gate(t,262.99,266.92,274.51,277.87);
  double support=(pressure-.42)*(1.-w.moving)*(1.-min(1.,crouch));
  double torso=99+turn*.83-24*pine-13*salt-9*moss-12*sprout-12*tide+4*wind+3*slow-w.yaw;
  torso+=(96.-w.yaw-torso)*.79*w.armDrive;
  torso+=-15*name+13*lift-22*shell-19*moon-19*after-22*thaw+14*wild-13*flood-23*kin-14*greet;
  torso+=(83.-torso)*.79*end;
  double hip=91+(turn*.34-18*pine)*(1-w.armDrive)+w.yaw+2.2*wind;
  hip+=.24*(torso-91-turn)*(1-w.moving)-4*end;
  double view=torso+10*sin(.82*t)+5*sin(t*1.23)-14*pine+21*g(3.55,4.66,5.36,6.18)-5*g(16,17,17.8,19)+36*g(203.7,205.7,207.1,209)-36*g(207.4,209.8,211.5,213);
  const double listen=g(11.92,13.16,15.63,16.91),rainPalm=g(23.51,24.39,26.12,27.31);
  const double birds=g(26.58,27.57,29.68,31.47);
  const double firstBend=g(89.08,92.6,94.5,96.7),secondBend=g(181,184,185.5,187.3),lastBend=g(253,255.6,257.65,259.52);
  const double flame=g(207.4,209.36,212.48,214.66);
  const double open=g(91.8,96.72,98.12,100.36)+g(183.65,187.91,189.13,191.53);
  view+=13*listen-15*rainPalm+birds*(17.-9.*(t-27.4))-18*flame;
  view+=(92-view)*(.79*end+.73*salt+.64*tide);
  view+=8*rim-3*name-18*shell+35*moon+17*after+9*thaw-10*wild+14*flood+21*kin-24*greet;
  double lean=c.lean*1.16+12*sprout+28*moss+7*tide+15*recoil+1.9*wind+breath+3*w.moving;
  double look=c.look*1.2+11*salt+9*moss+6*sprout+1.6*sin(2.4*t)+2*wind-29*g(138,141,142.4,143.3)+25*recoil;
  lean+=3*listen+4.6*firstBend-4.8*secondBend-4*open+6*lastBend;
  look+=5*listen+12*rainPalm-12*birds-7*open+17*flame;
  lean+=-3*rim-2*name+10*shell-4*lift+3*moon+12*after+3*wild-4*flood+8*kin-3.4*greet;
  lean+=(6.3-lean)*end+2.8*answer-3*crown;
  look+=-10*rim-9*name+29*shell-6*lift-23*moon+26*after-5*thaw+13*wild+7*flood+14*kin-9*greet;
  look+=(17.-look)*end-25*crown-6*answer;
  double drop=1.1+1.09*c.knee+20*sprout+53*moss+33*tide+13*tide*g(252,254,257,260)+21*recoil;
  drop+=6*firstBend+5*secondBend+3*lastBend;
  drop+=6*shell+8*after+5*flood+4*kin+1.7*greet;
  // Eyes lead the chest. Look first at the horizon, then along the
  // bright rail to the fingers. Track the gulls through the turn.
  double woodLook=g(203.73,205.37,206.85,208.45);
  view+=(198.-view)*woodLook;
  look+=(44.-look)*woodLook;
  double railLook=g(18.34,19.02,23.32,24.72);
  double coast=g(3.86,5.07,14.82,16.56);
  double stillness=g(117.16,118.57,120.77,122.32);
  double crownLook=g(111.8,112.71,114.97,116.18);
  double shadowLook=g(115.79,116.71,117.5,118.8);
  double shiftLook=g(18.12,18.62,19.06,19.61);
  view+=(97+2*sin(2*t)-view)*railLook;
  view+=10*coast-11*shiftLook+19*stillness+22*shadowLook;
  look+=(45+5*sin(2.65*t)-look)*railLook;
  look+=7*shadowLook-8*crownLook+6*shiftLook;
  look+=(3.1+3.4*sin((t-117.5)*1.94)-look)*stillness;
  look+=(7-2.6*w.swing-look)*(.42*w.armDrive);
  look+=(31.-look)*.85*rainPalm;
  look+=(9.-look)*.44*coast*(1-rim);
  view=clamp(view,torso-65.,torso+64.);
  look=clamp(look,-37.,69.);
  // Relax into a nearly straight supporting knee. There is less
  // vertical excursion through the upper spine than at the pelvis.
  root={x+2.8*slow+1.4*wind-16*crouch-7*recoil+3.7*listen+3.4*secondBend,w.depth+3.9*sin(t*.96)+6*secondBend,135.-drop+w.z};
  // Move across the support polygon with the action. Counterbalance
  // the reaching arm, let the chest arrive just behind the eyes.
  root.x+=3*lift+3.8*shell+4*after-4*flood+3*kin+4*answer-2.2*end;
  root.y+=4*name-4*moon-4*after+4*wild+6*greet+5*answer;
  root.x+=7*support+1.3*w.swing;
  root.y+=11*support;
  r[0]=rot(Z,hip)*rot(L,lean*.31)*rot(F,w.sidelean+1.3*wind+support*4.1);
  // Drop the pelvis as a planted ankle reaches the end of its range.
  for(int j:{0,1}){
   V delta=w.feet[j]-root-r[0]*(o[72+j*4]-o[0]);
   double room=delta.z+sqrt(max(0.,119.87*119.87-delta.x*delta.x-delta.y*delta.y));
   // Ease toward the anatomical limit so the knee does not snap straight.
   if(room < 1.8) root.z+=room<=-1.8 ? room : -pow(1.8-room,2)/7.2;
  }
  p[0]=root;
  for(int j:{0,1}){
   int l=72+j*4;double sign=j?-1:1;
   M base=rot(Z,hip+sign*5);
   child(l,0,{});p[l+2]=w.feet[j];
   p[l+1]=joint(p[l],p[l+2],base*(F+L*(sign*.19)),(o[l+1]-o[l]).len(),(o[l+2]-o[l+1]).len());
   for(int i=l;i<=l+1;i++)r[i]=swing(base*(o[i+1]-o[i]),p[i+1]-p[i])*base;
   r[l+2]=rot(Z,w.angle[j])*rot(L,w.rolls[j]);
   child(l+3,l+2,r[l+2]); footprint[j]=map(l+2,o[l+2]+F*5-Z*15.3);
  }
  footlight=footprint[0]+L*17;
  for(int i=1;i<=3;i++){
   double q=i/3.;
   child(i,i-1,rot(Z,hip+(torso-hip)*q)*rot(L,lean*(.7+.48*q))*rot(F,(2.4*wind+1.35*slow-2.9*support-w.sidelean*.82)*q));
  }
  // Inhalation separates the sternum from the lower ribs. The collar
  // follows a little later and settles after the breath.
  double inhale=g(11.88,13.9,14.48,16.66)+g(42.45,44.65,45.32,46.55)+
      g(95,97.17,97.9,100.2)+g(134.8,137.1,137.9,141.22)+g(187,188.56,189,191.8)+
      g(211.16,213.23,214.41,216.84)+g(266.18,267.47,268.19,270.56);
  p[3].z+=breath*.87+2.15*inhale;
  p[3]=p[3]+r[3]*F*(.42*breath+1.45*inhale);
  breast=map(3,o[3]+F*25-Z*8);
  child(4,3,rot(Z,(torso+view)*.5)*rot(L,lean*.45+look*.55));
  child(5,4,rot(Z,view)*rot(L,look)*rot(F,2.3*slow+1.8*wind-3.8*support+3.4*railLook));
  for(int j=6;j<34;j++)child(j,5,r[5]);
  // A gaze shift leads each turn. Blink and squint use the separate lid
  // joints so the iris and head are free to keep following the subject.
  double blink=0;
  for(double mark : {1.8,5.75,10.44,16.05,18.38,22.96,24.64,26.34,31.23,34.12,
     39.15,43.2,46.58,51.23,57.18,60.35,66.29,70.71,75.14,79.83,85.23,89.65,
     94.76,98.95,105.09,110.61,116.89,121.5,126.78,130.42,134.59,139.13,
     142.72,146.8,150.41,155.64,161.5,166.31,171.82,175.23,181.53,185.79,
     190.7,193.44,196.54,200.9,204.51,208.13,212.6,216.29,219.09,225.8,230.57,
     234.2,238.65,244.5,247.61,253.06,258.24,262.82,268.97,274.82})
    if(abs(t-mark)<.19)blink=g(mark-.068,mark,mark+.027,mark+.176);
  double concern=g(126.16,127.58,129.32,131.64)+g(140.82,142.09,144.6,147.7)+flood;
  double ease=g(94.12,96.3,98.08,100.8)+g(130.7,132.25,134.44,137.1)+g(186.33,187.69,189.5,192.14)+greet+end;
  double lids=max({blink,.85*recoil,.34*rainPalm,.55*g(191.7,193.18,194.42,195.9)});
  double eyePitch=clamp((motion(t+.26).look-c.look)*2.3,-13.,13.)+3.8*salt+3*rainPalm;
  double eyeYaw=4*sin(2*t)+9*(g(10.54,11.3,12.2,13)-g(17.95,18.6,19,19.75)+g(26.1,26.9,28.3,29)-g(111,111.5,112,112.4));
  for(int j:{0,1}){
   r[6+j]=r[5]*rot(Z,eyeYaw*(1-end))*rot(L,eyePitch);
   p[26+j]=p[26+j]+r[5]*V{0,-.05*lids,-1.81*lids};
   p[18+j]=p[18+j]+r[5]*Z*(.69*lids);
   p[28+j]=p[28+j]+r[5]*Z*(.82*inhale+.44*rim-.86*concern);
   p[31+j]=p[31+j]+r[5]*Z*(.45*inhale+.47*ease-.37*concern);
   p[22+j]=p[22+j]+r[5]*V{(j?1:-1)*.48*ease,0,.79*ease-.32*concern};
  }
  p[9]=p[9]-r[5]*Z*(.56*inhale);
  // Asymmetric gaze, counter-rotation and finger choreography.
  for(int j:{0,1}){
   int i=34+19*j;double side=j?-1:1;
   M base=r[3]; V f=base*F,out=base*L*side;
   double hx=x+(j?c.nx:c.fx),hy=j?c.ny:c.fy;
   double raised=phase(hy,292,190);
   double collar=2.3*breath+3.1*inhale+(j?4.1*lift+3.6*rim+2.2*greet:-3.2*lift+5*thaw+3.3*kin);
   child(i,3,base*rot(F,side*(raised*14+collar)));
   child(i+1,i,{});
   V S=p[i+1];
   double swingAngle=side*w.swing;
   // Pendulum arm motion. The elbow lags the humeral swing. Let
   // gravity draw a relaxed hand down close to the outside seam.
   V rest=S-Z*(106.7-5.*max(0.,swingAngle)-4.1*swingAngle*swingAngle)+
     f*(10+side*2+2.4*sin(.77*t+1.2*side))+out*(3.1+1.6*wind)+L*(31*swingAngle+1.9*wind);
   double acting=clamp(phase(hy,305,266)+phase(hx-x,26,59),0.,1.);
   if(!j)acting=max(acting,crouch*.8);
   // Keep unoccupied hands by the sides. Most of the performance is
   // in the way he sees, turns and braces, with reaches for real objects.
   double idle=max({g(0,.44,15.51,16.46),g(27.2,28.35,32.45,34.26),
      g(39.8,41.2,44.43,46.01),g(52.37,53.89,56.07,57.48),
      g(67.8,69.7,74.85,75.77),g(80.93,82.1,86.76,89.75),
      g(99.78,101.87,121.56,123.04),g(134.82,136.31,141.54,142.69),g(148.75,149.89,154.44,155.96),
      g(162.73,164.59,167.13,168.52),g(172.66,173.95,180.11,181.64),
      g(199.1,200.53,202.95,204.29),g(219.63,220.79,228.57,230.23),
      g(232.7,234.16,238.03,239.53),g(241.02,242.3,251,253.28)});
   acting*=1.-idle;
   V goal=lerp(rest,target(hx,hy,S.y+f.y*33+side*4),acting);
   goal=lerp(goal,rest,.88*w.armDrive*(1-recoil));
   if(j){
    // Follow the eagle with head and shoulders. The near arm hangs
    // loose until he reaches over the rail.
    goal=lerp(goal,S+V{-7,3,-104},rim);
    goal=lerp(goal,target(x+88,301,-13),shell);
    // Shade his eyes against the rising light. The hand follows
    // the brow in head space as he tracks the crest of the wave.
    V brow=map(5,o[5]+F*32+Z*22+L*4);
    goal=lerp(goal,brow,lift);
    goal=lerp(goal,S+f*(19.+3.*wind)-Z*103,moon);
    goal=lerp(goal,target(x+63,308,-24),after);
    goal=lerp(goal,S+f*29-Z*94+out*24,thaw);
    goal=lerp(goal,S+f*32-Z*95+out*8,wild);
    goal=lerp(goal,S+f*61+out*11-Z*76,flood);
    goal=lerp(goal,S+f*21-Z*97,kin);
    goal=lerp(goal,target(x+86,213+6*sin(t*2.2),-23),greet);
    // A cool palm in the rain, then lower the hand to follow the gulls.
    goal=lerp(goal,target(x+82,246+4*wind,-11),rainPalm);
    goal=lerp(goal,rest,birds);
    goal=lerp(goal,target(x+90,242+3.7*wind,-23),flame);
    goal=lerp(goal,target(x+78,213+12*sin(t),-36),open*.78);
   }else{
    goal=lerp(goal,target(x-48,267+11*wind,96),open*.94);
    goal=lerp(goal,rest,max(lift,g(227.1,228.45,242.5,244.)));
    goal=lerp(goal,rest,thaw);
    goal=lerp(goal,S+f*8+out*16-Z*96,flood);
    goal=lerp(goal,S+f*4-Z*106+out*3,a(260.7,262.28));
    goal=lerp(goal,target(381,299,16),g(10.81,13.3,21.84,24.6));
   }
   double point=0,lock=0,hand=0;
   if(j){
    // Fingers pause against the rail, then make a small second pass
    // through the crystals before the palm opens into the rain.
    double brush=2.6*g(20.13,20.67,21.21,21.86)-2.4*g(21.92,22.41,22.54,23.23);
    goal=lerp(goal,target(428+brush,291-.6*brush,-11.+3*wind),salt);
    goal=lerp(goal,target(430,348,-19),sprout);
    goal=lerp(goal,target(516,377,-23),moss);
    goal=lerp(goal,target(x+81+9*sin(t*1.5)+4*firstBend-12*secondBend+8*lastBend,379+5*sin(3*t)+6*secondBend,-23+10*secondBend),tide);
    goal=lerp(goal,target(x+31,167+16*recoil,-42),recoil);
    hand=g(47.59,48.88,49.54,50.97)+g(75.84,76.87,78.21,79.94)+g(126,127.45,129,131.5)+g(168.23,169.47,172.43,173.92)+g(191.41,192.62,193.87,195.15)+g(214,216.4,218,220.6);
    goal=lerp(goal,breast+out*7+f*7+Z*(2+7*name),hand);
    goal=lerp(goal,target(695,198,-19),end);
    point=end+salt+sprout+moss;lock=point+tide;
   }else{
    goal=lerp(goal,target(478,285,1),drift);
    goal=lerp(goal,target(x+46,205,2),recoil);
    goal=lerp(goal,target(x+59,353,37),.85*(moss+tide+sprout));
    goal=lerp(goal,target(x+49,257,-9),g(127,130.9,133.35,134.7));
    lock=drift;
   }
   V dir=(goal-S).unit();
   V reach=lerp(dir,(dir+Z*(.59*raised)+L*(.36+.24*lock)).unit(),min(1.,acting+lock));
   if(j){
    reach=lerp(reach,V{.966,.16,.142},flame+rainPalm);
    reach=lerp(reach,V{.06,.015,-.98},birds);
    reach=lerp(reach,V{.89,.11,-.43},salt);
    reach=lerp(reach,V{-.02,.07,-.99},rim);
    reach=lerp(reach,V{.84,.06,.53},greet);
    reach=lerp(reach,r[5]*(L*.85+F*.45),lift);
    reach=lerp(reach,V{.97,.07,.16},end);
    reach=lerp(reach,V{.78,.27,.59},recoil);
    reach=lerp(reach,(f*.39-out*.82+Z*.42).unit(),hand);
    reach=lerp(reach,V{.32,.11,-.95},tide*.42);

   }else{
    reach=lerp(reach,V{-.49,.11,-.85},drift);
    reach=lerp(reach,V{-.53,.51,-.72},open);
    reach=lerp(reach,V{-.14,.09,-.97},thaw);
    reach=lerp(reach,V{.72,.07,-.63},moss+tide+sprout);
   }
   reach=reach.unit();
   double la=(o[i+2]-o[i+1]).len(),lb=(o[i+3]-o[i+2]).len();
   V W=goal-reach*(25.5+point*.6);
   // Keep the wrist clear of the shoulder during the shielding gesture.
   if(j)W.x+=11*g(139,141.8,142.65,143.4);

   if(j)W=lerp(W,S+V{32,-10,10},recoil*.75);
   else W=lerp(W,S+V{40,5,4},recoil*.8);
   // Ease into extension over the final few degrees instead of abruptly
   // hitting a straight-arm stop. Keep the hard limit for locked targets.
   auto wristLimit=[&](V w){
    const double maximum=la+lb-.55,d=(w-S).len(),soft=5.4*(1.-lock);
    // Keep forearm and biceps from folding into one another.
    // A 26 px separation corresponds to ~144 degrees of flexion.
    if(d<31. && lock<1.){
     double room=d<21.?26.-d:pow(31.-d,2)/20.;
     return w+(w-S).unit()*(room*(1.-lock));
    }
    if(d<=maximum-soft)return w;
    if(d>=maximum+soft)return S+(w-S).unit()*maximum;
    double over=d-maximum+soft;
    return S+(w-S).unit()*(d-over*over/(4.*soft));
   };
   W=wristLimit(W);
   V pole=out*(.53+.26*raised)-Z*(.4+raised)-f*.91;
   pole=lerp(pole,out*.55-Z*1.8-f*.18,hand);
   pole=lerp(pole, V{-.95,side*.75,-.67},g(139,141.55,145.2,148.6));
   pole=lerp(pole, V{-.24,side*.73,-.69},drift);

   if(j)pole=lerp(pole,V{.08,-1.11,-.97},g(24.1,26.4,30.4,32.66));
   else pole=lerp(pole,V{-.82,.12,-1.47},g(90.4,92.,99.76,102.)+g(182,184.5,190.3,192.7));

   if(!j)pole=lerp(pole,V{-.97,1.11,-.65},g(89.4,91.47,93.87,95.14));
   if(j)pole=lerp(pole,V{-.71,-.36,-.78},g(193.38,194.47,198.03,199.28));
   if(j)pole=lerp(pole,V{.59,-.92,-.71},g(61.84,63.73,67.05,68.91));
   if(j)pole=lerp(pole,V{-.27,-.73,-.93},a(264.12,266.75));
   V E=joint(S,W,pole,la,lb);
   // Share the bend between forearm and wrist. A large angle is usually
   // caused by trying to keep the palm parallel to a moving surface.
   // Rotate from the elbow and re-solve the shoulder while holding the
   // extended fingertip at its world mark.
   const V nail=W+reach*(25.5+point*.6);
   for(int k=0;k<4;k++){
    V lower=(W-E).unit();
    double strain=phase(lower.dot(reach),.87,.21);
    if(!strain)break;
    reach=lerp(reach,(nail-E).unit(),.52*strain).unit();
    W=nail-reach*(25.5+point*.6);
    if((W-S).len()>la+lb-.55)W=S+(W-S).unit()*(la+lb-.55);
    if(!lock&&(W-S).len()<26)W=S+(W-S).unit()*26;
    E=joint(S,W,pole,la,lb);
   }
   p[i+2]=E;p[i+3]=W;
   for(int l=i+1;l<=i+2;l++)r[l]=swing(base*(o[l+1]-o[l]),p[l+1]-p[l])*base;

   // Transport the resting hand frame along the reach. Blending a
   // fixed thumb axis with the world up vector can flip 180 degrees
   // as the shoulder rolls over the fingers during a deep crouch.
   V thumb=swing(Z*(-1),reach)*(rot(Z,torso)*F);
   if(j)thumb=lerp(thumb,V{0,-1,.06},g(23.74,24.61,26.12,27.28)+flame);
   if(j)thumb=lerp(thumb,V{0,.85,.52},g(18.91,20.04,23.01,23.97)+sprout+moss);
   if(j)thumb=lerp(thumb,V{.03,.79,.63},end);
   if(j)thumb=lerp(thumb,r[5]*(F*.8+Z*.6),lift);

   V tipRest=o[i+9]+(o[i+9]-o[i+8]).unit()*3.7;
   M palm=match(tipRest-o[i+3],o[i+7]-o[i+16],reach,thumb);
   r[i+3]=palm;
   for(int k=0;k<5;k++){
    int b=i+4+3*k;
    double curl=k==0?4:((1-point)*(.38+.12*wind)+point*(k==1?0.:(1.+.35*end)))*(25.+k*3.);
    if(j)curl*=1-(rainPalm+flame+moon+greet+lift)*.69;
    if(j&&k>1)curl+=end*(18.+(k-2)*2.);
    if(!j&&k>0)curl+=drift*((k==1?0.:34.)-curl);
    for(int u=0;u<3;u++){
     int par=u?b+u-1:i+3;
     child(b+u,par,r[par]*rot(F,(-side)*curl*(u==0?.56:u==1?1.:.73)));
    }
   }
   index[j]=map(i+9,tipRest);
  }
 }
};
inline Pose& frameAt(double t){static Pose p(t);if(p.time!=t)p=Pose(t);return p;}
inline Pt tip(double t){return project(frameAt(t).index[1]);}
inline Pt foot(double t){return project(frameAt(t).footlight);}
inline Pt heart(double t){return project(frameAt(t).breast);}
}
