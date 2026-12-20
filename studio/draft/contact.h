#pragma once
// Render individual grains and rain on the near side of the palm. Every
// ballistic arc is reconstructed from the hand at emission, so a scrub is
// independent of the previous frame and the drops do not follow the wrist.
namespace contact{
using namespace tide;
inline void micro(cairo_t *c,double t){
 if(t<19.9||t>28.0)return;
 if(t<24.4){
   double touch=B(t,19.85,20.16,23.11,24.22);
   auto tip=man::tip(t);
   if(touch>0){
    haze(c,tip.x,tip.y,11,9,shine,touch*.41);
    for(int i=0;i<35;i++){
      double start=20.10+rn(i+10)*2.83,dt=t-start;
      if(dt<0||dt>.51)continue;
      auto src=man::tip(start);
      double x=src.x+(i%2?1:-1)*(2+17*rn(i*11))*dt;
      double y=src.y+dt*(-13.-rn(i+641)*26.+dt*107);
      double q=E(.46,.14,dt)*touch;
      dab(c,x,y,.59+.51*rn(i+285),pearl,.92*q);
      if(i%4==0)spark(c,x,y,2.55,q*.77);
    }
   }
 }
 if(t<23.9)return;
 auto palm=[](double when){
   auto& p=man::frameAt(when);
   return man::project(man::lerp(p.p[56],p.p[63],.83));
 };
 for(int j=0;j<32;++j){
   double strike=24.23+2.45*rn(j+86),d=t-strike;
   if(d<-.35||d>.43)continue;
   Pt src=palm(strike);src.x+=8*R(22*j+17);src.y-=2.9;
   double alpha=B(t,23.88,24.5,26.25,27.13);
   double vel=310+160*rn(j+108);
   if(d<0){
     double x=src.x-.21*d*vel,y=src.y+d*vel;
     seg(c,x+1.62,y-7.61,x,y,.65,shine,alpha*.93);
   }else{
     for(int side:{1,-1}){
       double x=src.x+side*d*(18.+32*rn(j+side+9));
       double y=src.y+d*(-27-19*rn(j*12)+d*150);
       dab(c,x,y,.54+rn(j*12)*.49,shine,alpha*E(.36,.084,d));
     }
     if(d<.09)haze(c,src.x,src.y,3.7,2.4,pearl,.71*alpha*(1-d/.09));
   }
 }
}
}
