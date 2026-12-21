#pragma once
#include "skin.h"
#include "daylight.h"
namespace man {
void shadow(cairo_t* c,double x,double y,double w,double h,double a){
 cairo_save(c);cairo_translate(c,x,y);cairo_scale(c,w,h);
 auto g=cairo_pattern_create_radial(0,0,0,0,0,1);
 cairo_pattern_add_color_stop_rgba(g,0,.094,.05,.018,a);cairo_pattern_add_color_stop_rgba(g,.52,.115,.09,.028,a*.52);cairo_pattern_add_color_stop_rgba(g,1,.15,.09,.056,0);
 cairo_set_source(c,g);cairo_paint(c);cairo_pattern_destroy(g);cairo_restore(c);
}
// Project the actual pose onto the receding ground. The penumbra widens
// above the feet, and darkens only once where silhouettes overlap.
void cast(cairo_t *c,Pose& p,const days::Sun &sun,double light,double flash){
 if(light<.01)return;
 cairo_save(c);
 cairo_push_group_with_content(c,CAIRO_CONTENT_ALPHA);
 cairo_set_line_cap(c,CAIRO_LINE_CAP_ROUND);cairo_set_line_join(c,CAIRO_LINE_JOIN_ROUND);
 cairo_set_operator(c,CAIRO_OPERATOR_OVER);
 double reach=(.19+.55*sun.azimuth*sun.life+.67*flash)/sun.height;
 auto ground=[&](V v){return Pt{v.x-v.z*reach,floorY-sl*v.y+v.z*(.061+.037*sun.azimuth)};};
 auto bone=[&](V a,V b,double w){
  auto r=ground(a),s=ground(b);
  double broad=(a.z+b.z)*.023;
  for(int j=3;j>=0;--j){
   cairo_save(c);cairo_scale(c,1,.229);
   cairo_set_source_rgba(c,0,0,0,j==0?.62:.152);
   cairo_set_line_width(c,(w+broad*j)*.83);
   cairo_move_to(c,r.x,r.y/.229);cairo_line_to(c,s.x,s.y/.229);cairo_stroke(c);
   cairo_restore(c);
  }
 };
 for(int j=0;j<2;j++){
  int h=72+j*4,l=35+j*19;
  bone(p.p[h],p.p[h+1],26);bone(p.p[h+1],p.p[h+2],21);
  bone(p.p[l],p.p[l+1],16);bone(p.p[l+1],p.p[l+2],11);
  bone(p.p[l+2],p.index[j],8);
 }
 bone(p.p[0],p.p[3],53);bone(p.p[3],p.p[4],54);
 bone(p.p[4],p.map(5,p.o[5]+Z*21),32);
 auto mask=cairo_pop_group(c);cairo_set_source_rgba(c,.134,.086,.031,light);cairo_mask(c,mask);
 cairo_pattern_destroy(mask);cairo_restore(c);
}
#include "wardrobe.h"
#include "hair.h"
struct Fragment{float x,y,z,brightness,glint;};
struct Film {
 // Near-body floating depth buffer, with 3 by 3 subpixel coverage.
 static const int S=3;
 int W=0,H=0,SW=0,SH=0;
 vector<V> world,normals;
 vector<Fragment> pix;
 vector<float> depth;
 vector<unsigned> ink;
 cairo_surface_t* layer=nullptr;
 Film():world(model().pts.size()),normals(world.size()),pix(world.size()),depth(SW*SH),ink(SW*SH){

 }
 void render(cairo_t*c,Pose& p){
  auto&m=model();auto t=p.time;
  static wardrobe::Weave textile(m);
  double left=p.root.x-154,top=65,bottom=445,right=p.root.x+178;
  cairo_matrix_t mat;cairo_get_matrix(c,&mat);
  cairo_user_to_device(c,&left,&top);cairo_user_to_device(c,&right,&bottom);
  // Give outstretched hands space. Supersample only the visible actor.
  left=std::max(left,0.);top=std::max(top,0.);
  right=std::min(right,1.*cairo_image_surface_get_width(cairo_get_target(c)));
  bottom=std::min(bottom,1.*cairo_image_surface_get_height(cairo_get_target(c)));
  if(left>=right || top>=bottom)return;
  int dx=floor(left),dy=floor(top);
  int width=ceil(right-dx),height=ceil(bottom-dy);
  if(W!=width || H!=height){
   W=width;H=height;SW=S*W;SH=S*H;
   if(layer)cairo_surface_destroy(layer);
   layer=cairo_image_surface_create(CAIRO_FORMAT_ARGB32,W,H);
   ink.resize(SW*SH);depth.resize(SW*SH);
  }
  fill(depth.begin(),depth.end(),-1.e6);
  fill(normals.begin(),normals.end(),V{});
  fill(ink.begin(),ink.end(),0);
  days::Sun sky(t);
  double night=.81*gate(t,1.2,5.9,9.15,14.2)+.66*gate(t,99,105.9,111,117.5)+.59*gate(t,200,206,211,219)+.64*gate(t,170.4,176.38,181.2,186.4)+.33*gate(t,233,238,243,251);
  double ash=gate(t,143.45,145.1,147.1,152.68);
  double cold=gate(t,166,172.5,181.2,188);
  double fire=gate(t,208,210,212,215),flare=gate(t,141.8,143,143.1,146),touch=phase(t,264,267.2);
  for(int i=0;i<(int)world.size();i++){
   auto&v=m.pts[i];V a;
   auto rest=wardrobe::pattern(v.p,t,sky.wind);
   // Separate the skin and cloth surfaces at the base of the neck.
   // Extend the neck inside the collar through extreme head turns.
   if(textile.head[i]){
     double neck=phase(v.p.z,238,230);
     rest={v.p.x*(1+.078*neck),v.p.y*(1+.09*neck),v.p.z-9*neck*neck};
   }
   for(auto [id,w]:v.weights)a=a+p.map(id,rest)*w;
   world[i]=a;
  }
  for(auto&f:m.tri){
   int a=f.i[0],b=f.i[1],d=f.i[2];
   auto n=(world[b]-world[a]).cross(world[d]-world[a]).unit();
   for(int k:f.i)normals[k]=normals[k]+n;
  }
  V sun=V{.32+.66*sky.azimuth*sky.life+flare*.68,-.36+.15*sky.altitude,sky.height}.unit();
  V eye=V{0,-1,sl}.unit();
  V half=(sun+eye).unit();
  double wet=gate(t,21.7,24.8,32,37)+gate(t,132,135,136,139)+gate(t,191,195,199,204);
  V backlight=V{.85,.6,.59}.unit();
  for(int i=0;i<(int)world.size();i++){
   V v=world[i],n=normals[i].unit();auto xy=project(v);cairo_matrix_transform_point(&mat,&xy.x,&xy.y);
   double sunlit=max(0.,sun.dot(n)),rim=pow(1.-abs(n.dot(eye)),3.);
   double tone=.595+.653*sunlit+.235*n.z+.115*rim+.45*flare*sunlit+.053*sin(t*.17);
   // Soft bounced light from the open water and the sunlit sandstone.
   tone+=.068*max(0.,n.x)+.044*(1.-n.z);
   tone*=.94+.083*sky.life-.235*night-.38*ash;
   tone+=.18*rim*night+.1*sunlit*cold;
   V toFire=p.index[1]+Z*22-v;
   auto flame=fire*(.29+.32*max(0.,n.dot(toFire.unit())))*exp(-.018*toFire.len());
   auto halo=touch*exp(-.021*(v-p.index[1]).len());
   tone+=flame+halo*.104;
   // Light grazing the silhouette. Wet fibres catch a narrow highlight
   // while backlight on hair and shoulders remains broad.
   double glint=pow(max(0.,n.dot(half)),25.)*(5+14*wet)+
     rim*max(0.,n.dot(backlight))*(28+58*sky.life+35*night+58*flare)+
     (flame+halo*.21)*12;
   double occlusion=0;
   for(int j:{35,54}){
     V arm=p.p[j+1]-p.p[j];
     V d=v-p.p[j]-arm*clamp(arm.dot(v-p.p[j])/arm.dot(arm),0.,1.);
     if(abs(m.pts[i].p.x)<25)occlusion+=.18*exp(-.003*d.dot(d));
   }
   tone*=1.-occlusion;
   // Ambient occlusion under the jaw and at the sleeve.
   auto chin=p.map(5,p.o[5]+F*15);
   tone*=1.-.24*exp(-.005*(v-chin).dot(v-chin));
   tone*=.64+.36*phase(v.z,0,17);
   pix[i]={float((xy.x-dx)*S-.5),float((xy.y-dy)*S-.5),float(-v.y+v.z*sl),float(tone),float(glint)};
  }
  for(auto&f:m.tri){
   auto kind=textile.mat[&f-m.tri.data()];
   auto a=pix[f.i[0]],b=pix[f.i[1]],d=pix[f.i[2]];
   float det=(b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x);
   if(det>-.001f)continue;
   int xa=max(0,int(min({a.x,b.x,d.x}))),xb=min(SW-1,int(max({a.x,b.x,d.x})));
   int ya=max(0,int(min({a.y,b.y,d.y}))),yb=min(SH-1,int(max({a.y,b.y,d.y})));
   float rx=(d.y-a.y)/det,ry=(a.x-d.x)/det,sx=(a.y-b.y)/det,sy=(b.x-a.x)/det;
   for(int y=ya;y<=yb;y++){
    float q=(xa-a.x)*rx+(y-a.y)*ry,v=(xa-a.x)*sx+(y-a.y)*sy;
    for(int x=xa;x<=xb;x++,q+=rx,v+=sx){
     float u=1-q-v;
     if(min(u,min(v,q))<-.00005f)continue;
     int j=y*SW+x;float z=u*a.z+q*b.z+v*d.z;
     if(z<=depth[j])continue;
     depth[j]=z;
     int X=int(1024*(u*f.u[0]+q*f.u[1]+v*f.u[2]))&1023;
     int Y=1023-(int(1024*(u*f.v[0]+q*f.v[1]+v*f.v[2]))&1023);
     unsigned col=m.tex[f.m][Y*1024+X];
     auto dye=wardrobe::dye(col,kind,X,Y,textile);
     float light=u*a.brightness+q*b.brightness+v*d.brightness;
     float lum=light*(dye.tone+5);
     float spec=u*a.glint+q*b.glint+v*d.glint;
     float energy=lum-.61f*max(0.f,lum-165.f);
     float blue=night*energy*.204f;
     float skyTint=(night*.44f+cold*.19f)*spec;
     spec+=float(flare*8.);
     int R=clamp(int(15+energy*1.09+dye.red+spec-blue),0,255);
     int G=clamp(int(12+energy*.953+dye.green+spec*.91f-blue*.19f),0,250);
     int B=clamp(int(10+energy*.792+dye.blue+spec*.76f+blue*.74f+skyTint),0,241);
     ink[j]=0xff000000u+(R<<16)+(G<<8)+B;
    }
   }
  }
  grooming::draw(SW,SH,depth,ink,p,sun,sky.life,sky.wind,night,[&](V v){
    auto q=project(v);cairo_matrix_transform_point(&mat,&q.x,&q.y);
    return grooming::Sample{float((q.x-dx)*S-.5),float((q.y-dy)*S-.5),float(-v.y+v.z*sl)};
  });
  cairo_surface_flush(layer);
  unsigned* dst=(unsigned*)cairo_image_surface_get_data(layer);
  for(int i=0;i<W*H;i++){
   int q=(i/W)*S*SW+(i%W)*S;
   int A=0,R=0,G=0,B=0;
   for(int y=0;y<S;y++)for(int x=0;x<S;x++){
    unsigned v=ink[q+y*SW+x];A+=v>>24;R+=v>>16&255;G+=v>>8&255;B+=v&255;
   }
   dst[i]=((unsigned(A/9))<<24)+((R/9)<<16)+((G/9)<<8)+B/9;
  }
  cairo_surface_mark_dirty(layer);
  cairo_save(c);
  cast(c,p,sky,(.12+.27*sky.life)*(1.-night)*(1.-ash)+.25*flare,flare);
  shadow(c,p.root.x-8,floorY+3,65,7,.34);
  for(auto foot:p.footprint){auto xy=project(foot);shadow(c,xy.x+5,xy.y+foot.z,28,4.8,.92*phase(foot.z,17,0));}
  cairo_identity_matrix(c);cairo_set_source_surface(c,layer,dx,dy);cairo_paint(c);cairo_restore(c);
 }
};
inline void draw(cairo_t*c,double t){static Film film;film.render(c,frameAt(t));}
}
