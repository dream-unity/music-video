#pragma once
#include "common.hpp"
// Re-project the fine work of the original engraved plate in camera space.
// Fixed registration keeps the etched linework attached to the mountains.
namespace engraving {
using namespace tide;
struct Print {
  cairo_surface_t* original = loadPNG("parts/master-print.png");
  int w=cairo_image_surface_get_width(original),h=cairo_image_surface_get_height(original);
  int pitch=cairo_image_surface_get_stride(original)/4;
  unsigned* ink=(unsigned*)cairo_image_surface_get_data(original);
  std::vector<float> detail;
  Print() : detail(w*h) {
    if (w!=1819 || h!=865) abort();
    for (int y=2;y<h-2;y++) for (int x=2;x<w-2;x++) {
      const unsigned *p=ink+y*pitch+x;
      auto l=[&](int i){return float((p[i]>>8)&255);};
      float ring=(l(1)+l(-1)+l(pitch)+l(-pitch))*.25f;
      float outer=(l(2)+l(-2)+l(pitch*2)+l(-pitch*2))*.25f;
      detail[y*w+x]=std::clamp(.74f*(l(0)-ring)+.26f*(l(0)-outer),-32.f,32.f);
    }
  }
  float sample(float x,float y) const {
    x=std::clamp(x,0.f,w-1.001f);y=std::clamp(y,0.f,h-1.001f);
    int i=int(x),j=int(y);
    float a=x-i,b=y-j;
    const float *p=detail.data()+j*w+i;
    return ler(ler(p[0],p[1],a),ler(p[w],p[w+1],a),b);
  }
};
inline Print& print(){static Print p;return p;}
// Do not bring hatching from a static crest back into the animated water,
// or from the original clouds into the night sky or new terrain.
void project(cairo_surface_t*target,const Grade&k,lens::Mark camera) {
  auto&source=print();
  float land=(1-fcl(k.volc+k.jungle+k.glacier))*(1-k.ash)*(1-k.impact);
  if(land<=.001f)return;
  int pitch=cairo_image_surface_get_stride(target)/4;
  auto data=(unsigned*)cairo_image_surface_get_data(target);
  float mx[lens::width],weight[lens::width],threshold[lens::width];
  for(int i=0;i<lens::width;i++){
    float x=camera.x+((i+.5f)/lens::width-.5f)*1440/camera.z;
    mx[i]=x*source.w/1440.f-.5f;
    weight[i]=E(572,357,x)*land*.72f;
    threshold[i]=ridge[std::clamp(int(x),0,1439)];
  }
  for(int j=0;j<lens::height;j++){
    float y=camera.y+((j+.5f)/lens::height-.5f)*536/camera.z;
    float shore=E(327,262,y);
    if(!shore)break;
    unsigned *row=data+j*pitch;
    float py=y*source.h/684.f-.5f;
    for(int i=0;i<lens::width && weight[i]>0;i++){
      float v=E(threshold[i]+2,threshold[i]+14,y)*weight[i]*shore;
      if(v<.001f) continue;
      unsigned c=row[i];
      float d=source.sample(mx[i],py)*v;
      row[i]=rgb(((c>>16)&255)+d,((c>>8)&255)+d,(c&255)+d);
    }
  }
  cairo_surface_mark_dirty(target);
}
// The reference also contains a painted waveform and links. Continue the
// water through that narrow patch instead of ever showing replica controls.
int poster(const char *file) {
  auto &source=print();
  constexpr int w=lens::width,h=lens::height;
  auto *sheet=cairo_image_surface_create(CAIRO_FORMAT_RGB24,w,h);
  auto *cr=cairo_create(sheet);
  cairo_scale(cr,double(w)/source.w,double(h)*684/(source.h*536));
  cairo_set_source_surface(cr,source.original,0,0);
  cairo_pattern_set_extend(cairo_get_source(cr),CAIRO_EXTEND_PAD);
  cairo_pattern_set_filter(cairo_get_source(cr),CAIRO_FILTER_BEST);
  cairo_paint(cr);cairo_destroy(cr);cairo_surface_flush(sheet);
  auto *pix=(unsigned*)cairo_image_surface_get_data(sheet);
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){
    float x=1440*(i+.5f)/w,y=536*(j+.5f)/h;
    unsigned v=pix[j*w+i];
    float d=.46f*source.sample(x*source.w/1440.f-.5f,y*source.h/684.f-.5f);
    float m=std::max(E(508,544,x)*E(942,893,x)*E(360,398,y),E(480,501,y));
    float l=232+.14f*(base.at(x+9*sn(y*.021f),379-12*sn(.019f*x)-.06f*(y-379))-204)+R(j*w+i)*2;
    pix[j*w+i]=rgb(ler(((v>>16)&255)+d,l+12,m),ler(((v>>8)&255)+d,l,m),ler((v&255)+d,l-19,m));
  }
  cairo_surface_mark_dirty(sheet);
  int error=cairo_surface_write_to_png(sheet,file);cairo_surface_destroy(sheet);
  return error;
}
}
