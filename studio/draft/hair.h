#pragma once
// Locks, stubble and flyaways follow the skull, share the body depth buffer,
// and respond to the same wind and directional light as the headland.
namespace grooming {
using wardrobe::noise;
struct Lock {V root,n; double wave,arc,tone,length,radius;bool beard;};
std::vector<Lock> grow(){
 std::vector<Lock> locks;
 for(unsigned i=0;i<1800;i++){
   double a=(i+.5)*2.39996323;double z=1-1.66*noise(i+81),r=sqrt(1.-z*z);
   V d={r*cos(a),r*sin(a),z}; double front=phase(-d.y,-.4,.86);
   V root={d.x*12.55,-1.4+d.y*15.8,254.8+17.95*d.z};
   // High temples, low nape, an uneven parting swept back from the brow.
   double line=245.4+17.8*front+1.8*cos(.29*root.x+1.35*d.y)-1.6*d.x;
   if(root.z<line)continue;
   double f=noise(i+217),part=.36*root.x+.29*root.y+.2*root.z;
   double length=6.61+2.4*sin(part)+4.6*noise(i+701)+1.6*(1-front);
   double pitch=.44*cos(part)+.22*f;
   locks.push_back({root,d,part,pitch,.62+.79*noise(i*53+90),length,.34+.45*f,false});
 }
 // Cheek and chin roots are distributed over the actual jaw triangles,
 // so the mouth and nose stay clear in profile and three-quarter views.
 auto&m=model();
 for(const auto&f:m.tri)if(f.m==1){
   V a=m.pts[f.i[0]].p,b=m.pts[f.i[1]].p,c=m.pts[f.i[2]].p;
   V cross=(b-a).cross(c-a);
   int count=std::min(55,int(cross.len()*1.21));
   for(int i=0;i<count;i++){
     unsigned id=1+i+67*(&f-m.tri.data());
     double u=noise(3*id),v=noise(3*id+1);
     if(u+v>1)u=1-u,v=1-v;
     V q=a+(b-a)*u+(c-a)*v;
     if(q.z<234.9 || q.z>252.2 || q.y> -3.2)continue;
     double side=abs(q.x);
     double line=241.9+.49*side+2.1*phase(q.y,-9,-5)+noise(id)*.85;
     bool moustache=(q.z>243.25 && q.z<246.3 && q.y< -17.5 && side<6.4);
     if(q.z>line&&!moustache)continue;
     if(q.y> -10&&(side<8 || q.z<239.2))continue;
     double growth=phase(q.y,-5,-16)*phase(q.z,251,239);
     double length=(moustache?1.03:.41+1.38*growth)*(.67+.57*noise(id+890));
     locks.push_back({q,cross.unit(),side,.16*noise(id+17),.65+.72*noise(id+12),length,.15+.19*noise(id+119),true});
   }
 }
 return locks;
}
struct Sample {float x,y,z;};
template<class Projection>
void draw(int sw,int sh,std::vector<float>&depth,std::vector<unsigned>&color,Pose&p,V sun,double sky,double wind,double night,Projection projectPoint){
 static auto locks=grow();
 const auto t=p.time;V eye{0,-1,sl};
 for(auto&lock:locks){
   V n=p.r[5]*lock.n;
   if(n.dot(eye)<-.61)continue;
   double q=lock.wave, brow=phase(-lock.n.y,-.24,.75),top=phase(lock.n.z,.17,.89);
   V root=p.map(5,lock.root);
   bool beard=lock.beard;
   V growth=beard?V{lock.root.x*.016,-.02,-1}:V{-.14+.21*sin(q),.63+.54*top,-.84+.46*top+1.79*brow};
   if(!beard)growth=(growth-lock.n*growth.dot(lock.n)).unit();
   V shaft=p.r[5]*growth;
   V bend=p.r[5]*V{.46*cos(q)+.56,.15,-.3};
   double daylight=.49+.54*std::max(0.,sun.dot(n))+.18*sky-.21*night;
   double rim=pow(1.-std::min(1.,abs(n.dot(eye))),2.5)*(.34+.66*std::max(0.,n.z));
   double shine=16*rim+13*std::max(0.,n.z);
   double value=(21.+(beard?20:28)*daylight+shine)*lock.tone;
   double air=.44*sin(t*2.36+lock.root.y*.08)+.29*cos(t*4.6+q*.23)+.44*wind;
   double length=lock.length;
   int count=beard?3:8;
   Sample old=projectPoint(root);
   for(int i=1;i<=count;i++){
     double v=double(i)/count;
     V curve;
     if(beard){
       curve=root+shaft*(v*length)+n*(v*.9);
     }else{
       // Wind is in world space. The roots never detach when he turns.
       double wave=(1.0+.45*top)*sin(v*10.7+q+lock.arc)+.56*sin(v*12+q);
       double poof=(1.54+1.18*top+1.12*brow+wave+lock.arc)*sin(pi*(.06+.87*v));
       curve=root+shaft*(v*length)+n*(poof-v*v*length*.22)
            +bend*(wave*1.09*v)-Z*(v*v*(1.98+1.1*top-1.4*brow))
            +L*((-1.27+air*1.15)*v*v);
     }
     Sample now=projectPoint(curve);
     float ddx=now.x-old.x,ddy=now.y-old.y,dz=now.z-old.z;
     float rad=std::max(.49f,float(lock.radius*4.2*(1.-.77*v)));
     int steps=1+int(std::max(abs(ddx),abs(ddy)));
     float l=value*(.84+.20*sin(.56*i+q)+.15*v)+rim*16;
     unsigned c=0xff000000u|(std::min(244u,unsigned(1.1*l+3))<<16)|(std::min(238u,unsigned(l*.89))<<8)|std::min(222u,unsigned(l*.72));
     for(int k=0;k<steps;k++){
       float f=(k+.5f)/steps;float x=old.x+ddx*f,y=old.y+ddy*f,z=old.z+dz*f;
       int ax=std::max(0,int(x-rad)),bx=std::min(sw-1,int(x+rad));
       int ay=std::max(0,int(y-rad)),by=std::min(sh-1,int(y+rad));
       for(int b=ay;b<=by;b++)for(int a=ax;a<=bx;a++){
         auto m=b*sw+a;if(depth[m]>z||(a-x)*(a-x)+(b-y)*(b-y)>rad*rad)continue;
         depth[m]=z;color[m]=c;
       }
     }
     old=now;
   }
 }
}
}
