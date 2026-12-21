#include "world.hpp"
#include "lens.h"
#include "meeting.hpp"
#include <stdexcept>

int main(){
 constexpr int n = 8300;
 constexpr int contactFrame = 267 * 30;
 static_assert(lens::width >= 1920 && lens::height >= 1080);
 static_assert(lens::width*45 == lens::height*121);
 double maxTravel=0,maxSeparation=0;
 for(int i=0;i<n;i++){
   double t=i/30.;
   auto mark=lens::at(t);
   if(mark.x!=720 || mark.y!=268 || mark.z!=1)
     throw std::runtime_error("The camera moved or the composition was cropped");
   auto left=meeting::tip(t,true),right=meeting::tip(t,false);
   for(bool side:{false,true}){
     auto now=meeting::tip(t,side),prev=meeting::tip((i-1)/30.,side);
     if(!std::isfinite(now.x)||!std::isfinite(now.y))
       throw std::runtime_error("Nonfinite fingertip");
     maxTravel=std::max(maxTravel,hypot(now.x-prev.x,now.y-prev.y));
   }
   if(i<contactFrame){
     if(left.x>=right.x)throw std::runtime_error("Premature finger contact");
   }else{
     maxSeparation=std::max(maxSeparation,hypot(left.x-right.x,left.y-right.y));
     if(maxSeparation>.01 || hypot(left.x-720,left.y-196)>.01)
       throw std::runtime_error("Lost centre contact");
   }
 }
 if(maxTravel>3.)throw std::runtime_error("Hand discontinuity");
 // Each change in the weather is derived from song time. Check the
 // principal events out of sequence to guard against history dependence.
 {
   if(tide::Grade(24).rain<.95 || tide::Grade(43.9).tide<.85 ||
      tide::Grade(105.84).moon<.99 || tide::Grade(143.15).impact<.98 ||
      tide::Grade(146.6).ash<.99 || tide::Grade(179).glacier<.99 ||
      tide::Grade(195.62).rain<.74 || tide::Grade(195.62).tide<.96 ||
      tide::Grade(205).rain>.01 || tide::Grade(271.77).finale<.99)
      throw std::runtime_error("Weather and lyric cues drifted");
 }
 printf("%d locked views, maximum finger travel %.3f px/frame, %d contact frames with %.4f px separation\n",n,maxTravel,n-contactFrame,maxSeparation);
}
