#pragma once
#include "world.hpp"
#include "man.hpp"
#include "echo.hpp"
#include "flight.h"
#include "plants.hpp"
#include "fauna.h"
namespace tide {
constexpr int pearl=0xfffae2,gold=0xffce6c,umber=0x593b22,shine=0xfffff4;
void spark(cairo_t*c,double x,double y,double s,double a,int col=pearl) {
 if(a<.025)return;
 dab(c,x,y,s*.2,col,a);
 haze(c,x,y,s*2,s*2,col,a*.49);
 seg(c,x-s,y,x+s,y,.8,col,a*.7);
 seg(c,x,y-s,x,y+s,.8,col,a*.76);
}
void orbit(cairo_t*c,double x,double y,double rx,double ry,double thickness,int col,double a,double phase=0,double length=tau){
 if(a<.004||rx<.1||ry<.1)return;
 cairo_save(c); cairo_translate(c,x,y);cairo_scale(c,1,ry/rx);
 cairo_arc(c,0,0,rx,phase,phase+length);cairo_restore(c);
 ink(c,col,a);cairo_set_line_width(c,thickness);cairo_stroke(c);
}
void skyart(cairo_t*c,const Grade& k){
 double n=k.night,t=k.t;
 if(n>.002) {
  for(int i=1;i<655;i++){
   double x=rn(11*i)*1496-28+19*sin(.13*t),y=rn(i*11+1)*181.-5+7*cos(.188*t+i*.0007);
   if(x<0||x>=W||y<0)continue;
   double a=n*coastmask[int(y)][int(x)]*(.68+.32*cos(t*(1.3+rn(i*11+2)*1.8)+i));
   double size=.34+.82*rn(i*11+4);
   if(i%19==0)spark(c,x,y,(3.5+4.2*rn(i))*size,a,shine);
   else dab(c,x,y,size,i%5?shine:gold,a);
  }
 }
 double m=k.moon;
 if(m>.002){
   bool first=t<50;double d=first?t-7:(t<200?t-108:t-238);
   double x=(first?437:t<200?900:1000)+d*(t<200&&!first?4:6),y=(first?65:79)-d*2.7;
   double r=first?25:37;
   haze(c,x,y,r*4,r*4,pearl,m*.67);
   if(first){
    cairo_save(c);cairo_set_fill_rule(c,CAIRO_FILL_RULE_EVEN_ODD);cairo_arc(c,x,y,r,0,tau);cairo_clip(c);
    cairo_arc(c,x,y,r,0,tau);cairo_new_sub_path(c);cairo_arc(c,x+9,y-5.5,r-1,0,tau);
    ink(c,pearl,.97*m);cairo_fill(c);cairo_restore(c);
    ring(c,x,y,r,.8,pearl,.35*m);
   }else {
    dab(c,x,y,r,pearl,m*.96);
    for(int i=1;i<=140;i++){
     double u=i*2.4,v=r*sqrt(rn(i+6345))*.88;
     dab(c,x+v*sin(u),y+v*cos(u),.4+3.66*rn(i+772),0x916c46,m*.08);
    }
    ring(c,x,y,r+2,.72,shine,.9*m);
    haze(c,x,340,122,70,pearl,m*.72);
    for(int i=0;i<105;i++){
     double v=rem(i*.061+t*.086),xx=x+(.26+v)*(R(i+896)*63+11*sn(v*34+t*1.6));
     double y=300+v*162+1.5*sn(t*3.1+i);
     seg(c,xx-2,y,xx+4+rn(i)*17,y+.3,1+v*1.3,shine,m*(.35+.63*sin(v*M_PI)));
    }
    double clear=B(t,107,109.35,112.5,115.9);
    for(int i=0;i<5;i++){
      double z=rem(.09*t+i*.2),r=25+z*114;
      orbit(c,x,363,r,r*.223,1.3,shine,clear*sin(z*M_PI),.8*t+i,4.77);
      orbit(c,x,365,r,r*.223,.8,umber,.6*clear*sin(z*M_PI),.8*t+i,4.77);
    }
   }
 }
}
void meteor(cairo_t*c,const Grade&k){
 double t=k.t;if(t<137.5||t>152)return;
 double b=B(t,137.62,139.41,142.94,143.45),u=fcl((t-137.62)/5.38);
 double x=1405-291*u*u,y=16+281*u*u*u;
 if(b>.01){
   double len=66+201*u*u;
   for(int i=0;i<99;i++){
    double dx=R(i*5)*14*(.25+u),dy=R(i*5+1)*13*(.25+u);
    double w=rn(i*5+2)*len*(.94+.06*sin(t*5+i));
    seg(c,x+dx*.68,y+dy*.68,x+w+dx,y-w*(.84+.38*u)+dy,rn(i+1)*2+.55,i%4?gold:0xf39049,b*.21);
    seg(c,x+dx*.2,y+dy*.2,x+w*.68+dx,y-w*(.56+.27*u)+dy,.81,pearl,b*.38);
   }
   for(int i=0;i<73;i++){
    double q=rem(.78*t+rn(17*i+3)),d=10+q*len;
    dab(c,x+d+R(17*i+1)*q*33,y-(.91+.29*u)*d+R(17*i+2)*24*q,1+rn(17*i+4)*2.4,0xf6b54e,b*(1-q));
   }
   haze(c,x,y,95,95,0xffab46,b);haze(c,x,y,51,51,shine,b);
   dab(c,x,y,3+u*10,shine,b);
 }
 double p=max(t-143.,0.),a=E(142.88,143.14,t)*E(146.62,143.72,t);
 if(a<.001)return;
 double v=1-exp(-p*.68);
 haze(c,1114,296,390+370*v,372+296*v,0xffc669,.92*a);
 haze(c,1114,296,225+180*v,223+224*v,shine,k.impact);
 // Backlit ejecta fan out while hotter gas rolls up from the shoreline.
 // Each buoyant volume drifts with the prevailing westerly at altitude.
 for(int j=0;j<111;j++){
   double age=p-.62*rn(17*j+7);
   if(age<0)continue;
   double size=pow(min(1.,age*.75),.64);
   double side=R(17*j+8),up=rn(17*j+9);
   double radius=6+size*(31+41*rn(17*j+10));
   double x=1114+size*(side*(156-65*up)+24*sn(3*age+j)+71*age*up);
   double y=300-size*(26+up*206)-age*31+19*sn(2*age+j);
   double fade=a*E(0,.18,age)*(.65+.35*up);
   int hue=age<.68?(j%3?0xe48731:0xa44e26):(j%3?0x625142:0x513e34);
   haze(c,x,y,radius*1.48,radius*1.21,hue,fade*.84);
   haze(c,x+1,y+radius*.27,radius,radius,.21*age+up>.95?0xe4af6b:0xffdd89,fade*.72);
 }
 haze(c,1114,285,158+101*v,124+122*v,shine,1.2*a*exp(-p*.98));
 haze(c,1114,268,99+86*v,98+91*v,0xffcf6a,1.6*a*exp(-p*1.11));
 for(int i=0;i<2;i++){
   double z=p-i*.29;if(z<=0)continue;
   double r=400*(1-exp(-z*.72));
   // The pressure front piles up a breaking wave, seen obliquely.
   for(int m=0;m<740;m++){
     double q=(m+R(8*m)*.56)*tau/740.,s=sin(q),b=cos(q),radius=r+4.8*sn(m*.103+p*5)+4.2*R(m*5+2);
     double x=1114+radius*1.35*b,y=305+radius*.21*s;
     double h=(5+29*max(0.,s))*(1-exp(-z*4))*exp(-.42*z)*(.63+.37*rn(m));
     double opacity=a*E(.05,.48,z)*exp(-.55*z)*(.55+.44*s);
     seg(c,x,y,x+3*b,y-h,2.+r*.013,0xa07043,opacity*.47);
     seg(c,x,y-3,x+6*b,y-h-4,1.+r*.010,pearl,opacity*.91);
     dab(c,x+6*b,y-h*(1+rn(m*7+6)),.71+1.3*rn(m*7+3),shine,opacity);
   }

 }
 for(int i=0;i<630;i++){
   double q=p-.98*rn(i*5+4);if(q<0)continue;
   double x=1114+q*R(i*5+1)*202,y=294-q*(75+rn(i*5)*249)+q*q*76;
   if(y>321||y<0)continue;
   double d=rn(5*i+3);
   seg(c,x,y,x-2*R(i*5+1),y+5*(1.2-.5*q),.56+2.5*d,i%5?shine:0xdb8430,a*E(350,300,y));
 }
}
void rain(cairo_t*c,const Grade&k){
 double t=k.t;
 if(k.rain>.01){
   for(int i=0;i<900;i++){
    double speed=323+rn(11*i)*340;
    double x=rem(rn(11*i+1)-t*speed*.21/1550)*1550-55,y=rem(rn(11*i+2)+t*speed/553)*553-12;
    double v=rn(i*11+3),a=k.rain*E(515,324,y);
    seg(c,x,y,x-1.9-2.5*v,y+9+12*v,.6+v*.6,i%6?shine:umber,a*(i%6?.63:.24));
   }
   for(int i=0;i<51;i++){
    double u=rem(rn(i*5)+1.51*t);
    orbit(c,rn(i*5+1)*1436,315+rn(i*5+2)*132,u*15,u*3.25,.85,shine,k.rain*(1-u));
   }
 }
 if(k.snow>.01)for(int i=0;i<600;i++){
    double v=rn(i+405),x=rem(rn(9*i+3)+(.02+.017*v)*t)*1510-28+14*sn(t*1.5+i);
    double y=rem(rn(9*i+4)+(.09+v*.11)*t)*492;
    dab(c,x,y,.73+1.66*v,shine,k.snow*E(493,316,y)*(.5+.31*v));
 }
}
// Cut exposed strata along a changing water line. The cliffs are solid
// above the seam and the lower edge disappears into a band of foam.
void shelf(cairo_t*c,cairo_surface_t*rock,double x,double y,double width,double h,double alpha,double t){
 if(alpha<.001)return;
 double left=min(x,x+width),right=max(x,x+width);
 auto coast=[&](double u){
   return y+h*(.818+.035*sn(u*.043+t*1.58)+.034*sn(u*.021-t*1.66)
                  +.018*sn(u*.142+.78*t)+.015*sn(u*.68-t*2.1));
 };
 cairo_save(c);cairo_move_to(c,left,y-3);cairo_line_to(c,right,y-3);
 for(int i=0;i<=160;i++){
    double u=right-(right-left)*i/160; cairo_line_to(c,u,coast(u));
 }
 cairo_close_path(c);cairo_clip(c);
 print(c,rock,x,y,width,h,alpha);
 cairo_restore(c);
 double lower=max(left+5.,856.),upper=min(right-13.,1439.);
 for(int j=0;j<148;j++){
    double u=lower+(upper-lower)*rn(j*32+8)+4*sn(j+t),m=coast(u);
    double a=alpha*(.52+.43*sn(.012*u+t*2.8+.28*j));
    double span=3+15*rn(j*12+1),d=1+2*rn(j*4+5);
    seg(c,u-3,m+d,u+span,coast(u+span)+d,.7+d,pearl,.9*a);
    seg(c,u-1,m+d+2,u+span,coast(u+span)+d+2,.69,umber,.43*a);
 }
}
void banks(cairo_t*c,const Grade&k){
 static auto*rock=loadPNG("stone.png");static auto*palm=loadPNG("fern.png");static auto*harbor=loadPNG("harbor.png");
 double t=k.t;
 double shore=.49*B(t,29,31,39,42)+B(t,75.4,80.2,143.1,144.55)+B(t,147.8,151.3,202.65,205.52)+B(t,212,216,243,249);
 double garden=B(t,77,84,99,105)+B(t,108,115,142.93,144.34)+B(t,148.21,155,165,172)+.87*B(t,212,219,234,243);
 double now=B(t,234,244.45,256.6,266.2);
 if(now>.01) {
   // Individual towers rise asynchronously. Keep the lowest storeys on
   // the same horizon and preserve the vertical lines of the buildings.
   const int blocks[]={0,62,94,144,168,185,201,229,264,282,307,334,378,403,442,471,518,561,603};
   for(int j=0;j<18;j++){
      int x=blocks[j],width=blocks[j+1]-x;
      double start=234.0+rn(7*j+333)*6.5+3*gs((x-273)/127.);
      double h=145*(.10+.90*E(start,start+5.81+rn(83+j)*3.4,t));
      cairo_save(c);cairo_rectangle(c,891+x,133,width,176);cairo_clip(c);
      print(c,harbor,891,307-h,603,h,.93*now);cairo_restore(c);
   }
   haze(c,1206,302,387,40,pearl,.75*now);
   for(int i=0;i<83;i++){
    double x=953+495*rn(i*6+1);double y=301-rn(i*6+2)*59*gs((x-1217)/120);
    dab(c,x,y,.9,pearl,now*E(241,250,t)*(.45+.37*sin(t*1.7+i)));
   }
 }
 if(shore>.001){
  shelf(c,rock,928,285+30*(1-shore),670,74,.55*shore,t);
  double high=130*(.21+.79*garden);
  print(c,palm,846,369-high,715,high,garden*.92);
  shelf(c,rock,1536,313+(1-shore)*49,-661,105,shore*.98,t);
  haze(c,1078,420,545,52,pearl,.94*shore);
 }
}
void basebank(cairo_t*c,const Grade&k){
 static auto*rock=loadPNG("stone.png");
 print(c,rock,-121,263,922,306,.96);
 // As the last buildings retreat, expose a granite rest for both feet
 // of the returning eagle. The high spot is at x1130, y325.
 double reveal=E(239.8,249.6,k.t);
 if(reveal>.001){
    double h=87*(.46+.54*reveal);
    shelf(c,rock,1101,406-h,416,h,reveal,k.t);
    haze(c,1213,406,259,19,pearl,.63*reveal);
 }
 Pt foot=man::foot(k.t);
 double off=-10+16*sn(k.t*.3);
 oval(c,foot.x+off,424,69,5,0x472b0e,.28);
 haze(c,foot.x+off*2,425,102,15,0x553516,.47);
}
void rail(cairo_t*c,const Grade&k){
 double t=k.t,a=B(t,9.6,13.1,30.2,34.15);
 if(a<.002)return;
 auto height=[](double x){return 294.+.125*(425.-x);};
 auto wood=[&](double x,double y,double w,double h,bool post){
    cairo_save(c);cairo_translate(c,x,y);
    if(post)cairo_rotate(c,M_PI/2);
    else{cairo_matrix_t m;cairo_matrix_init(&m,1,-.125,0,1,0,0);cairo_transform(c,&m);}
    cairo_rectangle(c,0,0,w,h);ink(c,0x6a4528,a);cairo_fill(c);
    for(int i=0;i<310;i++){
      double xx=rn(i*5+1)*w,l=rn(i*5+2)*.32*w,v=rn(i*5+3);
      double yy=v*h;
      seg(c,xx,yy,min(w,xx+l),yy+R(i*5+4)*1.5,.35+rn(i*5+5)*1.59,v<.19?pearl:i%2?0xe8b370:0x342314,a*(v<.19?.71:.43));
    }
    seg(c,0,1,w,1,1.8,pearl,a*.92);seg(c,0,h,w,h,1.4,0x402918,.9*a);cairo_restore(c);
 };
 for(int x:{89,254,459}){
  double y=height(x);
  wood(x+9,y-17,436-y,17,true);
  oval(c,x,y-17,9,3,0x6e4629,a);oval(c,x,y-18,7.5,2.1,0xe8c584,a);
  oval(c,x,y-18,4,1.2,0x65412a,a);
 }
 wood(-5,height(-5),488,16,false);
 double gl=B(t,18.81,19.9,23,25.07);
 for(int i=1;i<167;i++){
   double x=rn(i*7+1)*467;if(i>111)x=428+R(i*7+1)*17;
   double r=.65+rn(i*7+2)*(i>111?2.35:1.44),y=height(x)-rn(i*7+3)*r*1.6;
   seg(c,x-r,y+r*.5,x+r,y+r*.5,r*1.6,0x6d492d,.62*a);
   seg(c,x-r,y,x+.44*r,y-.5*r,r*1.36,shine,a);
   if(i%13==0)spark(c,x,y,2+3*gl,a*(.5+.48*cos(4*t+i)));
 }
 spark(c,428,291,10,gl*(.8+.2*sin(t*4.5)));
 haze(c,429,294,39,27,pearl,.7*gl);
 // Contact knocks loose a little spray of salt, then rain washes the timber.
 for(int i=0;i<34;i++){
   double u=t-20.11-.44*rn(i+381);
   if(u<0||u>1.19) continue;
   double q=E(1.19,.57,u),x=428+R(43+i)*9+u*R(92+i)*30;
   double y=291-u*rn(119+i)*27+u*u*126;
   double r=1.22+rn(338+i)*1.52;
   seg(c,x-r*.29,y+.66,x+r*.77,y+1,r,umber,.54*q);
   seg(c,x-r*.29,y,x+r*.77,y-r*.18,r,shine,q);
   if(i%7==0)spark(c,x,y,3.8,q);
 }
}
}
namespace tide {
void tides(cairo_t*c,const Grade&k){
 double t=k.t;
 // The leading edge accelerates on the flood. Bubbles disperse as it runs back out.
 double rise=k.tide,sw=k.flow;
 double wind=1.62*t+.26*sin(t*.72);
 for(int j=0;j<7;j++){
  double life=rem(.162*t+j*.142857),p=life*life,dr=1+life*2.4;
  double y0=334+152*p-rise*51+8*sn(wind+j*23);
  double a=(.26+.19*rise)*sin(life*M_PI)*(.56+.3*sw+.38*rise);
  auto wave=[&](double x){return y0+dr*(2.3*sn(x*.024-wind+j*9)+sn(x*.046+wind*.97)+.52*sn(.11*x+.55*wind))+.012*(x-720);};
  double left=302+145*rn(j*5+21),right=1250+126*rn(j*5+22);
  double radius=23+19*p;
  for(int i=0;i<125;i++){
    int q=i*48+j*1553;
    double x=left+((right-left)*i/125)+8*sin(wind+i),y=wave(x);
    double m=a*E(317,364,y)*(.5+.46*sin(x*.022+.9*t+j));
    double span=rn(q+2)*16+3;
    seg(c,x,y,x+span,wave(x+span),dr*rn(q+1),pearl,m*1.67);
    seg(c,x+1,y+dr,x+span,wave(x+span)+dr,.85,0x53371a,m*.69);
    for(int h=0;h<3;h++)dab(c,x+R(q+6+h)*9,y+R(q+13+h)*dr*2,.42+rn(q+3+h),shine,m*1.88);
  }
 }
 // The tide climbs inside the circle and breaks into branching crests.
 double h=sw+.53*rise;
 if(h>.003){
  double y=376-75*rise-38*sw;
  for(int j=0;j<190;j++){
    double x=377+879*rn(j*8+1)+5*sin(t*1.8+j);
    double a=h*E(101,261,abs(x-720))*E(1380,982,x)*E(334,451,x);
    double u=rem(rn(j*8+2)+t*(.34+.16*rn(j*8+3)));
    double v=4*u*(1-u),w=y+22*sn(.022*x+t)-h*(29+78*rn(j*8+6))*v;
    double z=(v*.81+.25)*a;
    seg(c,x,w,x+1.9,w+8*(.5-u),.7+rn(j*8+5)*1.7,shine,z*.87);
    if(j%15==0)spark(c,x,w,4,z);
  }
 }
}
void seal(cairo_t*c,const Grade&k){
 double t=k.t;
 double spiral=B(t,-1.1,4.1,9.3,15.3),ocean=B(t,13,18,34,41),cell=B(t,33,39,45,51);
 double ice=B(t,135.7,138.55,142.95,143.58),reveal=E(214.6,221,t);
 double bloom=B(t,54.9,57.29,77.10,85.6)+B(t,169.2,174.5,178.3,184.9);
 double dance=B(t,86,91,97,102)+B(t,178,183,189,194);
 double life=B(t,193,201,208,215);
 double tint=.10+.30*ocean+.52*cell+.48*bloom+.33*dance+.58*ice+.81*reveal+.44*life;
 cairo_save(c);cairo_arc(c,720,197,140.8,0,tau);cairo_clip(c);
 dab(c,720,197,144,0xfff1cc,tint);
 if(spiral>.001){
   dab(c,720,197,143,0x4c5561,.90*spiral);
   haze(c,720,197,175,175,0xfed292,spiral*.99);
   for(int i=0;i<1730;i++){
     double v=rn(i*8+2),r=137*pow(v,.88),z=rn(i*8+1);
     double a=t*(.116+.19*(1-v))+8.54*pow(v,.59)+tau*(i%3)/3+R(8*i+3)*(.14+.53*z*z);
     if(i%5==0)a=rn(i*8+5)*tau+t*.04;
     double x=720+cos(a)*r,y=197+sin(a)*r*.928;
     double g=spiral*(.71+.29*sin(.6*t+i))*(1-.24*v);
     if(i%68==0)spark(c,x,y,4+r*.02,g,shine);
     else dab(c,x,y,.32+1.56*pow(z,5),i%7?pearl:gold,g);
   }
   haze(c,720,197,81,81,pearl,spiral);haze(c,720,197,36,36,shine,spiral);
 }
 if(ocean>.01){
  // Microscopic rosettes divide as the first shoals gather.
  for(int j=0;j<6;j++){
   double u=rem(t*.045+rn(j+4151)),r=12+24*rn(j*5+23);
   double x=720+R(j*5+1)*96+16*sin(t*.51+j),y=352-310*u;
   double a=ocean*E(0,.23,u)*E(1,.71,u);
   dab(c,x,y,r,0xfff3cb,a*.82);ring(c,x,y,r,.9,umber,a*.77);
   for(int i=0;i<37;i++){
    double q=t*.24+i*tau/37,dx=r*cos(q),dy=r*sin(q);
    seg(c,x+.35*dx,y+.35*dy,x+.88*dx,y+.88*dy,.74,0x774928,a*.58);
    dab(c,x+.78*dx,y+.78*dy,.94,umber,a*.66);
   }
   ring(c,x,y,r*.31,1.1,umber,a*.69);ring(c,x,y,.9*r,.7,umber,a);
   for(int i=0;i<9;i++)dab(c,x+r*.23*cos(i*2.4),y+r*.23*sin(i*2.4),1.15,0xaf8449,a);
  }
 }
 if(cell>.001){
   for(int j=0;j<=68;j++){
     double d=j*3.62-123,q=j*.223+t*1.17,w=39*sin(q),a=cell*gs(d/125);
     double x=720+.71*d,y=197-.71*d;
     seg(c,x-.71*w,y-.71*w,x+.71*w,y+.71*w,j%2?.55:1.27,0x956739,a*.82);
     dab(c,x-.71*w,y-.71*w,2.18,0x7b532d,a);dab(c,x+.71*w,y+.71*w,2.38,0xb8873f,a);
   }
 }
 if(bloom>.01){
  double w=t<100?t-55.6:t-169.2;
  int count=t<100?435:274;
  for(int i=0;i<count;i++){
    double v=sqrt(i/double(count)),a=i*2.399963+t*.084+v*.42;
    double grow=E(0,1.75,w-v*7.6),r=v*(t<100?91:117)*(1+.05*sin(.91*t-4*v));
    double x=720+r*cos(a),y=197+r*sin(a);
    double size=(.78+v*2.42)*grow,o=bloom*grow*(t<100?.76:.8);
    dab(c,x,y,size,0x986629,o);dab(c,x-.29*size,y-.26*size,size*.72,0xffdf90,.89*o);
   }
 }
 if(life>.01||dance>.01){
   double a=life+dance;
   for(int i=0;i<21;i++){
    double q=t*.44+i*.20, r=14+i*4.7+5*sin(q*2.5);
    orbit(c,720+8*sin(q),197+4*cos(q),r,r*(.83+.16*sin(t+i*.2)),.92,i%3?0xb88036:pearl,a*(.69-.017*i),q,3.2+.87*sin(q));
   }
 }
 if(ice>.01){
  // Refraction resolves the flying facets into one crystal at 'clear'.
  double f=E(138.56,142.1,t);
  for(int i=0;i<12;i++){
    double a=i*M_PI/6+.09*t+.1*sin(t),z=(1-f)*R(i*13)*65;
    double x=720+z*cos(a+.43),y=197+z*sin(a+.43);
    for(int j=0;j<4;j++){
      double t1=a+j*M_PI/3,r=78+32*(i%2);
      if(!j)seg(c,x,y,x+r*cos(a),y+r*sin(a),1.12,0x765731,.64*ice);
      else for(int p:{-1,1}){
        double xx=x+j*17*cos(a),yy=y+j*17*sin(a);
        seg(c,xx,yy,xx+32*cos(a+p*.76),yy+32*sin(a+p*.76),.9,0x805432,.76*ice);
      }
    }
    spark(c,x+78*cos(a),y+78*sin(a),8,ice);
   }
 }
 for(int i=0;i<113;i++){
   double u=rn(i*4+1),r=11+124*sqrt(u),q=t*(.052+.09*rn(i*4+2))+tau*rn(i*4+3);
   double a=(.42+.36*sin(t*1.47+i))*(.26+.24*k.arc+.55*reveal+.33*life);
   dab(c,720+r*cos(q),197+r*sin(q),.66+rn(i+331),i%2?0x9b631e:shine,a);
 }
 haze(c,720,197,90,90,shine,.48+.27*sin(t*.79));
 cairo_restore(c);
 ring(c,720,197,140.8,1.64,0xffebbd,.54+.39*spiral);
 ring(c,720,197,138.1,.67,0xad7e39,.62);
}
}
namespace tide {
// Driftwood washed over the ledge and lifted into the waiting left hand.
// A set of uneven, split spines with continuous longitudinal fibres makes
// the silhouette and grain follow the same changes of direction.
void driftwood(cairo_t*c,double t){
 double a=B(t,199.08,203.68,212.72,216.5);if(a<.001)return;
 double wash=1-E(199.25,204.43,t),lift=E(202.1,205.84,t),settle=E(212.37,215.62,t);
 double rock=wash*(.11*sin(t*3.2)+.041*cos(5.44*t));
 double x=351+208*wash-13*settle,y=417+4*settle+wash*(13*sin(t*1.87)-6);
 double rotation=(1.-lift)*.635+rock+settle*.717;
 haze(c,x+8,y+2,80,8,0x38261b,.74*a);
 haze(c,x+62,y+2,113,14,0x594028,.46*a);
 cairo_save(c);cairo_translate(c,x,y);cairo_rotate(c,rotation);
 cairo_push_group(c);
 struct Joint{double x,y,r;};
 auto branch=[&](int s,initializer_list<Joint> guide){
   auto*line=guide.begin();int n=int(guide.size())-1;
   constexpr int samples=55;
   Joint curve[samples+1];
   Pt normal[samples+1];
   for(int i=0;i<=samples;i++){
     double u=i*double(n)/samples;int k=min(n-1,int(u));u-=k;
     Joint v=line[max(0,k-1)],w=line[k],z=line[k+1],o=line[min(k+2,n)];
     auto cubic=[&](double a,double b,double c,double d){return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)-a+d)));};
     double r=max(.25,cubic(v.r,w.r,z.r,o.r));
     curve[i]={cubic(v.x,w.x,z.x,o.x),cubic(v.y,w.y,z.y,o.y),r};
   }
   for(int i=0;i<=samples;i++){
     auto v=curve[max(0,i-1)],w=curve[min(samples,i+1)];
     double m=max(.00001,hypot(w.x-v.x,w.y-v.y));normal[i]={(w.y-v.y)/m,(v.x-w.x)/m};
   }
   auto at=[&](int i,double z,int f=0){
     auto v=curve[i];Pt q=normal[i];
     double d=z*v.r+min(1.,v.r*.27)*(.75*sn(i*.46+s)+sn(i*.28+3*z)*.63+.42*R(14*s+i*3+f));
     return Pt{v.x+q.x*d,v.y+q.y*d};
   };
   for(int i=0;i<=samples;i++){auto p=at(i,1);cairo_line_to(c,p.x,p.y);}
   for(int i=samples;i>=0;--i){auto p=at(i,-1);cairo_line_to(c,p.x,p.y);}
   cairo_close_path(c);ink(c,0x826046);cairo_fill_preserve(c);cairo_set_line_width(c,.83);ink(c,0x392718);cairo_stroke(c);
   // Bleached upper fibres, iron-dark radial checks and pitted endgrain.
   for(int j=0;j<53;j++){
     int f=s*211+j*13;double z=R(f),l=rn(f+1);
     int i0=j<18?0:rn(f+2)*46,i1=j<18?samples:min(samples,i0+3+int(rn(f+3)*24));
     for(int i=i0;i<=i1;i++){
       auto p=at(i,z*(1+.064*sn(i*.66+f))+.127*sn(i*.26+f),j);
       if(i==i0)cairo_move_to(c,p.x,p.y);else cairo_line_to(c,p.x,p.y);
     }
     int col=(j%5==0?0x321e14:(z>.15?(j%3?0xe1c297:0xffecc2):(j%3?0x563a26:0xac825e)));
     ink(c,col,.36+.51*l);cairo_set_line_width(c, (.29+rn(f+4)*(j<18?1.86:.69))*min(1.,curve[i0].r*.32));cairo_stroke(c);
   }
   for(int i=0;i<38;i++){
     int f=75*i+s*53,k=1+int(52*rn(f));auto p=at(k,R(f+2)*.91);
     double h=rn(f+1)+.52;seg(c,p.x,p.y,p.x+h,p.y-.15-rn(f+5),.34+rn(f+3)*.6,i%3?0x362116:0xfbedc7,.6);
   }
 };
 branch(1,{{14,-5,7},{-3,-8,6},{-15,-14,4},{-31,-14,2},{-45,-23,.45}});
 branch(2,{{19,-3,4},{-3,3,3},{-8,-3,2},{-23,1,.8}});
 branch(3,{{29,-15,5},{12,-19,4.5},{1,-33,3},{-16,-37,1.2},{-28,-48,.4}});
 branch(4,{{32,-12,4},{29,-28,3},{11,-42,2},{11,-52,.5}});
 branch(5,{{69,-53,6},{58,-61,5.6},{47,-57,4.1},{35,-62,3.8},{27,-60,.6}});
 branch(6,{{99,-97,6},{85,-102,4.5},{74,-117,2.4},{66,-118,.85}});
 branch(7,{{85,-104,3.1},{82,-113,2.4},{82,-126,1.6},{76,-136,.3}});
 branch(8,{{-9,-4,5},{15,-6,12.5},{31,-17,10},{51,-29,11},{57,-40,13},{74,-60,9},{78,-74,8},{101,-98,10},{112,-115,6},{127,-130,6.3},{135,-141,4},{145,-148,.93}});
 branch(9,{{45,-24,7},{54,-29,6},{65,-49,4.3},{81,-54,3},{94,-64,2},{104,-67,.2}});
 branch(10,{{77,-61,6},{87,-75,4},{88,-81,3.5},{99,-89,3},{102,-101,.4}});
 branch(11,{{100,-96,4.2},{109,-98,4},{120,-108,2},{131,-107,.3}});
 branch(12,{{125,-129,3},{129,-141,2.2},{128,-149,1.2},{132,-155,.27}});
 branch(13,{{20,-8,6.2},{28,0,3.1},{43,1,2.2},{51,-3,1.1},{65,2,.23}});
 for(auto knot:{Pt{101,-97},Pt{59,-39},Pt{13,-8}}){
  cairo_save(c);cairo_translate(c,knot.x,knot.y);cairo_rotate(c,-1.16);
  for(int j=0;j<6;j++)oval(c,.42*sn(j),.35*sn(j*1.85),8-j*1.1,4.85-j*.79,j==5?0x2c1b0e:j%2?0xcab08d:0x523326,.82);
  cairo_restore(c);
 }
 cairo_pop_group_to_source(c);cairo_paint_with_alpha(c,a);cairo_restore(c);
 // Contact shadow where the hand lies across the splintered end.
 haze(c,482,289,15,6,0x382215,.63*B(t,204.7,205.96,212,212.93));
}
void dancing(cairo_t*c,double t){
 double a=B(t,209.15,211.04,212.51,215.39);if(a<.001)return;
 Pt f=man::tip(t);double x=f.x-10,y=f.y-.1;
 double flutter=.79+.1*sn(7.9*t)+.06*sn(15.28*t)+.045*sn(22*t);
 double light=a*flutter;
 haze(c,x-12,y-13,128,133,0xffab35,.72*light);haze(c,x-2,y-4,37,15,0xffc44e,light);
 // Buoyant ribbons share a moving core and lean into the same wind.
 double gust=13*sn(t*2.09)+5*sn(4.69*t+2);
 cairo_save(c);cairo_translate(c,x,y);
 for(int i=0;i<13;i++){
   double v=rn(41*i+6),z=i/12.,off=R(i*79+25)*10;
   double h=a*(68.-40*z)*(flutter+.16*sn(10*t+5*i)+.117*sn(14*t+i*.79));
   double w=(9.3-5.5*z)*(.63+.43*v)*sqrt(a);
   auto profile=[&](double u,double side){
     double curl=sn(11.1*u-8.66*t+v*2.2)+.57*sn(19.4*u-14.6*t+v);
     double drift=gust*pow(u,1.6)+curl*u*(6.+.21*off);
     double width=w*(.31+.85*sin(M_PI*pow(u,.69)))*(1-.87*u*u)*(.83+.19*sn(23*u-11*t+i));
     return Pt{off*(1.-z*.62)*(1-.66*u)+drift+width*side,-h*u-1+.38*curl};
   };
   for(int j=0;j<=24;j++){auto p=profile(j/24.,-1);cairo_line_to(c,p.x,p.y);}
   for(int j=24;j>=0;j--){auto p=profile(j/24.,1);cairo_line_to(c,p.x,p.y);}
   auto*grad=cairo_pattern_create_linear(0,-h,0,1);
   cairo_pattern_add_color_stop_rgba(grad,0,.93,.24,.015,.08*light);
   cairo_pattern_add_color_stop_rgba(grad,.25,1,.38+.51*z,.04+.64*z,a*(.34+.39*z));
   cairo_pattern_add_color_stop_rgba(grad,.64,1,.62+.37*z,.12+.74*z,a*(.72+.2*z));
   cairo_pattern_add_color_stop_rgba(grad,1,1,.91,.67,a*.84);
   cairo_set_source(c,grad);cairo_fill(c);cairo_pattern_destroy(grad);
 }
 haze(c,0,-5,13,21,shine,.92*light);
 for(int i=0;i<77;i++){
  double r=rn(67*i+5),u=rem(t*(.59+.56*r)+rn(i*8));
  double drift=gust*u*u+sn(t*4.64+i-4*u)*u*9+R(i*7)*u*26;
  double cy=-10.-u*(54+58*r);
  seg(c,drift,cy,drift-.28*sn(i+t),cy+1+r*2,.45+.76*r,i%4?0xffdb73:0xff9518,a*sin(u*M_PI));
 }
 cairo_restore(c);
}
// Three tides share an oblique water plane. Shoaling shortens the waves
// over the ledge, with progressively wider swash towards the last chorus.
struct Swash{
 int event;
 double e,a,contact,release,x,y,swell,front;
 Swash(double t,Pt f){
   event=t<143?0:t<213?1:2;
   e=t-(event==0?92.8:event==1?184.44:255.88);
   a=B(e,-2.45,-.59,1.2,4.3);
   contact=B(e,-1.15,-.33,.42,1.33);
   release=E(.34,2.56,e);
   x=ler(event==0?502:event==1?589:679,f.x,contact);
   y=ler(385.-event*2.,f.y-2.,contact);
   swell=B(e,-2.65,-.22,.45,3.85);
   front=x+275-(522+9*event)*swell;
 }
 double edge(double u)const{
   double d=u-x;
   double curve=gs((d-28)/(79+6*event));
   double disturbance=sin(.137*d+e*6)+.87*sn(.25*d-e*4.12);
   double shelf=411+3*gs((d+160)/30)+4*sn(.037*d+e*4.2)+3*sn(.071*d-3.3*e);
   double wash=ler(shelf,y-4.,curve)-16*E(54,126,d)+1.7*disturbance;
   wash+=10*E(-100,-164,d)+2.15*sn(.093*u-e*5.8)+1.2*sn(.059*u+e*1.89);
   double local=B(e+clamp(.0027*d,-.46,.44),-2.7,-.57,.4,3.86);
   return 546.-(546.-wash)*local+53*E(front+46,front-71,u);
 }
};
void handWater(cairo_t*c,double t,Pt f){
 Swash w(t,f);if(w.a<.002)return;
 double e=w.e;
 const auto& g=ocean::grain();
 // Lace of entrained foam rides the irregular leading edge. Wind-blown
 // bubbles spread outward before the backwash sweeps them down the shelf.
 for(int i=0;i<1340;i++){
    double u=rn(i*53+4),q=rn(i*53+6);
    double x=w.x-215+u*461+12*sn(e*2.15+u*16);
    if(x<0||x>899)continue;
    double yy=w.edge(x);
    double intensity=w.a*E(0,.16,u)*E(1,.69,u)*E(w.front-50,w.front+41,x);
    double grain=g.value(.056*x+e,.21*yy+1.8*e);
    double depth=q*q*(12+10*grain+17*w.release);
    double y=yy+depth+1.65*sn(x*.21+e*3.2)+R(i*94)*1.42;
    double r=.44+1.71*rn(i*3+61);
    double a=intensity*(.46+.39*sn(x*.18+t*2.27+i))*(1.-.29*q);
    double width=r*(2.45+grain);
    seg(c,x,y+1,x+width,y+1+.27*grain,.61*r,0x594429,.68*a);
    seg(c,x,y,x+width,y+.27*grain,r,shine,a);
 }
 // Ring waves are launched at touch and escape the moving hand.
 for(int i=0;i<5;i++){
   double dt=e+.56-i*.237;if(dt<=0)continue;
   double r=4.+dt*(39+6*w.event);
   double a=w.a*E(0,.21,dt)*E(2.34,.81,dt);
   double x=w.x-3*dt,y=w.edge(w.x)+3+dt*6;
   for(int j=0;j<4;j++){
     double q=j*1.54+rn(i*7+j)*.95+dt*.55;
     orbit(c,x,y+1.46,r,r*.177,.95,0x7b6045,a*.53,q,.78);
     orbit(c,x,y,r,r*.177,.96,shine,a*.92,q,.78);
   }
 }
 // The hand pushes a little lip of water out in front of the fingers.
 double crush=w.contact;
 if(crush>.001){
   double cx=f.x,cy=f.y;
   double dx=10+4*w.event;
   for(int j=0;j<26;j++){
     double v=j/25.;
     double r=sn(t*6.66+v*1.26)+R(24*j)*.87;
     double h=(8+8*r+7*v+2*w.event)*crush;
     cairo_move_to(c,cx-11+v*10,cy+1+v*4);
     cairo_curve_to(c,cx-3,cy-7,cx+12+5*r,cy-h,cx+dx*(1.2+v*.6),cy-h*.9);
     cairo_curve_to(c,cx+dx*2,cy-h*(.69+v)+3*sn(t*7.5+v*17),cx+31+27*v,cy+3+5*sn(t*3+j),cx+40+v*36+11*r,cy+7+12*v+3*sn(t*3.5+j));
     ink(c,j%5?pearl:0x826444,crush*(j%5?.41:.18));
     cairo_set_line_width(c,.55+.68*rn(j*23));cairo_stroke(c);
   }
 }
 // Each droplet has its own emission time and ballistic arc. Emission
 // stops at release so the spray actually descends away from the wrist.
 for(int i=0;i<176;i++){
    double t0=-.54+rn(i*39+6)*1.37,age=e-t0;
    if(age<=0||age>.88)continue;
    double vx=R(i*13+2)*88+39;
    double vy=(41+rn(i*13+3)*138)*(1.+w.event*.097);
    double x=w.x+R(i*39+8)*10+vx*age,y=377-2*w.event+230*age*age-vy*age;
    double intensity=w.a*E(0,.043,age)*E(.85,.61,age)*E(424,389,y);
    double length=1./85.,d=.45+rn(i*29)*1.33;
    seg(c,x,y+.45,x-vx*length,y+.45-(460*age-vy)*length,d+.36,0x745536,intensity*.65);
    seg(c,x-.22,y,x-vx*length-.22,y-(460*age-vy)*length,d,shine,intensity);
 }
 // Released drops inherit a fraction of the hand velocity at separation.
 for(int i=0;i<21;i++){
    double dt=e-.36-i*.063;if(dt<0||dt>.68)continue;
    Pt release=man::tip(t-dt),earlier=man::tip(t-dt-.025);
    double y=release.y+2+315*dt*dt+(release.y-earlier.y)*25.*dt;
    double x=release.x+R(i*17+2)*(6+13*dt)+(release.x-earlier.x)*24.*dt;
    double a=w.a*E(.68,.32,dt)*E(434,398,y);
    seg(c,x,y,x-.36,y-1.-5*dt,1.2,0x7b5c3a,a*.43);
    seg(c,x-.42,y-.52,x-.39,y-1.4-5*dt,.82,shine,a);
 }
}
void pre(cairo_t*c,const Grade&k){
 double t=k.t;
 driftwood(c,t);

 double wt=B(t,41.2,43.1,48.5,52.3)+B(t,133,134.95,137.21,138.9)+B(t,191.7,195.66,198.3,204.1);
 if(wt>.001){
   for(int i=1;i<=35;i++){
     double d=rn(31*i),x=340+615*rn(i*31+1);
     double y=393-wt*(70+19*sin(.013*x+1.6*t))+15*R(i*31+2);
     orbit(c,x,y,12+d*46,1+d*5,.72+rn(i*5+3),pearl,wt*.87,.2*i+.64*t,M_PI+.62);
   }
 }
 double glow=B(t,49.9,51.22,55.17,61.22);
 if(glow>.001){
   for(int j=0;j<140;j++){
     double u=rn(j*9),x=344+273*u,y=427-9*u+R(j*9+1)*(5+u*7);
     double a=glow*E(0,1.1,t-50.56-u*2.84);
     if(j%4==0)haze(c,x,y,43,14,gold,a*.63);
     dab(c,x,y,.85+1.65*rn(j*9+2),shine,a*(.62+.38*sin(j+t*3.2)));
     if(j%7==0)spark(c,x,y,5.5,a*.94);
   }
 }
 double root=B(t,33.28,35.55,39.96,45.2),moss=B(t,120.36,123.86,127.6,132.02);
 if(root>.001||moss>.001){
   double age=t<80?t-32:t-119.7;
   double amp=max(root,moss);
   double base=t<80?430:516;
   for(int j=0;j<(t<80?3:21);j++){
     double stem=E(.6,4.3,age-rn(j)*1.93);
     double x=base+R(j+55)*(t<80?18:64),y=420+R(j*3+78)*6;
     double h=(t<80?91:49)*stem*(1-.46*rn(j*6+45)),dx=R(j*6+76)*26+5*sin(t*1.74+j);
     if(j==0){
       // The tendril unfurls to meet the actor's fingertips.
       x=base;y=419;dx=sin(t*.89)*1.71;
       h=t<80?71*E(33.7,36.05,t)+32*E(37.54,39.66,t):42*E(121.27,124.25,t);
       spark(c,x+dx,y-h,t<80?5.:3.5,amp*(.76+.22*sin(t*3.63)));
     }
     cairo_move_to(c,x,y);cairo_curve_to(c,x-8,y-h*.31,x+dx*1.4,y-h*.62,x+dx,y-h);
     ink(c,0x674326,amp);cairo_set_line_width(c,1.62);cairo_stroke(c);
     for(int l=0;l<7;l++){
       double p=(l+1)/8.,o=(l%2?1:-1),g=amp*E(.2,.79,stem);
       double u=x+dx*p,v=y-h*p;
       cairo_move_to(c,u,v);cairo_curve_to(c,u+9*o,v-1,u+12*o,v-7,u+16*o,v-8);
       cairo_curve_to(c,u+8*o,v-12,u+4*o,v-8,u,v);ink(c,l%2?0xb59853:0x776234,g);cairo_fill_preserve(c);
       ink(c,0x634423,g);cairo_set_line_width(c,.64);cairo_stroke(c);
       seg(c,u,v,u+14*o,v-7,.84,pearl,g*.76);
     }
     if(t>80)spark(c,x+dx,y-h,3.6,amp*(.6+.38*sin(2.7*t+j)));
   }
 }
 if(t>266.93){
  double el=t-267.;
  double a=E(266.95,267.15,t);
  for(int i=0;i<4;i++){
    double u=el-i*1.38;if(u<=0)continue; double r=(1-exp(-u*.245))*(i%2?311:565);
    ring(c,695,198,r,1.3,shine,a*exp(-.46*u));
    for(int j=0;j<115;j++){
     double d=j*2.4+u*.11,g=R(j+343)*7,x=695+(r+g)*cos(d),y=198+(r+g)*sin(d);
     dab(c,x,y,.6+rn(j*16+2)*1.13,j%2?gold:shine,a*exp(-.42*u));
    }
  }
  haze(c,695,198,107,91,gold,a*(.59+.21*sn(2.4*t)));
  haze(c,695,198,58,62,shine,a);
 }
}
// Draw the skinned mesh once. The tidal film samples that same exposure
// through a shallow, moving plane of water crossing the foreland.
void figure(cairo_t*c,const Grade& k){
 const double t=k.t;
 Swash shore(t,man::tip(t));
 const double mirror=shore.a+B(t,41.65,45.8,48.07,51.11)+.61*B(t,132.15,135.92,137.79,141.4)+.93*B(t,192.36,196.5,198.73,204.24);
 if(mirror<.001)return;
 static auto* model=cairo_image_surface_create(CAIRO_FORMAT_ARGB32,W,H);
 static auto* wet=cairo_image_surface_create(CAIRO_FORMAT_ARGB32,W,200);
 auto*actor=cairo_create(model);cairo_set_operator(actor,CAIRO_OPERATOR_CLEAR);cairo_paint(actor);cairo_set_operator(actor,CAIRO_OPERATOR_OVER);
 man::draw(actor,t);
 cairo_destroy(actor);cairo_surface_flush(model);cairo_surface_flush(wet);
 auto*dst=(uint32_t*)cairo_image_surface_get_data(wet);
 std::fill_n(dst,200*W,0u);
 double severity=E(186,191,t),rise=mirror*(107+39*severity),cx=man::foot(t).x;
 for(int x=0;x<840;x++){
   double edge=528.-rise+7*sn(.053*x+t*2.32)+3.5*sn(.094*x-t*2.1)+1.52*sn(x*.35+t*1.64);
   edge+=52*E(198,60,x)+16*gs((x-683)/35.f);
   if(shore.a>0)edge=shore.edge(x);
   for(int y=max(348,int(edge)-4);y<H;y++){
     double u=y-edge;
     const auto& g=ocean::grain();
     double base=g.value(.019f*x-.65f*t,y*.11f+.88f*t);
     double wave=g.value(.062f*x+.28f*t,y*.42f+.61*base+t*1.28f);
     double ripple=g.value(.13f*x+t*.87f,.82f*y+wave-1.57f*t);
     double rough=base+.65*wave+.44*ripple;
     double l=182+23*rough+13*sn(.017*x+.443*y+t*3.3+2.2*base)+16*gs((wave-.36)*6)+7*ripple;
     double a=mirror*E(-3,3,u)*(.77+.19*rough);
     double leading=gs((u-.79-.5*rough)/2.3);
     double lit=.56*gs((x-cx-(y-418)*.5)/77);
     l=ler(l,235+13*rough,lit); l=ler(l,239,leading);
     a=fcl(a+leading*mirror*.81)*E(840,687,x);
     if(shore.a>0){
       double w=E(shore.front-50,shore.front+41,x)*E(shore.x+231,shore.x+113,x);
       double lobe=gs((u-5.*rough)/17.);
       double lace=gs((ripple-.06*(u+2*rough))*2.);
       double foam=fcl(lobe*(.86*E(-.25,.65,rough)+.52*lace));
       l+=10*rough-26*lobe-18*gs((u-22)/13.);
       a=fcl(a+.21*lobe*E(-3,5,u));
       l=ler(l,243+9*rough,foam);
       a*=w*(.82+.18*lobe);
     }
     dst[(y-348)*W+x]=(int(255*a)*0x1000000u)+(rgb((l+13)*a,l*a,(l-26)*a)&0xffffff);
   }
 }
 cairo_surface_mark_dirty(wet);
 cairo_save(c);cairo_set_source_surface(c,wet,0,348);cairo_paint(c);cairo_restore(c);
 for(int y=419;y<H;++y){
   double depth=(y-418)*.0092;
   double dx=23*depth+(2.+1.36*severity)*(sin(t*3.1+y*.38)+.6*sn(t*4.2+y*.83)+.37*sn(y*2.48-t*5.92));
   double sy=418-2.55*(y-418)+1.72*sn(y*.5+t*2.78);
   if(shore.a>0){
     sy=418-1.73*(y-418)+2*sn(.25*y+t*2.4);
     dx*=.42;
   }
   cairo_save(c);cairo_rectangle(c,0,y,886,1);cairo_clip(c);
   cairo_set_source_surface(c,model,dx,y-sy);
   double wetAlpha=1.;
   if(shore.a>0){
     double px=cx-22.+dx;
     wetAlpha=E(shore.front-40,shore.front+70,px)*E(shore.edge(px)-6,shore.edge(px)+13,y)*.67*E(510,441,y);
   }
   cairo_paint_with_alpha(c,wetAlpha*mirror*(.74+.17*sn(.47*y+t*3.1))*E(535,513,y));
   cairo_restore(c);
 }
 if(severity>.4&&shore.a==0)for(int i=0;i<45;i++){
    double x=cx+R(i+683)*102,w=5+rn(535+i)*20,yy=408+rn(441+i)*22+4*sn(t*3+i);
    seg(c,x,yy,x+w,yy+1,.61+rn(i*19+44)*1.15,shine,mirror*(.41+.24*sn(t*2.7+x)));
 }
}
// Ash drifts through the foreground on a different depth plane. A few
// embers remain alight until the new growth begins at the returning voice.
void fallout(cairo_t*c,const Grade&k){
 double t=k.t;
 if(t<142.83||t>153.)return;
 double ash=k.ash,blast=k.impact;
 cairo_save(c);ink(c,0xffde9e,.45*blast);cairo_paint(c);
 ink(c,0x352e2c,.28*ash);cairo_paint(c);
 for(int i=0;i<453;i++){
   double v=rn(13*i+2),x=rem(rn(15*i)+(.021+.032*v)*t)*1540-35+18*sn(t*1.87+i);
   double y=rem(rn(15*i+1)+(.095+.19*v)*t)*588-17;
   double a=(.32+.54*v)*ash*E(519,361,y);
   double ember=E(149.75,144.35,t)*(.7+.27*sin(t*4.5+i));
   if(i%7==0){
      haze(c,x,y,9,7,0xff982e,ember*a);
      dab(c,x,y,.43+1.04*v,0xffcf7d,ember*a);
   }else seg(c,x,y,x+1.83*sn(i*34+5.7*t),y+1.36*v,.55+1.16*v,i%5?0x352f29:pearl,a);
 }
 cairo_restore(c);
}
void post(cairo_t*c,const Grade&k){
 fallout(c,k);
 double t=k.t;Pt f=man::tip(t),h=man::heart(t);
 dancing(c,t);
 handWater(c,t,f);
 double a=B(t,47.79,49.08,51.3,53.68);
 if(a>.001){
   double q=E(49.4,51.58,t);
   double x=h.x+(390-h.x)*q+sin(q*M_PI)*68,y=h.y+(419-h.y)*(q*q);
   double strength=a*E(53.54,51,t);
   haze(c,x,y,66,66,gold,strength);spark(c,x,y,13,strength);
   for(int i=0;i<72;i++){
     double p=E(49.48,51.33,t-.93*rn(i)),d=sin(M_PI*p)*R(i+6)*18;
     double tx=h.x+(390-h.x)*p+sin(p*M_PI)*68+d,ty=h.y+(419-h.y)*(p*p)+d*sin(18*p+t*5);
     dab(c,tx,ty,.61+1.33*rn(i+4),shine,strength);
   }
 }
 double warmth=B(t,126.42,128.4,131.97,134.5)+B(t,212.31,215.93,217.47,221.8)+.67*B(t,167,170,172.32,175);
 if(warmth>.001){
   haze(c,f.x-3,f.y-3,49,51,gold,.93*warmth);spark(c,f.x-2,f.y-2,7,warmth*.85);
   for(int i=0;i<35;i++){
    double z=rem(i*.059+t*.456);
    dab(c,f.x+z*R(15*i)*37,f.y-45*z,.6+rn(i*9+36)*1.16,shine,warmth*sin(z*M_PI));
   }
 }
 if(t>=266.92){
  double d=t-267.,a=E(266.92,267.1,t);
  double strength=.66+.34*exp(-max(0.,d)*1.5);
  haze(c,695,198,21,21,pearl,a*(.14+.07*sin(d*1.8)));
  spark(c,695,198,5*strength,a*.36,shine);
 }
}
}
namespace tide {
void sails(cairo_t*c,const Grade&k) {
 double t=k.t;if(t<=224||t>=267)return;
 for(int i=0;i<5;i++){
  double start=224+i*4.88,a=B(t,start,start+4,start+15,start+22);
  if(a<.002)continue;
  double v=(t-start)/22,x=1384-432*v+(i%2)*48,y=310+12*i+1.29*sin(t*2.79+i);
  cairo_save(c);cairo_translate(c,x,y);cairo_rotate(c,.036*sin(t*1.73+i));
  double s=.44+.135*i;cairo_scale(c,s,s);
  cairo_move_to(c,-51,-11);cairo_curve_to(c,-32,-6,24,-8,44,-13);cairo_line_to(c,30,1);cairo_line_to(c,-33,3);cairo_close_path(c);
  ink(c,0x5f4830,.91*a);cairo_fill(c);
  seg(c,-32,-4,35,-6,1.6,pearl,a*.9);
  seg(c,-45,2,56,2.5,1.29,pearl,a);
  if(i==0){
   for(int j=-1;j<2;j++){dab(c,j*15,-21,4,umber,a);seg(c,j*15,-19,j*15+4,-10,6,umber,a);
    seg(c,j*15-5,-16,j*15+13*sin(t*2.25),6,2,umber,a);}
  }else{
   for(int j=0;j<(i>=2?2:1);j++){
    double x=12-33*j,h=69-j*14;
    seg(c,x,-h-6,x,-8,1.87,umber,a);seg(c,x,-h,-46,-10,.67,umber,a);
    cairo_move_to(c,x-1,-h);cairo_curve_to(c,x-4,-41,x-22+4*sin(t*2.3),-23,x-33,-15);
    cairo_line_to(c,x+2,-16);cairo_close_path(c);
    ink(c,pearl,a);cairo_fill_preserve(c);ink(c,umber,a*.82);cairo_set_line_width(c,.94);cairo_stroke(c);
    seg(c,x,-h-2,x+12,-h+2,2,0xb56937,a);
    for(int m=0;m<5;m++)seg(c,x-2,-19-4*m,x-25+4*m,-18-4*m,1,0xa88357,a*.76);
   }
  }
  for(int j=0;j<15;j++)seg(c,-13+R(8*j)*20,5+j*1.8,23+R(8*j+1)*19,5+j*1.8,.83,j%2?pearl:umber,(1-j/15.)*a*.67);
  cairo_restore(c);
 }
}
}
