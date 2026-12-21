#pragma once
#include "common.hpp"
#include "fauna.h"
#include "daylight.h"

// The same bluff is occupied by different communities as the ages pass.
// All positions are a function of song time so a seek can enter mid-step.
namespace kin {
using namespace fauna;
enum Age { foragers, glacial, flood, hearth, weavers, coast };
enum Motion { freeHand, staff, point, reach, bundle, spindles };
struct Person {
 Age age;
 int id;
 double x,y,size,dir=1;       // contact plane and facing
 double travel=0, crouch=0;    // travel is measured in shoreline units
 Motion task=freeHand;
 double action=0;
 double gaze=0;
 V target={};                // optional shared hand position
 double wind=0;
};

struct Family : Plate {
 double t;
 days::Sun sun;
 explicit Family(cairo_t*c,double clock):Plate{c},t(clock),sun(clock){texture=-1;}
 // The profile changes in brow, vault, muzzle and neck length across the
 // sequence. Hair follows the skull, with delayed drag at the free ends.
 void profile(V n,double theta,const Person&p,bool child,bool longhair,Col base,Col rim,Col low){
  bool old=p.age==foragers, cold=p.age==glacial, silver=p.age==coast&&p.id==3;
  push(n,child?1.28:old?1.1:1,theta);
  Col hair=silver?0xa6a397:0x332b25;
  double jaw=old?3:cold?1.5:0, brow=old?2:0;
  M({-6,3});C({-4,-1},{-12,-5},{-10,-13});
  C({-9,-24+brow},{6,-25+brow},{10,-17+brow});
  L({10+brow,-13});L({9+brow,-12});
  L({12.7+brow,-7.9});L({10.1+brow,-7.2});
  L({10.7+jaw,-5.9});L({10.+jaw,-5.1});
  L({10.6+jaw,-4.4});L({10+jaw,-3.7});
  Q({10+jaw,-3.7},{11.9+jaw,.1},{6+jaw,-.2});
  L({4,0});L({5.4,4});close();
  grad({12,-11},{-4,-4},rim,base,low,1,.7);
  line({8.9+jaw,-5},{10.6+jaw,-5},low,.67);
  bow({6,-12},{8,-13.6},{10+brow,-12},low,.93);
  line({7,-11.8},{8.9+brow,-11.34},low,.87);
  line({8,-10},{9.3,-10.1},rim,.68,.88);
  if(!child&&!longhair&&!silver){
   M({.5,-10});C({3,-7},{4,-5},{10+jaw,-4});L({10+jaw,-.4});
   Q({10+jaw,-.4},{7,2.9},{1,-.6});close();fill(low,old||cold?.95:.78);
  }
  M({-6,-1});C({-13,-5},{-14,-15},{-8,-20+brow});
  C({-3,-25+brow},{9,-24+brow},{11,-16+brow});
  Q({11,-16+brow},{8,-17},{5,-15});
  L({3,-10});L({1,-11});L({-2,-9});L({-3,-3});close();
  grad({6,-23},{-4,-4},silver?chalk:base,hair,silver?base:low,1,.67);
  for(int i=0;i<10;i++){
   double x=hash(i+6)*17-8;
   V a={x,-21+brow+.076*x*x};
   bow(a,a+V{-4,-2.1},a+V{-6,3},i%3?hair:rim,.7,i%3?1:.51);
  }
  dot({.1,-8.4},1.7,2.9,base,1,-.44);line({0,-8.7},{.7,-7.9},low,.72);
  if(longhair){
   double trail=sin(3*t+p.id)-2*p.wind;
   if(p.id==2||cold)dot({-10,-13},6,6,hair);
   for(int j=0;j<12;j++){
    V a={-11.+.49*j,-12};
    M(a);C(a+V{-6,8},a+V{4+trail,20},a+V{-3+2*trail-7*hash(j),23+hash(17+j)*14});
    stroke(j%5?hair:base,j%5?1.8:.96,.94);
   }
  }
  pop();
 }
 void ground(const Person&p,V foot,double lift,Col low){
  double a=1-lift;
  shade(foot.x+3,0,16,2.7,.72*a,low);
  double length=(.47+sun.life*.53)*sun.azimuth*p.dir*(-69+40*p.crouch);
  V base={foot.x,1};
  M(base+V{-5,0});L(base+V{length-15,8});L(base+V{length+17,9});L(base+V{10,1});close();
  fill(low,.106*a);
 }
 void person(Person p){
  bool child=p.id==1,woman=p.id==2||p.id==4,old=p.age==foragers;
  bool modern=p.age==coast,cold=p.age==glacial,cloth=modern||p.age==weavers;
  bool moving=p.travel!=0;
  double u=p.crouch;
  double footfall=old?82:child?90:cold?98:106;
  double d=p.travel/p.size+(p.id+.16)*footfall*.178;
  double phase=tau*d/footfall,wave=moving?cos(phase-.31):0;
  double air=sin(2.25*t+.3*sin(3*t)+1.77*p.id);
  double bend=(old?.37:cold?.16:.067)+.41*u+.11*u*u+.23*p.wind+.043*wave+.016*air;
  Col cloths[]={0x607368,0xb68442,0x88563e,0x6c715f,0x625448};
  Col dark=modern?0x383633:0x403329, tone=cold?0x655243:old?0x69402b:0x845237;
  Col garment=cloth?cloths[p.id]:cold?(woman?0x73583e:0x524739):old?0x583a28:p.id%2?0x68442f:0x705540;
  Col sunlit=modern?0xb5a68d:cold?0xd6b687:0xb88960;
  push({p.x,p.y},p.size,0,p.dir);
  V feet[2];double rolls[2];
  double high=94.6-(old?12:0)-(30.+19*u)*u+(moving?-1.85-2.52*cos(phase*2-.97):.18*air);
  double upper=old?40:45,lower=old?39:44;
  double strideBias=old?6:3;
  shade(0,1,55,5.8,.54,dark);
  // A stationary heel stays planted as the knees flex and load changes.
  double stance=modern?0:p.age==hearth?.97:p.age==flood?.61:.38;
  for(int i=0;i<2;i++){
   Step f=moving?step(d,footfall,i*.5,15+6*p.wind,.59):Step{(i?11.:-8.)+stance*(i?6:-10),0,0,0};
   feet[i]={f.x-strideBias,f.y-5.3-1.55*i};rolls[i]=f.roll;
   ground(p,feet[i],f.lift,dark);
   double maxY=sqrt(std::max(0.,(upper+lower-.26)*(upper+lower-.26)-feet[i].x*feet[i].x));
   high=std::min(high,maxY-feet[i].y);
  }
  V hip={0,-high},up=arc(bend-pi*.5),side=up.perp();
  V shoulder=hip+up*(54+air*.58),neck=shoulder+up*9+side*(old?9:4);
  auto leg=[&](int i){
   V b=feet[i],k=knee(hip,b,upper,lower,-1);
   Col pants=modern?0x424345:tone;
   Col light=i?garment:(modern?0x928774:sunlit);
   double wide=modern||cold?2.35:0;
   skin({{hip,12.6},{lerp(hip,k,.28),11.3},{lerp(hip,k,.69),8.39},{k,6.19+wide},
    {lerp(k,b,.34),6.98+wide},{lerp(k,b,.79),3.8+wide},{b,3.31+wide}},
    i?dark:pants,light,dark,1,.5);
   push(b,1,rolls[i]*1.1);M({-5,5});Q({-5,5},{-5,-2},{1,-4});L({7,.3});
   Q({7,.3},{18,1},{16,4.6});L({8,5.8});close();
   grad({6,-2},{5,5},light,modern||cold?dark:pants,dark,1,.64);pop();
  };
  auto arm=[&](int i){
   double bone=old?34:30.4;
   V a=shoulder+side*((i?1:-1)*3.1+wave*(i?1:-1)*4);
   double swing=(i?-1:1)*wave*.46;
   V elbow=a+arc(1.70+swing+.15*u,bone),hand=elbow+arc(1.15+swing-.38*u,bone*.9);
   bool planted=p.task==staff&&i==0;
   bool shared=p.task==reach&&i==0;
   bool waving=p.task==point&&i==0;
   bool spindle=p.task==spindles;
   if(planted){
    Step f=step(d,footfall,.49,17,.59);
    V root={(old?55.:41.)+(moving?f.x:0),moving?f.y:-1};
    hand=root+V{-1.5-(moving?.82*f.x:0.),-114.+41*u};
    V end=root+(hand-root)*1.54;
    bow(root,hand+V{-1.43,0},end,dark,3.27);bow(root+V{.61,0},hand+V{-.82,0},end+V{.61,0},sunlit,.93);
    bow(end,end+V{-.61,-9},end+V{2,-8.5},dark,2.62);
   }
   if(shared)hand=lerp(hand,V{(p.target.x-p.x)*p.dir/p.size,(p.target.y-p.y)/p.size},p.action);
   if(waving)hand=lerp(hand,a+V{50,-20+5*air},p.action);
   if(spindle)hand=V{31./p.size+1.61*i+1.4*air,-80./p.size+3*i+5*sin(t*3.01+pi*i)};
   if(shared||waving||planted||spindle){
    V reach=hand-a;
    if(reach.len()>bone*1.9-.1)hand=a+reach.unit()*(bone*1.9-.1);
    elbow=knee(a,hand,bone,bone*.9,1);
   }
   V f=(hand-elbow).unit();Col edge=i?garment:sunlit;
   skin({{a,8.3},{lerp(a,elbow,.45),7.2},{elbow,4.7},{lerp(elbow,hand,.34),5.34},{hand,3.1}},
    i?dark:tone,edge,dark,.72,.46);
   if(cloth||cold){
    skin({{a+up*3,8.19},{a,9.4},{lerp(a,elbow,.43),8.9},{elbow,7.65},{lerp(elbow,hand,cold?.88:.42),6.8}},
      i?dark:garment,edge,dark,.94,.49);
    for(int j=0;j<4;j++){
      V m=elbow+(hand-elbow)*(.13*j);line(m+f.perp()*4,m-f.perp()*4+V{1,1},dark,.87,.65);
    }
   }
   dot(hand+f*2,4.8,3.6,i?dark:tone,1,atan2(f.y,f.x));
   line(hand+f.perp()*2,hand+f*5,edge,1.1,.89);
   if(!planted)line(hand+f*3,hand+f*(waving?10.:7.),i?dark:tone,2.4);
  };
  leg(1);arm(1);leg(0);
  skin({{shoulder,10},{neck,7.1},{neck+up*7,6.1}},tone,sunlit,dark,.9,.34);
  double r=woman?13.5:16;
  skin({{hip-up*6,13},{hip,14.1},{hip+up*15,12.1},{hip+up*36,r},{shoulder,r-.4},
    {shoulder+up*5,8}},garment,sunlit,dark,.81,.46);
  push(hip,1,bend);
  double fly=-17-1.3*sin(phase+2.6*t)-4*p.wind;
  double hem=modern?7.:cold?19.:woman?28.:13.;
  double gait=wave*4.7+5*u;
  double slit=hem-2+sin(2*t+phase);
  // The side seam follows the thigh. A hanging outer flap pulls away
  // under the same wind that rolls snow and rain across the hill.
  M({-9,-57});
  C({-24,-41},{-10,-19},{fly,slit});
  C({-7+gait,hem+1},{-3+gait,hem-4},{4+gait,hem+1});
  L({7+gait,hem-1});
  Q({7+gait,hem-1},{14+gait,hem+1},{16+gait,hem-4});
  C({10,-21},{18,-27},{15,-45});Q({15,-45},{12,-55},{7,-58});
  close();
  grad({17,-42},{-16,-26},sunlit,garment,dark,.98,.72);
  for(int j=0;j<16;j++){
    double start=hash(j)*26-13;
    M({start,-35+12*hash(j+52)});
    C({start*.78,-21},{start+3,-11},{start+(j%2?3:-1)+gait*.71,hem-6});
    stroke(j%3?dark:sunlit,.66,.26);
  }
  for(int j=0;j<6;j++){
    double y=-24+3*j;
    bow({-11,y},{-5,y+6},{8,y-4},j%2?dark:sunlit,.83,.29);
  }
  if(!modern){
   line({-15,-8},{15,-10},dark,4.4);line({-15,-9},{15,-11},sunlit,.71,.82);
   coat({-4,-39},10,18,54,.66,.31);
  }
  if(cloth){
   // Bias-cut embroidery and wind-tugged lower edges of the garments.
   for(int i=0;i<19;i++){
    double z=i/18.,xx=fly+3+(12+gait-fly)*z;
    double yy=hem-3.-1.1*sin(z*6.4);
    if(!modern||p.id!=3)dot({xx,yy},.71,.84,i%3?sunlit:dark,.69);
    if(p.id==2||p.id==1){
     double xx=-10+hash(i+183)*19,yy=-45+hash(i+161)*30;
     dot({xx,yy},.6,1.19,sunlit,.46,-.8);
    }
   }
   if(modern){
     bow({-9,-52},{-3,-46},{13,-52},dark,2.9,.71);
     bow({-8,-53},{-3,-48},{14,-53},straw,1.12,.71);
     if(p.id==3)for(int i=0;i<6;i++)dot({12.+sin(i*1.25),-43.+7*i},.84,1.04,straw,.95);
   }
  }
  if(cold){
   skin({{{-16,-27},5},{{-14,-52},9},{{-4,-59},8},{{9,-55},6},{{14,-43},4}},garment,sunlit,dark,.86);
   coat({0,-56},19,12,67,.72,.74);
  }
  if(p.task==bundle){
   dot({-22,-36},13.9,20.6,garment,1,.18);
   dot({-21,-56},8.7,9.6,dark);dot({-16,-54},3.7,6.61,tone);
   M({-39,-47});Q({-39,-47},{-13,-30},{13,-43});L({12,-32});
   Q({12,-32},{-30,3},{-39,-47});close();grad({4,-37},{-31,-25},sunlit,garment,dark,1,.87);
   for(int k=0;k<4;k++)bow({-37.,-46.+2*k},{-25.,-28.+3*k},{-12.,-35.+2*k},sunlit,.82,.85);
  }
  pop();
  profile(neck,bend*.55+p.gaze+.043*air-.063*wave,p,child,woman,tone,sunlit,dark);
  arm(0);pop();
 }
 // Successive prints appear in three different strides, laid down by
 // the receding water. Their last toes coincide with the moving light.
 void prints(){
  for(int i=0;i<3;i++)for(int k=0;k<10+i*2;k++){
   double u=k/(9.+i*2),stamp=50.59+.31*i+u*2.84;
   double a=W(stamp,stamp+.36,55.2+.91*u,59.4+.78*u,t);
   if(a<.001)continue;
   double x=322+281*u+sin(6*u+i)*7,y=420-14*u+14*i+4*sin(4*u)+3*(k%2);
   push({x,y},1.61-i*.31,-.12+.12*(k%2));
   shade(0,0,16,7,.82*a,0xffb948);
   dot({-4,0},3.2,1.84,walnut,a);
   dot({2,0},5.1,2.53,walnut,a);
   dot({-4,-.65},3,1.65,chalk,.94*a);
   dot({2,-.6},5.4,2.21,0xffe198,.92*a);
   for(int j=0;j<5;j++)dot({8.7-.14*j*j,(k%2?1:-1)*(-2.2+j)},1-j*.085,.6,chalk,a);
   pop();
  }
 }
 // Negative hand stencils. The misted pigment collects around a bare
 // palm and five fingertips. The smaller imprint fits inside the larger.
 void pigment(V wrist,double angle,double scale,double alpha,int dir){
  if(alpha<.0001)return;
  push(wrist,scale,angle,dir);
  V knuckles[]={{-12,-11},{-10,-22},{-3,-23},{4,-22},{11,-19}};
  V ends[]={{-25,-22},{-18,-41},{-6,-46},{8,-43},{20,-33}};
  auto dist=[&](V p){
   double d=((p+V{0,13}).len()-14);
   for(int j=0;j<5;j++){
    V r=ends[j]-knuckles[j],q=p-knuckles[j];
    double t=sat((r.x*q.x+r.y*q.y)/(r.x*r.x+r.y*r.y));
    d=std::min(d,(q-r*t).len()-(j?3.31:4.31)+.77*t);
   }
   return d;
  };
  for(int j=0;j<1270;j++){
   V q={hash(3*j)*84-42,hash(3*j+1)*78-61};
   double d=dist(q);
   if(d<=0||d>15)continue;
   double f=(1-S(0,15,d))*alpha;
   dot(q,1.29+hash(j*3+2),.71+.93*hash(j*3+2),j%3?0x995232:0x67361f,.58*f,.18);
  }
  pop();
 }
 void stencil(){
  double a=W(126.5,128.68,132,135,t),b=W(129.54,130.96,132.8,135.41,t);
  pigment({335,442},-.38,1.08,a,1);
  pigment({385,445},.44,.93,a,-1);
  pigment({359,449},-.15,.68,b,-1);
  shade(362,429,47,38,b*.49,chalk);
 }
 void reunion(bool returnHome){
  double q=t-(returnHome?242:0);
  double look=W(3.18,5.84,8.31,11.66,q)+.81*W(13.1,14.8,16.9,18.64,q);
  double dip=W(10.45,12.88,14.03,17.17,q);
  double tide=returnHome?W(253.92,255.25,256.31,258.73,t):0;
  // The youngest points out the high bird. The next generation lowers
  // to see at the same height while the elder rests on a staff.
  person({coast,3,292,418,.742,1,0,.003+tide*.3,staff,0,.2-.42*look});
  person({coast,2,361,422,.726,1,0,.209+dip*.42+tide*.13,reach,1,
     .29-.42*look+.12*dip,{399.,337.+5*tide}});
  person({coast,1,400,423,.588,1,0,.23*tide,point,look,-.19-.32*look});
  if(returnHome){
   double q=t-248.;
   person({coast,4,148+q*24.4,431,.694,1,222+q*24.4,.01+tide*.5,bundle,0,-.19});
  }
 }
 void gathering(){
  double look=W(166.68,168.9,170.11,172.91,t);
  double kneel=1-W(166.05,168.2,170.67,173.31,t);
  double d=(t-164.)*28.6;
  // Two adults turn stones as the group follows the shore. The body
  // comes down over planted heels before the shell leaves the wrack.
  person({foragers,2,102+d,411,.61,1,213+d,0,bundle,0,-.18*look});
  person({foragers,3,289,421,.746,1,0,.1+.54*kneel,staff,0,.24-.45*look});
  person({foragers,1,477,417,.558,-1,0,.08+.55*kneel,point,look,.39-.71*look});
  double lift=S(165.92,168.34,t);
  V shell={419-1.8*lift,399-73*lift};
  person({foragers,0,362,429,.882,1,0,.9*kneel,reach,1,.34-.37*lift,shell});
  push(shell,1,-.67*lift);
  M({-7,1});C({-12,-7},{1,-12},{8,-5});L({7,0});close();
  grad({2,-10},{-2,0},chalk,straw,burnt);
  for(int i=0;i<6;i++)line({3,0},{i*2.-7.,-5.-sin(pi*i/6.)*3},burnt,.67);
  pop();
 }
 void exodus(){
  double storm=W(174,176.53,181,183.6,t),rise=W(182.94,183.82,185,186.71,t);
  // Feet are driven by integrated distance, including the brief check
  // before the high water. Each member has an independent stride.
  auto travel=[&](int i){
   double q=t-170-.19*i;
   return q*24.9 + 5*sin(q*.96+i) - 25*S(11,14.7,q)+24*S(15.9,18.4,q);
  };
  for(int i:{4,3,2,1,0}){
   double d=travel(i);
   double s[]={.815,.527,.704,.612,.571},z[]={433,425,422,419,413};
   double x=128+d-i*55;
   double wind=storm*(.71+.15*sin(t*3+i))+.58*rise;
   double back=W(181,183,185.62,188.1,t);
   double eye=.23*storm+.2*rise-.51*W(185.8+.28*i,187.93+.24*i,189.37+.28*i,192.5,t);
   person({glacial,i,x,z[i],s[i],1,d+351.,.28*rise,i==2?bundle:i==0||i==3?staff:i==1?point:freeHand,
      back,eye,{},wind});
   if(x>100){
    // Powder kicked up by each heel settles downwind onto the ice.
    double cycle=fract((d+351.)/(s[i]*(i==1?90:98))+(i+.16)*.178);
    for(int j=0;j<7;j++){
      double f=fract(cycle*2-.15+.06*hash(j));
      V q={x-s[i]*(25+f*(34+22*hash(j+8))),z[i]-28*f*(1-f)*hash(j+20)};
      dot(q,1.5,.85,chalk,(1-f)*.8*storm,-.28);
    }
   }
  }
 }
 void crossing(){
  double rise=W(191.95,195.6,198.82,203.65,t);
  double pull=W(194.7,196.92,197.4,199.45,t);
  double grip=W(190.7,192.11,200.69,203.92,t);
  // A chain across the current. The two rescuers' hands share a world
  // point despite different leg lengths. Their centre of mass shifts
  // towards high ground before the smaller member can stand again.
  double wave=.06*rise*sin(t*3.67);
  V clasp={339-5*pull,344+22*rise-20*pull+wave*21};
  double walk=(t-192)*22.6;
  person({flood,2,570-walk,411,.66,-1,352+walk,.13+.28*rise,bundle,0,.1,{},.6*rise});
  person({flood,3,216,413,.715,1,0,.29+.34*rise,staff,1,.11,{},rise});
  person({flood,0,295,424,.815,1,0,.63+.16*rise-.23*pull+wave,reach,grip,.14,clasp,.43*rise});
  person({flood,1,375,427,.637,-1,0,.29+.32*rise-.33*pull+wave,reach,grip,.06-.34*pull,clasp,.39*rise});
  person({flood,4,423,432,.776,-1,0,.57+.23*rise,reach,grip,.11,{376,342+17*rise},.61*rise});
 }
 void brand(V a,V b,double width){
  V mid=lerp(a,b,.55)+V{2,3};
  V side=(b-a).unit().perp();
  skin({{a,width*.54},{mid,width},{b,width*.82}},0x774326,0xc8a065,walnut,.85,.72);
  for(int j=0;j<6;j++){
    V offset=side*(width*(hash(j)*2-1));
    bow(a+offset*.5,mid+offset,b+offset,j%3?walnut:straw,.74,.66);
  }
  V fork=mid+V{(b-a).x*.25,-11};
  line(mid,fork,burnt,width*.81);
  line(fork,fork+V{3,-1},straw,width*.31);
 }
 void camp(){
  double carry=S(203.79,205.63,t);
  double lower=S(205.69,208.36,t);
  double flame=S(207.85,209.44,t);
  double tend=W(208.4,209.58,211.3,213.02,t);
  double gather=W(210.7,212.56,216.39,219.09,t);
  double glow=flame*(.91+.08*sin(6.01*t)+.08*sin(15.41*t));
  shade(365,424,118,13,.78);
  shade(365,417,118,19,.87*glow,0xffa62c);
  for(int j=0;j<12;j++){
    double u=tau*j/12.;
    dot({365+cos(u)*33,420+sin(u)*6},5+hash(j*2)*4,2+hash(j*2+1)*3,j%2?0x44342d:0x75604a);
  }
  brand({391,422},{337,425},3.8);
  brand({343,418},{396,417},4.1);
  V wood={318+9*carry+2*lower,396-21*carry+22*lower};
  V end=wood+arc(.45-.09*carry+.01*lower,54);
  person({hearth,2,245,414,.734,1,0,.04+.38*gather,bundle,0,.14-.15*gather});
  person({hearth,1,481,416,.513,-1,0,.51+.32*gather,point,.7*tend,.19-.38*gather});
  person({hearth,3,416,423,.773,-1,0,.78+.18*tend,reach,.49+.51*tend,.22,{383,382}});
  person({hearth,0,295,430,.818,1,0,1.08-.29*carry+.29*lower-.34*gather,reach,1-S(208.22,209.76,t),.15-.17*gather,wood});
  brand(wood,end,4.42);
  if(flame<.001)return;
  shade(365,393,85,91,.47*glow,0xff9f26);
  shade(365,410,54,39,.87*glow,0xffc72a);
  // Independent eddies in a common updraught. No abrupt random frames.
  for(int j=0;j<16;j++){
   double v=fract(.45*t+hash(61+j)),r=3+v*17;
   V q={365-v*58+sin(5*v-t)*17*v,390-118*v};
   shade(q.x,q.y,r,r*1.24,.123*glow*(1-v),j%3?0x837867:chalk);
  }
  for(int j=0;j<31;j++){
   double col=hash(18+j),v=fract(t*(1.57+.68*col)+hash(10+j));
   double x=(col-.5)*36,tip=flame*(14+22*hash(115+j)+23*v-abs(x)*.4);
   V root={365+x,418.+5*sin(28*col)};
   V high=root+V{5*sin(6*v+t*2+x*.12)-5*v,-tip};
   double r=(4.8-1.8*v)*flame;
   M(root+V{-r,0});
   C(root+V{-10,-12},high+V{7,12},high);
   C(high+V{0,8},root+V{13,-19},root+V{r,0});close();
   grad(root,high,0xffffc0,0xffaf27,0xcd4515,.69*glow*sin(pi*v),0);
  }
  for(int j=0;j<48;j++){
   double v=fract(t*(.46+.71*hash(j))+hash(j+39));
   V q={365+(hash(39+j)*2-1)*19-34*v+7*sin(v*7+t+4*j),412.-(81+44*hash(87+j))*v};
   line(q,q+V{1,-2},j%3?0xffda6a:chalk,.68+.74*hash(136+j),glow*(1-v));
  }
 }
 // On the near bank, bundles of reeds become a shelter. The elder and
 // weaver bind the ridge before the first fishing boats cross the bay.
 void rafters(){
  V eave={402,418};
  double angle=-.54-.45*S(218.31,221.93,t);
  V spar=eave+arc(-pi-angle,124);
  double weave=S(222.39,230.7,t);
  V left={266,421};
  shade(341,421,97,11,.67);
  if(t>220.87){
   double a=S(220.87,222.8,t);
   for(int i=0;i<8;i++){
    V base={left.x+hash(12+i)*116,416+hash(6+i)*3};
    V tip=spar+V{-4+9*hash(4+i),-2.-8*hash(8+i)};
    line(base,lerp(base,tip,a),walnut,2.4,a);
   }
   M(left);L(spar);L(eave);close();grad({338,324},{336,418},straw,burnt,walnut,.86*weave,.66);
   for(int i=0;i<64;i++){
    double u=i/63.,f=S(.38*u,.86+.14*u,weave);
    if(f<=.001)continue;
    V foot=lerp(left,eave,u)+V{0,hash(i)*5},tip=lerp(foot,spar+V{2,-3},f);
    bow(foot,lerp(foot,tip,.5)+V{hash(i+1)*6,2},tip,i%3?0x865634:0xb7894a,2.74,f);
    line(foot+V{1,0},tip,straw,.66,f*.81);
   }
   for(int i=0;i<6;i++){
    double f=.1+.14*i,a=S(f,f+.15,weave);
    V lhs=lerp(left,spar,f),rhs=lerp(eave,spar,f);
    bow(lhs,lerp(lhs,rhs,.5)+V{1,7},rhs,walnut,1.78,a);
   }
   M({321,420});C({303,356},{371,366},{359,419});close();fill(0x332821,.96*weave);
   M({324,420});C({316,390},{360,387},{355,418});close();fill(0xe29943,.53*weave);
   line(left,spar,walnut,3.22,a);line(left+V{1,0},spar,straw,1.04,a);
  }
  V pole=lerp(eave,spar,.968);
  V h=lerp(eave,spar,.329);
  person({weavers,3,288,424,.801,1,0,.94-.73*S(218.31,221.93,t),reach,
          1-S(222.43,224.36,t),.1,pole});
  person({weavers,1,452,419,.476,1,0,.05,point,W(224,226,228.23,230.11,t),-.17});
  person({weavers,0,408,429,.794,-1,0,1.07-.17*S(218.5,221.94,t)-.89*S(224,225.96,t),reach,
          1-S(223.1,224.7,t),.22,h});
  line(eave,spar,walnut,4.54);line(eave+V{.55,.54},spar+V{.55,.54},straw,1.22);
  double d=(t-220)*28.53;
  person({weavers,2,54+d,437,.823,1,d+318,.03,bundle,0,-.16});
 }
 // The woven net goes from an empty frame to a catching surface. Opposed
 // hands move the shuttle in alternating directions at a human cadence.
 void net(){
  double rise=S(232.6,239.71,t);
  V a={359,343},b={462,339};
  for(V q:{a,b}){
   line(q+V{1,-19},{q.x,424},walnut,4.6);
   line(q+V{1,-17},{q.x+1,423},straw,1.14);
   for(int j=0;j<5;j++)line(q+V{-3,-4.+2*j},q+V{3,-6.+2*j},j%2?straw:burnt,1.5);
  }
  auto linepoint=[&](double u,double v){
    return lerp(a,b,u)+V{v*sin(t*2.7+7*u)*5,9*sin(u*pi)+v*56*rise+sin(7*u-t*2)*v*4};
  };
  for(int i=0;i<=17;i++){
   double u=i/17.;V r=linepoint(u,1);
   for(int j=0;j<11;j++){
    double f=u+(j%2?1:-1)*sin(u*pi)/82.;
    double g=u-(j%2?1:-1)*sin(u*pi)/82.;
    V right=linepoint(f,j/11.),down=linepoint(g,(j+1)/11.);
    line(right,down,walnut,.89);
    line(right+V{.82,0},down+V{.82,0},chalk,.62);
    if(i<17)line(right,linepoint(f+1/17.,j/11.),walnut,.77,.76);
   }
   if(i%3==0)dot(r,2.3,3.11,burnt,rise);
  }
  for(int i=0;i<28;i++){
   for(double v:{0.,1.})line(linepoint(i/28.,v),linepoint((i+1)/28.,v),walnut,1.3);
  }
  person({weavers,2,328,420,.727,1,0,.24+.14*sin(t*2.1),spindles,1,.24});
  person({weavers,1,268,425,.502,1,0,.23,point,W(234.06,236.15,238.85,239.12,t),-.28});
  person({weavers,0,493,422,.773,-1,0,.235+.08*sin(t*2.3+.8),spindles,1,.15});
 }
};
inline void draw(cairo_t*c,double t){
 if((t>=19.78&&t<=50.59)||(t>60.26&&t<126.5)||(t>135.41&&t<160.64)||t>264.19)return;
 cairo_save(c);
 cairo_rectangle(c,0,186,742,303);cairo_clip(c);
 cairo_set_line_cap(c,CAIRO_LINE_CAP_ROUND);cairo_set_line_join(c,CAIRO_LINE_JOIN_ROUND);
 Family f(c,t);
 auto scene=[&](double a,auto fn){
   if(a<.001)return;
   if(a>.999){fn();return;}
   cairo_push_group(c);fn();cairo_pop_group_to_source(c);cairo_paint_with_alpha(c,a);
 };
 scene(W(1.6,4.33,17.35,19.78,t),[&]{f.reunion(false);});
 if(t>50&&t<61)f.prints();
 if(t>126&&t<136)f.stencil();
 scene(W(160.64,163.89,169.32,172.73,t),[&]{f.gathering();});
 scene(W(169.34,172.8,188.91,191.74,t),[&]{f.exodus();});
 scene(W(189.53,192.11,201.06,203.87,t),[&]{f.crossing();});
 scene(W(201.92,203.96,216.92,219.4,t),[&]{f.camp();});
 scene(W(217.46,219.24,229.69,232.91,t),[&]{f.rafters();});
 scene(W(230.42,233.05,240.14,243.03,t),[&]{f.net();});
 scene(W(241.29,244.42,259.04,264.19,t),[&]{f.reunion(true);});
 cairo_restore(c);
}
}
