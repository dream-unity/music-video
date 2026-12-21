#include "skin.h"
#include "echo.hpp"
#include "lens.h"
#include <stdexcept>
int main(){
 using namespace man;
 int frames=8300; double maxMotion=0,maxTouch=0; double t0=0;
 double slip=0,driftwood=0;
 auto prev=frameAt(0.);
 for(int i=1;i<frames;++i){
   const double t=i/30.;
   const auto &p=frameAt(t);
   for(int b=0;b<80;b++){
      double travel=(p.p[b]-prev.p[b]).len();
      if(!std::isfinite(travel))throw std::runtime_error("invalid pose");
      if(travel>maxMotion){maxMotion=travel;t0=t;}
   }
   for(int thigh:{72,76}){
    for(int j=thigh;j<=thigh+1;j++){
      auto rest=(p.o[j+1]-p.o[j]).len(),posed=(p.p[j+1]-p.p[j]).len();
      if(std::abs(rest-posed)>.035)throw std::runtime_error("leg length");
    }
   }
   // The contact point should remain stationary in world space while
   // a sole bears weight, as the torso or arms move.
   for(int j:{0,1}){
     const V a=prev.footprint[j],b=p.footprint[j];
     if(std::abs(a.z)<.1&&std::abs(b.z)<.1)slip=std::max(slip,std::hypot(a.x-b.x,a.y-b.y));
   }
   if(t>206.4&&t<211.7){
     Pt grip=project(p.index[0]);
     driftwood=std::max(driftwood,hypot(grip.x-478,grip.y-285));
   }
   const auto camera=lens::at(t);
   if(camera.z!=1. || camera.x!=720. || camera.y!=268.) throw std::runtime_error("camera moved");
   if(camera.x-720/camera.z<-.001 || camera.y-268/camera.z<-.001 ||
       camera.x+720/camera.z>1440.001 || camera.y+268/camera.z>536.001)
         throw std::runtime_error("camera crop exceeds plate");
   if(t>92.75&&t<92.83&&std::abs(tip(t).y-383)>4.)throw std::runtime_error("surf one");
   if(t>184.38&&t<184.52&&std::abs(tip(t).y-385)>4.)throw std::runtime_error("surf two");
   if(t>255.83&&t<255.93&&std::abs(tip(t).y-379)>4.)throw std::runtime_error("surf three");
   Pt f=tip(t);
   auto dist=[&](double x,double y){return hypot(f.x-x,f.y-y);};
   if(t>=20.1&&t<=23.3&&dist(428,291)>3.5)throw std::runtime_error("rail");
   if(t>=36&&t<=37.5&&dist(430,348)>1.1)throw std::runtime_error("sprout");
   if(t>=124.3&&t<=125.7&&dist(516,377)>1.1)throw std::runtime_error("moss");
   if(t>=267){
     auto reply=echoportal::pose(t,f).f;
     maxTouch=std::max(maxTouch,dist(reply.x,reply.y));
     if(dist(695,198)>.9 || maxTouch>2.1)throw std::runtime_error("finger contact");
   }
   prev=p;
 }
 printf("%d poses checked, fastest joint %.2f px/frame at %.3f s, fingertip registration %.2f px\n",frames,maxMotion,t0,maxTouch);
 printf("Sole slip %.4f pixels/frame, driftwood grip error %.3f pixels\n",slip,driftwood);
 if(slip>.15||driftwood>2.)throw std::runtime_error("contact lost");
 if(maxMotion>9.)throw std::runtime_error("kinematic discontinuity");
}
