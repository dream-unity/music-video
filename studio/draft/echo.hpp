#pragma once
#include "common.hpp"
namespace echoportal {
constexpr double pi=3.14159265358979323846;
inline double blend(double a,double b,double u){return a+(b-a)*u;}
inline double h(double a,double b,double x){double p=std::clamp((x-a)/(b-a),0.,1.);return p*p*(3.-2.*p);}
inline Pt add(Pt p,Pt q){return {p.x+q.x,p.y+q.y};}
inline Pt less(Pt p,Pt q){return {p.x-q.x,p.y-q.y};}
inline Pt mult(Pt p,double f){return {p.x*f,p.y*f};}
inline Pt at(Pt p,Pt q,double u){return {blend(p.x,q.x,u),blend(p.y,q.y,u)};}
inline Pt rot(Pt p,double angle){return {p.x*cos(angle)-p.y*sin(angle),p.x*sin(angle)+p.y*cos(angle)};}
inline double len(Pt p){return hypot(p.x,p.y);}
inline double bearing(Pt p){return atan2(p.y,p.x);}
inline Pt arc(double n,double a){return {-n*cos(a),n*sin(a)};}
inline unsigned fold(unsigned z){z ^= z>>16;z*=0x45d9f3b;z ^= z>>16;z*=0x45d9f3b;return z^(z>>16);}
inline double rand01(unsigned z){return fold(z)/4294967296.;}

struct Act {double t, x,y, size,lean,look, shoulder,elbow,hand;};
// Anchors track the sung entrance, tides and response of the man on shore.
// Angles describe three independently jointed segments, in degrees.
inline Act guide(double t) {
 constexpr Act a[]={
 {218.89,736,224,.224,-19,-18,78,-14,-21},
 {222.45,751,210,.238,-16,-12,58,-52,-46},
 {226.32,763,191,.246,-10,  5,66,-25,-29},
 {228.94,768,185,.255,-7, 13,46,-54,-60},
 {232.88,771,182,.260,-4,  9,30,-52,-36},
 {236.18,770,186,.264,-8, -4,66,-36,-33},
 {240.05,778,181,.270,-6,  7,58,-55,-42},
 {243.43,780,185,.275,-9,-10,76,  1,  6},
 {247.38,785,173,.282,-2,  1,70,-40,-49},
 {250.94,787,170,.286, 0,  7,56,-54,-28},
 {254.73,784,180,.289,-7,-13,61, 12, 10},
 {255.90,779,189,.290,-13,-21,70, 23, 16},
 {257.05,778,186,.293,-10,-14,53, 14, 13},
 {259.70,790,171,.296, 1,  4,47,-13,-20},
 {261.56,797,170,.299, 1,  8,47,-35,-21},
 {263.70,799,174,.300,-1, -3,55,-38,-23},
 {265.15,797,177,.302,-3, -7,55,-18, -6},
 {267.00,795,178,.302,-4,-11,52, -9, -3},
 {268.96,795,179,.302,-4, -8,52, -9, -3},
 {271.63,797,175,.302,-3, -3,52, -9, -3},
 {274.23,798,174,.302,-2, -1,52, -9, -3},
 {276.70,798,176,.302,-2, -6,52, -9, -3}};
 unsigned i=1;while(i+1<std::size(a)&&t>a[i].t)i++;
 const auto l=a[i-1],r=a[i];double w=h(l.t,r.t,t);
 return {t,blend(l.x,r.x,w),blend(l.y,r.y,w),blend(l.size,r.size,w),blend(l.lean,r.lean,w),blend(l.look,r.look,w),blend(l.shoulder,r.shoulder,w),blend(l.elbow,r.elbow,w),blend(l.hand,r.hand,w)};
}
constexpr Pt upper={406,217},bend={240,207},wrist={134,198},tip={20.5,188.5};
struct Rig{Pt s,e,w,f;double scale,torso,gaze;};
inline Rig pose(double t,Pt outside) {
 const double D=pi/180.;Act a=guide(t);
 double air=sin(1.41*t+.12*sin(3.2*t));
 double s=a.size;
 Pt S={a.x+.68*cos(t*.89),a.y+.9*air};
 double A=s*len(less(bend,upper)),B=s*len(less(wrist,bend)),C=s*len(less(tip,wrist));
 double g=h(263.25,267,t);
 Pt E=add(S,arc(A,D*(a.shoulder+1.4*air)));
 Pt W=add(E,arc(B,D*(a.elbow-1.7*air)));
 Pt WF=arc(C,D*(a.hand+1.9*cos(1.67*t)));
 Pt F=add(W,WF);
 if(g>0){
  // Ease into an analytic two-bone reach so touching fingers do not skate.
  Pt aim=at({702,197},Pt{outside.x-1.8,outside.y+.32},h(265.12,267,t));
  F=at(F,aim,g);
  W=less(F,WF);
  Pt sw=less(W,S);double d=len(sw);
  if(d>A+B-.6){ S=add(S,mult(sw,1.-(A+B-.6)/d));sw=less(W,S);d=len(sw);}
  double proj=(A*A+d*d-B*B)/(2*d);
  double depth=sqrt(std::max(.0,A*A-proj*proj));
  E=add(S,add(mult(sw,proj/d),mult(Pt{sw.y,-sw.x},depth/d)));
 }
 return {S,E,W,F,s,D*(a.lean+.9*cos(.98*t)),D*(a.look+1.15*air)};
}
inline cairo_surface_t *atlas(){
 static cairo_surface_t *s=loadPNG("echo/lineage.png");return s;
}
inline void art(cairo_t*cr,int id) {
 cairo_set_source_surface(cr,atlas(),-627*(id%2),-627*(id/2));
 cairo_pattern_set_filter(cairo_get_source(cr),CAIRO_FILTER_GOOD);
 cairo_paint(cr);
}
inline void segment(cairo_t*cr,int id,Pt s,Pt e,Pt a,Pt b,double x0,double x1,double y0,double y1,double overlap) {
 cairo_save(cr);cairo_translate(cr,s.x,s.y);
 cairo_rotate(cr,bearing(less(e,s))-bearing(less(b,a)));
 double z=len(less(e,s))/len(less(b,a));
 cairo_scale(cr,z,z);cairo_translate(cr,-a.x,-a.y);
 cairo_rectangle(cr,x0,y0,x1-x0,y1-y0);
 if(overlap>0){cairo_new_sub_path(cr);cairo_arc(cr,a.x,a.y,overlap,0,pi*2);}
 cairo_clip(cr);art(cr,id);cairo_restore(cr);
}
inline void subject(cairo_t*cr,int id,const Rig&r,double t) {
 const int front[]={382,381,343,386};
 // The near shoulder occludes the far arm as the elbow straightens.
 segment(cr,id,r.s,r.e,upper,bend,225,401,173,272,0);
 segment(cr,id,r.e,r.w,bend,wrist,124,244,169,250,28);
 // The resting index curls around two joints and only fully opens in reply.
 double curl=(1-h(257.4,265.55,t))*(.53+.23*sin(.66*t)+.07*sin(1.15*t));
 cairo_save(cr);cairo_translate(cr,r.w.x,r.w.y);
 cairo_rotate(cr,bearing(less(r.f,r.w))-bearing(less(tip,wrist)));
 cairo_scale(cr,r.scale,r.scale);cairo_translate(cr,-wrist.x,-wrist.y);
 cairo_save(cr);cairo_rectangle(cr,66,165,76,81);cairo_rectangle(cr,49,195,25,51);cairo_clip(cr);
 art(cr,id);cairo_restore(cr);
 cairo_translate(cr,72,186);cairo_rotate(cr,-curl);cairo_translate(cr,-72,-186);
 cairo_save(cr);cairo_rectangle(cr,34,169,42,27);cairo_clip(cr);art(cr,id);cairo_restore(cr);
 cairo_translate(cr,44,188);cairo_rotate(cr,-.68*curl);cairo_translate(cr,-44,-188);
 cairo_rectangle(cr,9,170,37,28);cairo_clip(cr);art(cr,id);
 cairo_restore(cr);
 cairo_save(cr);cairo_translate(cr,r.s.x,r.s.y);
 cairo_rotate(cr,r.torso);cairo_scale(cr,r.scale,r.scale);
 cairo_translate(cr,-upper.x,-upper.y);
 double split=front[id];
 // Neck is pivoted just below and behind the jaw.
 double py=id==2?161:165;
 cairo_save(cr);
 cairo_move_to(cr,split,id==2?155:163);cairo_line_to(cr,460,144);
 cairo_line_to(cr,617,145);cairo_line_to(cr,617,620);
 cairo_line_to(cr,255,620);cairo_line_to(cr,255,282);
 cairo_line_to(cr,split,257);cairo_close_path(cr);
 cairo_clip(cr);art(cr,id);cairo_restore(cr);
 cairo_save(cr);
 cairo_translate(cr,465,py);cairo_rotate(cr,r.gaze*.58);cairo_translate(cr,-465,-py);
 cairo_move_to(cr,303,3);cairo_line_to(cr,606,3);cairo_line_to(cr,606,167);
 cairo_line_to(cr,460,176);
 if(id==2){cairo_line_to(cr,410,218);cairo_line_to(cr,358,191);}
 cairo_line_to(cr,356,177);cairo_line_to(cr,303,165);cairo_close_path(cr);
 cairo_clip(cr);art(cr,id);
 cairo_restore(cr);
 cairo_restore(cr);
}
inline void gold(cairo_t*cr,double x,double y,double radius,double alpha){
 if(alpha<=.004)return;
 cairo_set_source_rgba(cr,1.,.935,.73,alpha);cairo_arc(cr,x,y,radius,0,pi*2);cairo_fill(cr);
}
inline void draw(cairo_t *cr,double t,Pt finger) {
 if(t<=218.89)return;
 const Rig r=pose(t,finger);
 double entry=h(218.89,222.5,t);
 cairo_save(cr);cairo_arc(cr,720,196,142.5,0,pi*2);cairo_clip(cr);
 static const double stops[3]={226.24,235.85,246.32};
 int stage=0;while(stage<3&&t>stops[stage]+8.65)stage++;
 const double f=stage==3?0:h(stops[stage],stops[stage]+8.65,t);
 const double epoch=sin(pi*f),stir=(1.-entry)+epoch;
 // A spiral of raking light follows the body as layers of time turn over.
 for(int j=0;j<4;j++){
  double a=(t-219)*.165+pi/2*j,w=1.-h(260.,266.,t);
  cairo_set_source_rgba(cr,.51,.31,.14,entry*.20*w);
  cairo_set_line_width(cr,.54);cairo_arc(cr,720,196,123.+j*3.7,a,a+1.70);cairo_stroke(cr);
  for(int n=0;n<21;n++){
   double p=a+.083*n,u=124+j*3.7;
   gold(cr,720+u*cos(p),196+u*sin(p),.57,entry*w*(.55-.27*cos(t+.5*n)));
  }
 }
 // Render in a single isolated group so the opening is luminous and the
 // out-of-frame lower edge dissolves naturally into the circular boundary.
 cairo_push_group(cr);
 auto layer=[&](int n,double a) {
   if(a<=.001)return;
   cairo_push_group(cr);cairo_set_operator(cr,CAIRO_OPERATOR_OVER);subject(cr,n,r,t);cairo_pop_group_to_source(cr);
   // A moving band of faint etched dust changes one generation to
   // the next down the body. No second ghost profile hangs in the sky.
   double y0=r.s.y-126.+299*f;
   auto *sh=cairo_pattern_create_linear(r.s.x+2,y0-37,r.s.x-24,y0+37);
   bool prev=n==stage;
   cairo_pattern_add_color_stop_rgba(sh,0,1,1,1,prev?0:1);
   cairo_pattern_add_color_stop_rgba(sh,1,1,1,1,prev?1:0);
   cairo_mask(cr,sh);cairo_pattern_destroy(sh);
 };
 if(f<.001)subject(cr,stage,r,t);
 else {
  // Engraved contours from adjacent profiles register at the three joints.
  cairo_set_operator(cr,CAIRO_OPERATOR_ADD);
  layer(stage,1.-f);layer(stage+1,f);
  cairo_set_operator(cr,CAIRO_OPERATOR_OVER);
 }
 cairo_pop_group_to_source(cr);
 double fadeY=r.s.y+r.scale*(606.-upper.y)-6.;
 cairo_pattern_t *mask=cairo_pattern_create_linear(0,fadeY-39,0,fadeY);
 cairo_pattern_add_color_stop_rgba(mask,0,1,1,1,entry);
 cairo_pattern_add_color_stop_rgba(mask,1,1,1,1,0);
 cairo_mask(cr,mask);cairo_pattern_destroy(mask);
 // Fine tidal contours collect the body in a pool of reflected light.
 double x0=r.s.x+r.scale*40-r.torso*r.scale*320;
 for(int j=0;j<36;++j){
  double y=fadeY-26+j*1.2;
  double q=.43+.47*sin(.4*t+2*j);
  double sw=(.45+rand01(168+j))*r.scale*113*(.54+.62*sin(pi*j/36));
  double x=x0+(.22-cos(.74*j+.7*t)*.37)*sw-7.;
  double al=entry*sin(pi*j/36);
  cairo_set_line_width(cr,.31+rand01(j+390)*.54);
  cairo_set_source_rgba(cr,1,.945,.79,al*(.37+.33*q));
  cairo_move_to(cr,x-sw,y);cairo_curve_to(cr,x-.6*sw,y-1,x+.3*sw,y+.94,x+.74*sw,y-.2);cairo_stroke(cr);
  cairo_set_source_rgba(cr,.46,.265,.105,al*(.11+.14*q));
  cairo_move_to(cr,x-sw-.71,y+.78);cairo_line_to(cr,x+.73*sw,y+.64);cairo_stroke(cr);
 }
 if(stir>.001)for(int i=0;i<55;i++){
    double u=rand01(i+2934),q=rand01(i+785);
    double y=r.s.y-126+299*f+18*(u-.5)+6*cos(.89*t+q*3);
    double x=r.s.x-74+q*133+5*sin(.92*t+i);
    gold(cr,x,y,.44+.57*rand01(i+996),.73*epoch*entry);
 }
 for(int i=0;i<132;i++){
  double speed=.09+.06*rand01(900+i);
  double u=fmod((t-218)*speed+rand01(i+120),1.);
  double phi=(i*2.39996)+u*5.25+sin(.167*t),rad=(13+76*rand01(i+273))*sin(pi*u);
  double x=r.s.x-14+rad*cos(phi), y=(r.s.y+101)-193*u+rad*sin(phi)*.32;
  double a=(.12+.60*stir)*sin(pi*u)*entry*(.5+.5*sin(i+t*2));
  gold(cr,x,y,.35+rand01(3*i)*.78,a);
 }
 cairo_restore(cr);
}
}
