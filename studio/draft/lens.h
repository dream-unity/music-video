#pragma once
#include "common.hpp"
// Camera marks are centre points in original print coordinates. Soft
// interpolation keeps the horizon continuous through each change of scale.
namespace lens {
// The original coast is sampled in plate coordinates. The camera projects
// the other layers straight into the delivery frame, including the 3D rig.
constexpr int width=1920, height=714;
struct Mark{double t,z,x,y;};
Mark position(double t){
 static constexpr Mark m[]={
 {0,1,720,268},{5.4,1.014,721,267},{9.7,1.04,706,265},
 {14.85,1.234,584,267},{19.3,1.52,478,268},{21.96,2.07,452,263},{24,1.85,448,263},
 {29.37,1.06,686,256},{32,1.12,661,267},{36.8,1.49,504,302},
 {42.8,1.042,703,271},{46.84,1.208,604,313},{49.59,1.58,505,275},
 {53.65,1.425,526,293},{58.6,1.019,721,268},{64,1.093,766,258},
 {69,1.062,754,254},{77.15,1.196,839,305},{84.9,1.029,730,272},
 {88.1,1.072,676,282},{93.28,1.645,507,337},{98.37,1.05,708,262},
 {105.9,1.096,772,249},{110,1.104,766,250},{114.6,1.02,711,268},
 {119.2,1.094,776,281},{124.35,1.22,636,305},{129.91,1.057,751,274},{132.17,1.08,766,277},
 {135,1.066,750,270},{138.61,1.007,720,268},{142.98,1.05,747,259},
 {144.6,1.057,747,271},{148.33,1.043,725,275},{153.6,1.227,845,314},
 {158.63,1.027,732,263},{164.4,1.112,777,249},{169.33,1.046,746,273},
 {175.9,1.169,814,300},{180.2,1.039,729,272},{184.41,1.24,666,303},
 {190.09,1.077,700,270},{193.9,1.302,600,294},{197.4,1.054,750,279},
 {201.75,1.027,731,266},{205.65,1.473,577,278},{210.45,1.79,541,269},
 {212.4,1.762,550,267},{217.4,1.374,602,265},{223.67,1.043,734,271},
 {229.1,1.103,772,247},{233.76,1.175,814,246},{239.75,1.21,829,254},
 {245.2,1.011,725,270},{250.77,1.112,700,277},{255.87,1.419,673,296},
 {260.35,1.158,757,285},{263,1.22,730,250},{267.88,2.42,703,195},
 {269.11,2.38,704,195},{273.86,1.375,723,222},{276.68,1.15,736,244}
 };
 int i=1;while(i+1<int(std::size(m))&&m[i].t<t)i++;
 Mark a=m[i-1],b=m[i];
 double v=std::clamp((t-a.t)/(b.t-a.t),0.,1.),q=.5-.5*cos(M_PI*v);
 Mark l={t,a.z+(b.z-a.z)*q,a.x+(b.x-a.x)*q,a.y+(b.y-a.y)*q};
 double marginX=720/l.z,marginY=268/l.z;
 l.x=std::clamp(l.x,marginX,1440-marginX);
 l.y=std::clamp(l.y,marginY,536-marginY);return l;
}
// Smooth the four edges of the crop together so contact with the edge
// of the plate never causes the view to hit a hard stop.
Mark at(double t){
 double x=0,y=0,width=0,n=0;
 for(int i=-9;i<=9;i++){
  double w=.5+.5*cos(i*M_PI/10.);
  Mark r=position(std::clamp(t+i*.158,0.,276.667));
  width+=w/r.z;x+=w*r.x;y+=w*r.y;n+=w;
 }
 return {t,n/width,x/n,y/n};
}
cairo_surface_t* develop(cairo_surface_t*s,double t){
 static auto sheet=cairo_image_surface_create(CAIRO_FORMAT_RGB24,width,height);
 static auto cr=cairo_create(sheet);
 Mark view=at(t);
 cairo_save(cr);cairo_scale(cr,width/1440.,height/536.);cairo_translate(cr,720,268);cairo_scale(cr,view.z,view.z);cairo_translate(cr,-view.x,-view.y);
 cairo_set_source_surface(cr,s,0,0);
 cairo_pattern_set_extend(cairo_get_source(cr),CAIRO_EXTEND_PAD);
 cairo_pattern_set_filter(cairo_get_source(cr),CAIRO_FILTER_BILINEAR);
 cairo_paint(cr);cairo_restore(cr);cairo_surface_flush(sheet);
 return sheet;
}
}
