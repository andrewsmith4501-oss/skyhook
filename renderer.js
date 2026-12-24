'use strict';
const vert=`
attribute vec3 pos,tint;
attribute float mat;
uniform vec3 eye,right,up,forward;
uniform vec2 scale,ink;
uniform float back;
varying vec3 world,color;
varying float material,depth;
void main(){
 vec3 d=pos-eye;
 depth=dot(d,forward);world=pos;color=tint;material=mat;
 // Ink passes redraw characters slightly shifted and pushed back, which leaves an outline.
 gl_Position=vec4(dot(d,right)*scale.x+ink.x,dot(d,up)*scale.y+ink.y,(depth+back)*1.0007-.21,depth);
}`;
const frag=`
precision highp float;
varying vec3 world,color;
varying float material,depth;
uniform sampler2D atlas;
uniform float night,power,wet,bolt,back,rim;
uniform vec3 eye;
#ifndef ES3
#define REFLECTED 1.
#endif
float random(vec2 p){return fract(sin(dot(p,vec2(23.43,41.47)))*4938.6);}
#ifdef ES3
// Every building as a box, so light can be traced to it: half width, half depth, height.
uniform vec4 city[64];
uniform float fine;
// Film sets are lit by one lamp: place and strength, its color, and the light everywhere else.
uniform vec4 lampAt;uniform vec3 lampTint,ambient;
const vec3 L=vec3(.2007,.4562,.8668);
#define REFLECTED (1.-.93*fine)
vec4 cell(vec2 id){return id.x<0.||id.y<0.||id.x>7.||id.y>7.?vec4(0.):city[int(id.x)*8+int(id.y)];}
float covered(vec3 P,vec2 id){
 vec4 b=cell(id);if(b.z<=0.)return 0.;
 vec2 c=id*30.-105.,t1=(c-b.xy-P.xz)/L.xz,t2=(c+b.xy-P.xz)/L.xz;
 float a=max(max(t1.x,t1.y),0.),e=min(t2.x,t2.y),v=b.z-(P.y+L.y*a);
 return clamp(min((e-a)*.22,v)/(.16+a*.03),0.,1.);
}
// How much of the sun or moon is blocked at P.
float shadow(vec3 P){
 float s=0.,row=floor(P.z/30.)+4.,t=0.;
 for(int n=0;n<4;n++){
  float e=((row-3.)*30.-P.z)/L.z,i=floor((P.x+L.x*t)/30.)+4.,j=floor((P.x+L.x*e)/30.)+4.;
  if(P.y+L.y*t>50.)break;
  s=max(s,covered(P,vec2(i,row)));if(j!=i)s=max(s,covered(P,vec2(j,row)));
  if(s>.99)break;
  t=e;row+=1.;
 }
 return s;
}
// The city as seen in wet asphalt: walk the blocks along the reflected ray and light the first wall it meets.
vec3 mirror(vec3 P,vec3 R,float edge){
 vec2 id=floor(P.xz/30.)+4.,q=sign(R.xz)*max(abs(R.xz),vec2(1e-3)),inv=1./q,s=sign(q),next=((id-4.+max(s,0.))*30.-P.xz)*inv,step1=30.*abs(inv);
 for(int n=0;n<5;n++){
  vec4 b=cell(id);
  if(b.z>0.){
   vec2 c=id*30.-105.,a=(c-b.xy*s-P.xz)*inv,e=(c+b.xy*s-P.xz)*inv;
   float t=max(a.x,a.y),y=P.y+R.y*t;
   if(t>0.&&t<min(e.x,e.y)&&y<b.z){
    float u=a.x>a.y?P.z+R.z*t:P.x+R.x*t,fade=exp(-t*.016),k=random(floor(vec2(u,y)/vec2(1.52,2.32)));
    vec2 f=fract(vec2(u,y)/vec2(1.52,2.32));
    if(y<4.3){vec3 neon=id.x<3.?vec3(1.,.52,.16):id.x<5.?vec3(.22,.9,.88):vec3(1.,.28,.42);return (y>2.6?neon*1.25:vec3(1.,.62,.28)*.8)*fade;}
    float pane=smoothstep(.06,.2,f.x)*smoothstep(.98,.84,f.x)*smoothstep(.1,.24,f.y)*smoothstep(.95,.82,f.y);
    vec3 warm=mix(vec3(1.,.62,.3),vec3(.42,.72,.95),step(.8,fract(k*17.)));
    return mix(vec3(.05,.04,.11),warm*.95,pane*step(edge,k))*fade;
   }
  }
  if(next.x<next.y){next.x+=step1.x;id.x+=s.x;}else{next.y+=step1.y;id.y+=s.y;}
 }
 return mix(vec3(.42,.20,.46),vec3(.07,.07,.2),smoothstep(0.,.4,R.y));
}
#endif
// A furnished room behind each window, drawn by following the view ray to its walls.
vec3 room(vec2 f,vec3 d,float k,vec2 id,float lamp){
 vec3 size=vec3(1.52,2.32,2.3),p=vec3(f*size.xy,0.);
 vec3 t=(step(0.,d)*size-p)/(d+vec3(1e-4)*sign(d+1e-5));t.z=size.z/max(.02,d.z);
 float m=min(t.x,min(t.y,t.z));vec3 h=(p+d*m)/size;
 float hue=random(id+7.);
 vec3 wall=hue<.4?vec3(1.,.68,.40):hue<.68?vec3(1.,.50,.44):hue<.86?vec3(.45,.80,.88):vec3(.80,.62,1.);
 vec3 c=wall;
 if(m==t.z){
  c*=.92;
  float s=random(id+3.);
  if(s<.34&&h.y<.62&&abs(h.x-.3)<.21){c=wall*(.32+.3*step(.18,fract(h.y*6.5)));}
  else if(s<.62&&abs(h.x-.62)<.2&&abs(h.y-.55)<.16)c=wall*.45+vec3(.1,.12,.2);
  else if(s<.80){float body=step(abs(h.x-.52),.13)*step(h.y,.50)+step(length((h-vec3(.52,.58,0.)).xy*vec2(1.,1.5)),.10);if(body>0.)c=vec3(.10,.07,.16);}
  if(h.y<.09)c*=.55;
 }else if(m==t.y)c*=d.y>0.?1.25:.42;
 else c*=.66;
 c*=1.12-.5*h.z;
 float glow=1.-smoothstep(0.,.6,length(vec2(h.x-.5,(h.y-.9)*1.3)));
 return c*(lamp>0.?1.12+.85*glow:.18)+(lamp>0.?vec3(0.):vec3(.02,.03,.09));
}
void main(){
 if(back>0.){
  float far=smoothstep(14.,75.,depth);
  gl_FragColor=vec4(mix(vec3(.055,.045,.11),mix(vec3(.85,.47,.42),vec3(.25,.19,.48),night),far*.8),1.-exp(-depth*.05));return;
 }
 vec3 c=color,lamplit=vec3(0.);float lit=0.;
 vec3 ray=normalize(world-eye);
 vec2 p=world.xz;
#ifdef ES3
 vec3 N=normalize(cross(dFdx(world),dFdy(world)));if(dot(N,ray)>0.)N=-N;
 if(lampAt.w>0.){
  // On a set: a warm key light that falls off, a cool edge light behind, and glowing things that glow.
  if(material<5.5){
   vec3 d=lampAt.xyz-world;float q=dot(d,d),k=max(0.,dot(N,d/sqrt(q)));k=.12+.88*mix(k,floor(k*5.+.5)/5.,.45);
   vec3 e0=ambient+lampTint*k*lampAt.w/(1.+q*.22);c*=e0/(1.+.32*max(e0.r,max(e0.g,e0.b)))*1.22;
   if(rim>0.){float e=pow(1.-max(0.,dot(N,-ray)),2.4);c+=e*(ambient*.55+lampTint*.10)*smoothstep(-.4,.5,N.y+.2);}
  }else c*=1.35;
  gl_FragColor=vec4(c,1.-exp(-depth*.05));return;
 }
 float away=dot(N,L),blocked=0.;
 if(fine>0.&&depth<105.&&material<4.5&&(material<.5||material>2.5||away>0.))blocked=shadow(world+N*.03)*(1.-smoothstep(80.,105.,depth));
#endif
 if(material>9.5){
  float tag=floor(material-9.5),k=floor(tag/16.);
  vec2 m=mod(world.xz,30.)-15.;
  float u=(k<.5?-m.x:k<1.5?m.y:k<2.5?m.x:-m.y);
  float id=mod(tag,16.);
  vec2 xy=vec2(clamp(.5+u/5.22,.002,.998),clamp((4.21-world.y)/1.06,.004,.996));
  vec2 st=(vec2(mod(id,2.),floor(id*.5))+xy)/vec2(2.,16.);
  c=texture2D(atlas,st).rgb*(1.15+night*.35);
 }
 if(material>.5&&material<2.5){
  vec2 u=vec2(material<1.5?world.x:world.z,world.y);
  vec2 grid=u/vec2(1.52,2.32);
  vec2 f=fract(grid);
  float k=random(floor(grid));
  float side=material<1.5?ray.x:ray.z;
  float lightBand=pow(max(0.,1.-abs(ray.x-.075)),6.);
  float w=clamp(.54+ray.y*1.37+side*.17,0.,1.);
  vec3 reflected=mix(vec3(.19,.14,.34),vec3(.98,.52,.36),w);
  vec2 brick=vec2(u.x*1.72,u.y*4.3);
  brick.x+=.5*mod(floor(brick.y),2.);
  if(fract(brick.y)<.054||fract(brick.x)<.027)c*=.84;
  c*=.75+.32*smoothstep(2.,23.,world.y);
  if(world.y<3.3){
   c*=.64;
   if(f.x>.08&&world.y>.23&&world.y<2.73){
    c=mix(vec3(.20,.13,.32),vec3(1.,.66,.27),.17+k*.71);
    c=mix(c,reflected,.24)+vec3(.24,.145,.03)*smoothstep(.65,2.2,world.y);
    if(fract(f.x*4.)>.87&&world.y<1.22+k*.65)c*=.62;
    if(abs(world.y-1.08)<.043||abs(world.y-2.03)<.06)c*=.24;
    if(fract(f.x*1.08+world.y*.29)<.095)c+=.08;
    if(world.y>2.18)c*=.63;
    if(f.x<.18)c+=.14;
   }
  }else if(f.y<.065)c*=.57;
  else if(f.x>.13&&f.x<.88&&f.y>.19&&f.y<.87){
   c=k>.64?mix(vec3(.94,.39,.28),vec3(1.,.89,.49),k*f.y):mix(c*.44,vec3(.37,.42,.67),f.y*.62);
   c=mix(c,reflected,k>.64?.18:.49);
   c+=vec3(.34,.15,.05)*lightBand;
   if(night>0.){
    float restored=smoothstep(.0,.18,power*1.22-(world.x+160.)/320.);
    vec3 pane=mix(vec3(.048,.063,.18),vec3(.25,.38,.61),f.y*.71+lightBand*.13);
    if(k>.945-restored*.52)pane=mix(vec3(1.,.53,.19),vec3(1.,.96,.72),f.y);
    c=mix(c,pane,night);
   }
#ifdef ES3
   float near=1.-smoothstep(38.,70.,depth);
   if(near>0.){
    float lampOn=step(.64-.25*night*step(.01,power)+.31*night*step(power,.0),k);
    vec3 dir=material<1.5?vec3(ray.x,ray.y,abs(ray.z)):vec3(ray.z,ray.y,abs(ray.x));
    vec3 inner=room(clamp((f-vec2(.13,.19))/vec2(.75,.68),0.,1.),dir,k,floor(grid),lampOn);
    float glass=mix(.10+.55*pow(1.-dir.z,3.),.05+.22*pow(1.-dir.z,3.),night*lampOn);
    vec3 mirror=mix(reflected,vec3(.18,.22,.46),night);
    c=mix(c,mix(inner,mirror,glass),near*.92);lit=lampOn*night*near;
   }
#endif
   if(f.x<.2||f.y>.79||abs(f.y-.55)<.024)c*=.49;
   lamplit=c*1.42;
  }else if(f.x<.05)c*=.72;
 }else if(material>2.5&&material<3.5){
  vec2 q=abs(mod(world.xz+15.,30.)-15.);
  float a=min(q.x,q.y),b=max(q.x,q.y);
  if(a>4.55)c=vec3(.49,.41,.53);
  else if(a>4.42)c=vec3(1.,.74,.52);
  else if(b>5.25&&b<6.8&&a<3.94&&fract(a*1.17)<.6)c=vec3(.91,.81,.71);
  else if(b>7.4&&a<.18&&a>.045)c=vec3(1.,.65,.22);
  else if(b>7.&&abs(a-2.)<.05&&fract(b*.27)<.52)c=vec3(.97,.84,.7);
  if(a>3.96)c*=.8;
  float sun=pow(max(0.,1.-abs(ray.x-.054)),8.)*max(0.,ray.z);
  float grit=random(floor(world.xz*51.));
  float wave=sin(19.*p.y+3.*sin(p.x*4.))+sin(p.y*14.+p.x);
  c*=.84+.2*grit;
  float shade=texture2D(atlas,vec2(p.x/256.+.5,p.y/512.+.75)).r;
#ifdef ES3
  shade=min(shade,mix(1.,.27,blocked));
#endif
  c*=mix(vec3(.57,.61,.80),vec3(1.17,.99,.98),shade);
  c+=vec3(.71,.32,.08)*sun*(.19+.08*wave+.27*grit)*shade;
  if(a>3.6)c+=vec3(.21,.09,.025)*(.5+.22*wave)*smoothstep(3.6,4.56,a);
  if(a<3.96&&abs(a-1.62)<.25)c*=.9;
  if(wet>0.){
   // Wet asphalt picks up shop lights, brighter toward grazing angles.
   float pool=smoothstep(-.2,1.1,sin(p.x*.61+2.*sin(p.y*.31))+sin(p.y*.47+p.x*.17));
   float graze=.25+.75*pow(1.-min(1.,abs(ray.y)),1.6);
   float hue=.5+.5*sin(p.x*.23+floor((p.y+15.)/30.)*2.1);
   vec3 neon=mix(vec3(.08,.86,.82),vec3(1.,.26,.52),hue);
   neon=mix(neon,vec3(1.,.66,.24),smoothstep(.2,.8,sin(p.y*.19+1.)));
   float ripple=.72+.28*sin(p.y*21.+3.*sin(p.x*9.));
   c=mix(c,c*.80+vec3(.03,.03,.07),wet);
   c+=neon*ripple*wet*graze*(.10+.62*pool)*(1.-smoothstep(1.,5.2,a))*REFLECTED;
  }
 }else if(material>3.5&&material<4.5){
  if(fract(world.x*.33)<.016||fract(world.z*.33)<.016)c*=.77;
 }
 if(material>5.5&&material<6.5)c*=1.+.75*night;
 if(night>0.&&world.y<.13&&(material<.5||material>2.5&&material<3.5)){
  // Pools of lamplight on the street and pavement.
  vec2 m=mod(p,30.)-15.;
  float pool=exp(-dot(m-vec2(-11.2,-8.47),m-vec2(-11.2,-8.47))*.13)+exp(-dot(m-vec2(11.2,8.47),m-vec2(11.2,8.47))*.13);
  c+=c*pool*night*vec3(2.5,1.7,.8);
 }
 if(material<.5&&world.y<.11&&world.y>0.)c*=.67+.44*texture2D(atlas,vec2(p.x/256.+.5,p.y/512.+.75)).r;
 if(material>4.5&&material<5.5){
  float stripe=sin(p.y*11.+p.x*.73+sin(p.x*.31+p.y*5.));
  c+=vec3(.50,.27,.15)*pow(max(0.,1.-abs(ray.x-.05)),5.)*(.7+stripe*.55);
 }
#ifdef ES3
 // Light from the low sun or the moon, in flat steps like inked shading.
 if(material<2.5||material>3.5&&material<4.5){
  float key=max(0.,dot(N,normalize(vec3(.42,.62,.66))));key=floor(key*4.+.5)/4.*(1.-.88*blocked);
  c*=mix(mix(vec3(.72,.65,.90),vec3(1.42,1.17,.90),key),mix(vec3(.76,.79,1.02),vec3(1.08,1.20,1.46),key),night);
  // Corners and pavements darken where buildings meet the ground.
  if(fine>0.&&world.y<5.){
   vec2 id=floor(p/30.)+4.;vec4 b=cell(id);vec2 o=abs(p-(id*30.-105.))-b.xy;
   if(b.z>0.){float g=max(o.x,o.y);c*=1.-.34*(world.y<.2?exp(-max(g,0.)*.9):exp(-world.y*1.1)*.7);}
  }
 }
 if(night>0.&&world.y<11.&&material<2.5){
  vec2 m=mod(p,30.)-15.;float h=(world.y-3.9)*.8;
  float lamps=exp(-(dot(m-vec2(-11.2,-8.47),m-vec2(-11.2,-8.47))+h*h)*.11)+exp(-(dot(m-vec2(11.2,8.47),m-vec2(11.2,8.47))+h*h)*.11);
  c+=(c*2.1+.05)*lamps*night*vec3(1.,.66,.32);
 }
 if(rim>0.){float e=pow(1.-max(0.,dot(N,-ray)),2.6)*smoothstep(-.35,.55,N.y+.25);c+=e*rim*mix(vec3(1.,.50,.22),vec3(.34,.62,1.),night)*.85;}
#endif
 c=mix(c,lamplit,lit*.88);
 float fog=smoothstep(9.,192.,depth);
 c+=vec3(.13,.067,.018)*smoothstep(0.,32.,depth)*max(0.,ray.z);

 if(material>.5&&material<5.5)c*=mix(vec3(1.),vec3(.55,.63,.92),night);
 if(material<8.)c+=bolt*vec3(.20,.24,.36);
#ifdef ES3
 // Streets mirror the city at night, and all of it once they are wet.
 float shine=max(night*.55,wet);
 if(fine>0.&&shine>.05&&material>2.5&&material<3.5&&depth<85.){
  vec2 q=abs(mod(p+15.,30.)-15.);
  float road=1.-smoothstep(4.35,4.6,min(q.x,q.y));
  if(road>0.){
   float pool=smoothstep(-.3,1.,sin(p.x*.61+2.*sin(p.y*.31))+sin(p.y*.47+p.x*.17)),rough=mix(.010,.0035,pool*wet)*smoothstep(70.,6.,depth);
   // Grit scatters the image up and down far more than sideways, so lights stretch into streaks.
   float g1=random(floor(p*34.))-.5,g2=random(floor(p.yx*27.)+3.)-.5;
   vec3 R=reflect(ray,normalize(vec3(rough*g2*1.4,1.,rough*g2*1.4)));R.y=max(R.y*(1.+g1*mix(.55,.22,pool*wet)),.012);
   float edge=.64-.25*night*step(.01,power)+.31*night*step(power,.0),k=(.16+.84*pow(1.-abs(ray.y),2.5))*mix(.22+.5*pool,.45+.55*pool,wet)*shine*road*(1.-smoothstep(60.,85.,depth));
   c=c*(1.-.45*k)+mirror(world,R,edge)*k*1.15;
  }
 }
#endif
 vec3 haze=mix(vec3(1.,.56,.46),vec3(.29,.21,.55),night);
 haze=mix(haze,vec3(.20,.21,.40),wet*.55)+bolt*vec3(.22,.25,.34);
 gl_FragColor=vec4(mix(c,haze,fog*(.85+.1*wet)),1.-exp(-depth*.05));
}`;
const skyVS=`attribute vec2 pos;varying vec2 uv;
void main(){uv=pos;gl_Position=vec4(pos,.9999,1.);}`;
const skyFS=`
precision highp float;
uniform vec3 right,up,forward;
uniform vec2 scale;
varying vec2 uv;
uniform float night,wet,bolt,clock;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float puff(vec2 p){return noise(p)*.52+noise(p*2.1+4.)*.27+noise(p*4.3+9.)*.14+noise(p*9.+2.)*.07;}
void main(){
 vec3 ray=normalize(forward+right*uv.x/scale.x+up*uv.y/scale.y);
 float h=ray.y;
 vec3 col=mix(vec3(1.,.76,.39),vec3(1.,.35,.28),smoothstep(-.07,.25,h));
 col=mix(col,vec3(.51,.12,.41),smoothstep(.23,.82,h));
 float sun=distance(ray,normalize(vec3(.041,.16,1.)));
 col+=vec3(.25,.3,.11)*exp(-sun*7.);
 if(sun<.095)col=vec3(1.,.985,.69);
 float a=ray.x+ray.z*.25;
 col=mix(col,vec3(.12,.21,.50),smoothstep(.32,.86,h));
 col+=vec3(.31,.155,.035)*exp(-sun*4.);
 if(h<.04)col=mix(col,vec3(1.,.64,.51),.25);
 // Banks of cloud, lit from the side the sun is on and shaded in three flat tones.
 vec2 sky=vec2(ray.x,ray.z)/(max(h,0.)+.16)*vec2(1.5,2.3)+vec2(clock*.012,0.);
 float n=puff(sky),lit=clamp((n-puff(sky+vec2(.04,.34)))*5.+.5,0.,1.);lit=floor(lit*3.+.5)/3.;
 float veil=smoothstep(.02,.13,h)*(1.-smoothstep(.62,.95,h)),cover=smoothstep(.50-.10*wet,.545-.08*wet,n)*veil;
 float cloud=n*4.4-1.35;
 col=mix(col,mix(vec3(.80,.27,.42),vec3(1.,.84,.62),lit),cover*.86);
 col+=vec3(.5,.25,.08)*cover*exp(-sun*5.);
 if(h>.26&&length(fract(gl_FragCoord.xy/5.)-.5)<min(.31,h*.45))col*=.94;
 if(night>0.){
  vec3 dusk=mix(vec3(.74,.25,.47),vec3(.09,.085,.28),smoothstep(-.04,.37,h));
  dusk+=vec3(.23,.3,.42)*exp(-sun*8.);
  if(sun<.063)dusk=vec3(.94,.97,1.);
  dusk=mix(dusk,mix(vec3(.13,.09,.30),vec3(.42,.34,.66),lit),cover*.8);dusk+=vec3(.18,.2,.3)*cover*exp(-sun*6.);
  // Stars, thinning out toward the glow on the horizon.
  vec2 cell=vec2(atan(ray.x,ray.z)*38.,h*46.);
  vec2 id=floor(cell);
  float r=fract(sin(dot(id,vec2(12.9,78.2)))*4375.5);
  float star=smoothstep(.11,.02,length(fract(cell)-.5))*step(.93,r)*smoothstep(.12,.5,h);
  dusk+=star*vec3(.85,.9,1.)*(1.-wet)*(1.-cover);
  col=mix(col,dusk,night);
 }
 if(wet>0.){
  vec3 murk=mix(vec3(.30,.22,.46),vec3(.10,.11,.25),smoothstep(0.,.5,h));murk=mix(murk*.62,murk*1.5+.03,lit*.7+.3*smoothstep(.35,.7,n));
  col=mix(col,murk,wet*.82);
 }
 col+=bolt*vec3(.45,.48,.62)*(.35+.65*smoothstep(-.4,1.3,cloud));
 gl_FragColor=vec4(col,1.);
}`;
const glowVS=`
attribute vec3 pos,tint;attribute vec2 uv;attribute float kind;
uniform vec3 eye,right,up,forward;uniform vec2 scale;
varying vec2 q;varying vec3 c;varying float k,depth;
void main(){vec3 d=pos-eye;depth=dot(d,forward);q=uv;c=tint;k=kind;
 gl_Position=vec4(dot(d,right)*scale.x,dot(d,up)*scale.y,depth*1.0007-.21,depth);}`;
const glowFS=`
precision mediump float;
varying vec2 q;varying vec3 c;varying float k,depth;
void main(){
 float a;
 if(k<.5){float r=max(0.,1.-length(q));a=r*r*(.55+.9*r*r);}
 else{float e=1.-abs(q.x);a=e*e*(3.-2.*e)*(1.-q.y*.72);}
 gl_FragColor=vec4(c*a*(1.-smoothstep(60.,240.,depth)*.6),1.);
}`;
// The print pass: glow, halftone shadows, and color plates that slip a little at speed.
const postVS=`attribute vec2 pos;varying vec2 uv;void main(){uv=pos*.5+.5;gl_Position=vec4(pos,0.,1.);}`;
const brightFS=`
precision highp float;
varying vec2 uv;uniform sampler2D tex;uniform vec2 px;
void main(){vec3 c=(texture2D(tex,uv+px*vec2(-1.,-1.)).rgb+texture2D(tex,uv+px*vec2(1.,-1.)).rgb+texture2D(tex,uv+px*vec2(-1.,1.)).rgb+texture2D(tex,uv+px).rgb)*.25;
 float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.72,1.,l),1.);}`;
const blurFS=`
precision highp float;
varying vec2 uv;uniform sampler2D tex;uniform vec2 px;
void main(){gl_FragColor=vec4(texture2D(tex,uv).rgb*.227+(texture2D(tex,uv+px*1.385).rgb+texture2D(tex,uv-px*1.385).rgb)*.316+(texture2D(tex,uv+px*3.231).rgb+texture2D(tex,uv-px*3.231).rgb)*.0705,1.);}`;
// Shafts of light, smeared outward from the sun.
const raysFS=`
precision highp float;
varying vec2 uv;uniform sampler2D tex;uniform vec2 sun;uniform float speed;
void main(){
 vec3 c=texture2D(tex,uv).rgb,s=vec3(0.);vec2 d=(sun-uv)/20.,q=uv;float w=1.;
 for(int i=0;i<18;i++){q+=d;vec2 o=q-sun;s+=texture2D(tex,clamp(q,.002,.998)).rgb*w*(1.-smoothstep(.02,.5,length(o)));w*=.955;}
 gl_FragColor=vec4(c+s*speed*.036*(1.-smoothstep(.2,1.25,length(uv-sun))),1.);
}`;
const copyFS=`
precision highp float;
varying vec2 uv;uniform sampler2D tex;uniform vec2 px;
void main(){gl_FragColor=vec4((texture2D(tex,uv+px*vec2(-1.,-1.)).rgb+texture2D(tex,uv+px*vec2(1.,-1.)).rgb+texture2D(tex,uv+px*vec2(-1.,1.)).rgb+texture2D(tex,uv+px).rgb)*.25,1.);}`;
const printFS=`
precision highp float;
varying vec2 uv;
uniform sampler2D tex,soft,wide;
uniform vec2 px;
uniform float speed,hit,night,dots,comic,focus,lens,clock;
void main(){
 vec2 c=uv-.5;float r=dot(c,c);
 vec2 slip=normalize(c+1e-4)*px*(.35+r*3.+speed*r*13.+hit*7.)*comic;
 vec3 col=vec3(texture2D(tex,uv+slip).r,texture2D(tex,uv).g,texture2D(tex,uv-slip).b);
 if(lens>0.){
  // A real lens: sharp at the focus distance, soft in front and behind.
  float z=texture2D(tex,uv).a,far=smoothstep(.05,.34,abs(z-focus)*(z<focus?1.5:1.));
  col=mix(col,texture2D(wide,uv).rgb,far*lens);
 }
 if(speed>.02){vec3 s=vec3(0.);for(int i=1;i<5;i++)s+=texture2D(tex,uv-c*r*speed*.055*float(i)).rgb;col=mix(col,s*.25,clamp(r*3.4*speed,0.,.75));}
 col+=texture2D(soft,uv).rgb*(.42+.34*night);
 if(comic>0.){
  float l=dot(col,vec3(.3,.55,.15));
  vec2 g=mat2(.79,-.61,.61,.79)*gl_FragCoord.xy/(4.6*dots);
  float dot1=length(fract(g)-.5),shade=1.-smoothstep(.05,.42,l);
  col*=1.-.26*comic*shade*(1.-smoothstep(shade*.52-.1,shade*.52+.06,dot1));
 }
 float l=dot(col,vec3(.3,.55,.15));
 col=mix(vec3(l),col,1.12);col=mix(col,col*col*(3.-2.*col),.34);
 col*=1.-.42*smoothstep(.16,.62,r);
 if(lens>0.)col+=(fract(sin(dot(gl_FragCoord.xy+floor(clock*18.)*7.,vec2(12.9898,78.233)))*43758.5453)-.5)*.03;
 if(hit>.5)col=mix(vec3(.07,.03,.16),mix(vec3(1.,.82,.16),vec3(1.),step(.72,l)),step(.34,l));
 gl_FragColor=vec4(col,1.);
}`;
const plainFS=`
precision highp float;
varying vec2 uv;uniform sampler2D tex;
void main(){vec3 c=texture2D(tex,uv).rgb;gl_FragColor=vec4(mix(c,c*c*(3.-2.*c),.2),1.);}`;
let comicLook=true;
try{comicLook=localStorage.skyhookLook!=='plain'}catch{}
const dark=0x201a38,navy=0x332950,light=0xffeece,lemon=0xffbf14,aqua=0x2effdf,scarlet=0xff4326;
// Retain one interleaved buffer for moving geometry to avoid per-frame allocations.
let stream=new Float32Array(1<<19),used=0,base=null;
function vertex(x,y,z,r,g,b,m){
 if(used+7>stream.length){
  const next=new Float32Array(stream.length*2);next.set(stream);stream=next;
 }
 stream[used++]=x;stream[used++]=y;stream[used++]=z;stream[used++]=r;stream[used++]=g;stream[used++]=b;stream[used++]=m;
}
const circle=Array.from({length:17},(_,n)=>Array.from({length:n+1},(_,j)=>[cos(TAU*j/(n||1)),sin(TAU*j/(n||1))]));
function add(x,y,z,c,k,m){
 if(base){
  const q=base;
  if(q.bend){
   let v=y-1.02;
   const dz=z*q.bc+v*q.bs;
   y=v*q.bc-z*q.bs+1.02;
   z=dz;
  }
  if(q.twist){
   const f=x*q.tc+z*q.ts;
   z=z*q.tc-x*q.ts;x=f;
  }
  const xx=(x*q.c+z*q.s)*q.size,zz=(z*q.c-x*q.s)*q.size;
  x=q.x+xx;y=q.y+y*q.size;z=q.z+zz;
 }
 vertex(x,y,z,((c>>16)&255)*k/255,((c>>8)&255)*k/255,(c&255)*k/255,m);
}
function tri(a,b,c,col,k=1,m=0){
 add(a[0],a[1],a[2],col,k,m);add(b[0],b[1],b[2],col,k,m);add(c[0],c[1],c[2],col,k,m);
}
function face(a,b,c,d,col,k=1,m=0){tri(a,b,c,col,k,m);tri(a,c,d,col,k,m)}
function flat(x,y,z,w,d,c,m=0){
 const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2;
 face([a,y,l],[b,y,l],[b,y,r],[a,y,r],c,1,m);
}
function box(x,y,z,w,h,d,c,m=0){
 const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,a=z-d*.5,f=z+d*.5;
 const p=[l,b,a],q=[r,b,a],u=[r,b,f],v=[l,b,f],P=[l,t,a],Q=[r,t,a],U=[r,t,f],V=[l,t,f];
 const side=m===1?2:m;
 face(p,q,Q,P,c,.85,m);face(q,u,U,Q,c,.64,side);face(u,v,V,U,c,1,m);face(v,p,P,V,c,.98,side);
 face(P,Q,U,V,c,1.13,m===1?4:m);if(m!==1)face(p,q,u,v,c,.54);
}
function tube(a,b,r,s,col,n=7){
 let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=hypot(x,y,z)||1;
 x/=len;y/=len;z/=len;
 let u=hypot(x,z),dx=u?z/u:1,dz=u?-x/u:0;
 const ex=y*dz,ey=z*dx-x*dz,ez=-y*dx;
 let prev,next;
 for(let j=0;j<=n;j++){
  const h=circle[n][j][0],v=circle[n][j][1],xx=h*dx+v*ex,yy=v*ey,zz=h*dz+v*ez;
  const A=[a[0]+xx*r,a[1]+yy*r,a[2]+zz*r],B=[b[0]+xx*s,b[1]+yy*s,b[2]+zz*s];
  if(j){
   face(prev,A,B,next,col,.84+.18*xx+.17*yy+.11*zz);
   tri(a,prev,A,col,.82);tri(b,B,next,col,1.04);
  }
  prev=A;next=B;
 }
}
function oval(x,y,z,w,h,d,col,n=8){
 const levels=[[-1,0],[-.6,.83],[.15,1],[.77,.67],[1,0]];
 let ring;
 for(let i=0;i<levels.length;i++){
  const [v,r]=levels[i],row=[];
  for(let j=0;j<=n;j++){
   const l=circle[n][j][0],f=circle[n][j][1];row.push([x+w*r*l,y+v*h,z+d*r*f]);
   if(i&&j)face(ring[j-1],ring[j],row[j],row[j-1],col,.86+.19*l+.09*f+.19*v);
  }
  ring=row;
 }
}
function lamp(x,z,dir){
 box(x,2.1,z,.13,4.2,.13,dark);box(x,.4,z,.3,.8,.3,navy);
 box(x+dir*.54,4.2,z,1.3,.12,.21,dark);box(x+dir,4.14,z,.7,.17,.32,light,6);
}
function tree(x,z,n){
 box(x,.87,z,.29,1.78,.32,0x653545);
 oval(x,2.42,z,1.22,1.5,1.2,n%2?0x287472:0x21615b,6);
 oval(x+.1,3.26,z,.96,1.16,.99,n%2?0x61ab75:0x55a889,6);
}
function car(x,z,yaw,col,braking=false){
 base={x,y:0,z,size:1,c:cos(yaw),s:sin(yaw)};
 flat(0,.016,0,1.94,4.04,0x29203b);
 box(0,.45,0,1.71,.22,3.95,0x312741);box(0,.69,0,1.68,.52,3.9,col);box(0,1.18,-.15,1.5,.62,2.18,0x353351);
 box(0,1.56,-.15,1.55,.16,2.27,col);
 for(let side of [-1,1]){
  box(side*.77,1.19,-.32,.08,.7,.12,col);
  box(side*.57,.72,1.96,.38,.21,.08,light);box(side*.56,.68,-1.95,.39,.23,.08,braking?0xff6644:0xc21a2a);
  box(side*.89,1.08,.67,.24,.105,.15,col);
  box(side*.846,.78,-.51,.03,.049,.25,light);
  for(let a of [-1.16,1.16])tube([side*.77,.39,a],[side*.92,.39,a],.36,.36,dark,8);
 }
 box(0,.61,-1.97,.5,.17,.047,light);box(0,.6,1.97,.72,.21,.046,dark);if(col===lemon)box(0,1.73,0,.58,.22,.32,light);
 base=null;
}
function getawayCar(e,t){
 car(e.x,e.z,e.yaw,e.flash>0?light:0x2a2440,e.stun>0);
 base={x:e.x,y:0,z:e.z,size:1,c:cos(e.yaw),s:sin(e.yaw)};
 box(0,.72,0,1.72,.13,3.94,scarlet);box(0,1.66,-.15,.42,.07,2.3,scarlet);
 box(0,1.14,-1.86,1.7,.09,.42,dark);for(const s of [-1,1])box(s*.7,.98,-1.84,.09,.3,.2,dark);
 // Loot spilling out of the trunk.
 for(let i=0;i<3;i++)oval(-.45+i*.45,1.12+.05*sin(t*9+i),-1.5,.27,.25,.27,[0xe7c46a,0xcaa14c,0xf4dc93][i],5);
 base=null;
}
function droneMesh(e,t){
 const col=e.flash>0?light:0x3c3263,b=.12*sin(t*3+e.id);
 base={x:e.x,y:e.y+b,z:e.z,size:e.hp>3?1.35:1.1,c:cos(e.yaw),s:sin(e.yaw)};
 oval(0,0,0,.56,.3,.62,col,8);oval(0,.16,-.05,.36,.2,.38,navy,7);
 oval(0,-.02,.5,.2,.18,.16,e.wind>0?light:scarlet,7);
 box(0,-.33,.12,.16,.14,.6,dark);
 for(const s of [-1,1])for(const f of [-1,1]){
  tube([s*.3,.05,f*.3],[s*.86,.14,f*.76],.06,.05,dark,4);
  tube([s*.86,.16,f*.76],[s*.86,.2,f*.76],.4,.4,0x8f7fc4,8);
  const a=t*31*s+f,x=cos(a)*.42,z=sin(a)*.42;
  tube([s*.86-x,.25,f*.76-z],[s*.86+x,.25,f*.76+z],.035,.035,light,3);
 }
 for(const s of [-1,1])box(s*.54,.02,0,.05,.09,.5,scarlet);
 base=null;
}
function blockMesh(b){
 const {x,z,w,d,h,id}=b,r=seeded(31+id*7493),district=zone(b);
 const walls=[[0xa95761,0x89618c,0xbd6260],[0x636599,0x805681,0x51629b],[0x6d4e78,0x745992,0xb36161]];
 const wall=walls[district][id%3],trim=[0xff8f31,0x49e1de,0xff5875][district];
 box(x,.028,z,20.85,.09,20.85,0xb9898e);
 if(!b.park){
  box(x,h/2,z,w*2,h,d*2,wall,1);storefront(b,trim);
  for(const y of [3.36,h-.37,h-.08]){
   box(x,y,z,w*2+.16,.21,d*2+.16,y===3.36?trim:dark,y===3.36?6:0);
  }
  flat(x,h+.029,z,2*w-.3,2*d-.3,0x715779,4);
  for(const a of [-1,1])for(const k of [-1,1]){
   box(x+a*(w-.26),h/2,z+k*(d-.12),.52,h,.35,navy);
  }
  for(let j=-1;j<=1;j++){
   const u=x+j*5.5;
   box(u,2.68,z-d-.37,4.5,.23,.76,j===0?light:trim,6);
   box(u,2.68,z+d+.37,4.5,.23,.76,j===0?light:trim,6);
  }
  if(id%3===0){
   const X=x+w-2.6,Z=z+d-2.6;
   for(let k of [-1,1])for(let f of [-1,1])box(X+k*1.05,h+1.25,Z+f*1.05,.16,2.5,.16,dark);
   tube([X,h+2,Z],[X,h+5.55,Z],1.87,1.87,0x824357,10);
   tube([X,h+5.55,Z],[X,h+6.84,Z],2.1,.03,navy,10);
   for(const y of [2.3,4.8])tube([X,h+y,Z],[X,h+y+.14,Z],1.93,1.93,dark,10);
  }else if(id%3===1){
   box(x-w+2,h+.82,z+d-2,3,1.62,3,navy);
   box(x-w+2,h+4,z+d-2,.13,6,.13,dark);
   box(x-w+2,h+7,z+d-2,.21,.28,.21,scarlet,6);
  }
  for(let k=0;k<3;k++){
   const v=z-5+4*k;
   box(x-w+1.3,h+.43,v,1.7,.83,1.56,0x4c4763);box(x-w+1.3,h+.87,v,1.28,.08,1.13,dark);
  }
  if(id%2===0){
   for(let l=5.1;l<h-1;l+=4.64){
    box(x+w+.45,l,z,1.03,.16,4.4,dark);
    box(x+w+.96,l+.9,z,.1,.12,4.4,dark);
    for(const v of [-2,0,2])box(x+w+.96,l+.46,z+v,.08,.95,.1,dark);
   }
  }
 }else{
  flat(x,.09,z,19.9,19.9,0x438268);
  flat(x,.1,z,20,2,0xedb47d);flat(x,.11,z,2,20,0xedb47d);
  for(let a of [-6,-3,3,6])for(let v of [-6,6])tree(x+a,z+v,id+a);
 }
 if(!b.park)neon(b,trim);
 streetSignal(b,true,0);lamp(x-10.23,z-8.47,-1);lamp(x+10.23,z+8.47,1);
 if(id%3!==1)tree(x-10.23,z+5,id);
 if(id%2===1)tree(x+10.23,z-5,id);
 if(r()<.74)car(x-11.64,z+1,PI,[0xf45d53,lemon,0x219891][id%3]);
 if(r()<.5)car(x+11.64,z+3,0,id%2?0x5a79be:light);
}
// Vertical signs up the corners, billboards on the roofs, and bulbs strung over the side streets.
function neon(b,trim){
 const {x,z,w,d,h,id}=b,c2=[0xff5fa8,0x4be8ff,0xffc93a,0x9b7bff][id%4],k=id%2?1:-1;
 if(h>15&&id%5!==0){
  const X=x+k*(w-1.1),Z=z-d-.75,top=min(h-1.5,16);
  box(X,(top+6)/2,Z,1.3,top-5.4,.34,navy);
  for(let y=6.3,i=0;y<top-.6;y+=1.35,i++){
   const g=(id*7+i*5)%4;
   if(g===0)box(X,y,Z-.19,.8,.8,.06,c2,6);
   else if(g===1){box(X,y+.28,Z-.19,.82,.15,.06,c2,6);box(X,y-.28,Z-.19,.82,.15,.06,c2,6);box(X,y,Z-.19,.15,.7,.06,c2,6)}
   else if(g===2){box(X-.3,y,Z-.19,.15,.8,.06,c2,6);box(X+.3,y,Z-.19,.15,.8,.06,c2,6);box(X,y,Z-.19,.6,.15,.06,c2,6)}
   else tube([X,y,Z-.16],[X,y,Z-.22],.42,.42,c2,8);
  }
  for(const s of [-1,1])box(X+s*.62,(top+6)/2,Z-.02,.07,top-5.2,.42,trim,6);
 }
 if(id%4===2&&h<32){
  // A billboard: an original little poster in glowing blocks.
  const Y=h+4.1,Z=z-d+1.2;for(const s of [-1,1])box(x+s*3.2,h+1.3,Z+.3,.22,2.6,.22,dark);
  box(x,Y,Z,8.6,4.2,.3,navy);box(x,Y,Z-.17,8.1,3.7,.05,[0x5b2a7e,0x14586e,0x8c2f4a,0x26316f][(id>>2)%4],6);
  const A=(id>>2)%3;
  if(A===0){tube([x-1.6,Y-1.2,Z-.2],[x-1.6,Y-.2,Z-.2],.75,1.35,0xfff0c0,10);for(let i=0;i<4;i++)tube([x-2.4+i*.55,Y,Z-.3],[x-2.2+i*.55,Y+1.35,Z-.3],.07,.05,0xffd23a,4);for(let i=0;i<3;i++)box(x+1.9,Y+.9-i*.85,Z-.22,2.5-i*.5,.4,.05,0xffc93a,6)}
  else if(A===1){for(let i=0;i<9;i++){const v=.5+1.3*abs(sin(i*1.3+id));box(x-3.2+i*.8,Y-1.4+v,Z-.22,.5,v*2,.05,i%2?0x2effdf:0xff5fa8,6)}}
  else{tube([x-1.8,Y,Z-.18],[x-1.8,Y,Z-.24],1.3,1.3,0xffc93a,16);tube([x-1.2,Y+.3,Z-.25],[x-1.2,Y+.3,Z-.3],1.05,1.05,0x26316f,16);for(let i=0;i<3;i++)box(x+1.8,Y+.8-i*.8,Z-.22,2.8,.35,.05,0xfff0c0,6)}
 }
 if(zone(b)===1||id%7===3)for(const v of [-4,4]){
  let q=null;
  for(let i=0;i<=10;i++){const u=i/10,o=[x+w+u*(30-2*w)*.98,6.6-1.1*sin(u*PI),z+v];if(q)tube(q,o,.025,.025,dark,3);if(i%1===0&&i&&i<10)box(o[0],o[1]-.13,o[2],.17,.2,.17,[0xffc27a,0xff8f6a,0xffe39a][i%3],6);q=o}
 }
}
function outskirts(){
 flat(0,-.01,0,252,252,0x534969,3);
 flat(0,-2,0,680,680,0x457298,5);
 const r=seeded(598);
 for(let i=-14;i<=14;i++)for(const k of [-1,1]){
  const w=6+r()*7,h=9+r()*54;
  box(i*14,h/2-2,174*k,w,h,w,0x8d5985,1);
  box(174*k,h/2-2,i*14,w,h,w,0x965778,1);
 }
 for(let k of [-1,1]){
  for(let i=-118;i<=118;i+=4){
   box(i,.52,121*k,.2,1,.22,dark);box(121*k,.52,i,.2,1,.22,dark);
  }
  box(0,1.05,121*k,242,.12,.14,dark);box(121*k,1.05,0,.14,.12,242,dark);
 }
 for(let z of [-80,80]){
  for(let x of [-146,-141])box(x,17,z,1.9,39,2.6,0xad4d53);
  box(-143.5,32,z,6,.7,1.9,0xcd5b57);
 }
 box(-143.5,7,0,9,2,340,0x6c4262);
 for(let z=-152;z<152;z+=8){
  let y=9+25*(1-cos(z*PI/80))*.5;
  box(-141,(y+7)/2,z,.19,y-7,.19,dark);
  tube([-141,y,z],[-141,9+25*(1-cos((z+8)*PI/80))*.5,z+8],.32,.32,0xad4d53,4);
 }
}
let stageLamp=null;
function castShadow(start,y){
 const stop=used;
 if(stageLamp){
  const [a,b,c]=stageLamp;
  for(let i=start;i<stop;i+=7){const h=min(stream[i+1],b-.35),k=min(4,(b-y)/(b-h));vertex(a+(stream[i]-a)*k,y+.012,c+(stream[i+2]-c)*k,.07,.045,.11,0)}
  return;
 }
 for(let i=start;i<stop;i+=7){
  const h=max(0,stream[i+1]-y);
  vertex(stream[i]-.22*h,y+.016,stream[i+2]-.86*h,.16,.125,.23,0);
 }
}
function joint(start,end,l1,l2,dx,dy,dz){
 // Analytic two-link joint in a plane defined by the target and bend direction.
 const x=end[0]-start[0],y=end[1]-start[1],z=end[2]-start[2];
 const len=max(.001,hypot(x,y,z)),d=clip(len,abs(l1-l2)+.001,l1+l2-.001);
 const u=x/len,v=y/len,w=z/len,along=(l1*l1-l2*l2+d*d)/(2*d);
 const dot=u*dx+v*dy+w*dz;
 dx-=dot*u;dy-=dot*v;dz-=dot*w;
 const k=sqrt(max(0,l1*l1-along*along))/(hypot(dx,dy,dz)||1);
 end[0]=start[0]+u*d;end[1]=start[1]+v*d;end[2]=start[2]+w*d;
 return [start[0]+u*along+k*dx,start[1]+v*along+k*dy,start[2]+w*along+k*dz];
}
function avatar(p,hero,t){
 const jacket=p.kit?.coat||lemon,trim=p.kit?.trim||aqua,scarf=p.kit?.scarf||scarlet;
 const bossColor={Rivet:0xf35616,Sideband:0x149594,Crown:0x6526a4,Conductor:0x2c313d}[p.boss];
 const plain=!!p.kit?.plain;
 const heavy=!!p.heavy,col=p.flash>0?light:hero?jacket:bossColor|| (p.guard||p.type==='bulwark'?0x3f6fc4:p.bomber?0x8fa32c:heavy?0x994ad7:p.gunner?0x14a3b5:0xe73b52);
 const size=heavy?1.21:1,step=sin(p.stride)*min(1,p.walk/4),air=!p.ground;
 const flip=p.flip>0,ev=p.evade>0&&!flip,climb=hero&&p.wall,att=p.attack>0;
 const phase=att?1-p.attack/(p.span||.29):0;
 const impact=hero?.135/(p.span||.33):.18;
 const strike=att?sin(PI*.5*clip(phase/impact,0,1))*cos(PI*.5*max(0,(phase-impact)/(1-impact))):0;
 const twistSide=p.combo===1?-1:1,evPhase=ev?sin(PI*p.evade/.26):0,fall=clip((p.fall||0)*2.6,0,1);
 const sizeNow=size*(p.fall?clip((1.02-p.fall)*4.8,0,1):1);
 const speed=min(1,p.walk/7),landing=p.land>0?sin(PI*p.land/.27):0;
 const bend=flip?TAU*(1-p.flip/.55):fall?-fall*1.565:ev?evPhase*1.16:p.dive?.84:climb?.14:p.rope?p.rope.fixed?-.3:-.85*p.rope.a+.06:p.flash>0?-.22:att?strike*.28:speed*.23+.03;
 const yaw=ev?p.roll:p.yaw+(p.combo===2&&att?strike*.54:0);
 const start=used;
 base={x:p.x,y:p.y-.74*fall,z:p.z,size:sizeNow,s:sin(yaw),c:cos(yaw),bend,bs:sin(bend),bc:cos(bend)};
 const ground=level(p);
 const duck=-.44*evPhase-.24*landing-(p.wind>0?.12:0);
 const bob=duck+.067*(abs(step)-.45)*speed+.017*sin(t*4);
 const swingBeat=p.rope?clip(p.rope.a*1.5,-1,1):0;
 for(let side of [-1,1]){
  let swing=step*side,kick=side===1&&(p.dive||att&&p.combo===2);
  let hip=[side*.155,.94+bob,0],knee=[side*.23,.55+bob+.14*max(0,swing),.17+.28*swing];
  let foot=[side*(.226-speed*.05),.141+max(0,cos(p.stride)*side)*speed*.31,.43*swing+side*.076];
  if(!hero&&att)foot[2]+=side*strike*.19;
  if(landing>0)foot[0]+=side*.12*landing;
  if(air){
   knee=[side*.23,.72+side*.15,.19+side*.21];foot=[side*.26,.43+side*.15,-.26+side*.32];
  }
  if(p.rope){foot=[side*.23,.34+.08*swingBeat+side*.16,-.27+side*.37-.21*swingBeat]}
  if(flip){knee=[side*.22,1.02,.36];foot=[side*.2,.66,.3]}
  if(climb){knee=[side*.29,.72+.18*swing,.2];foot=[side*.26,.35+.22*swing,.18]}
  if(kick){const k=p.dive?1:strike;foot=[.17,lerp(.15,p.dive?.34:1.02,k),lerp(.08,.98,k)]}
  if(ev){knee=[side*.41,.42,.21];foot=[side*.61,.13,0]}
  if(p.sit){knee=[side*.24,.98,.45];foot=[side*.24,.52,.5]}
  knee=joint(hip,foot,.476,.47,side*.21,.13,1);
  tube(hip,knee,.176,.158,navy);tube(knee,foot,.141,.109,dark);
  oval(...knee,.155,.153,.15,0x514567,6);
  const [x,y,z]=foot;
  tube([x,y+.014,z],[lerp(x,knee[0],.32),lerp(y,knee[1],.32),lerp(z,knee[2],.32)],.122,.135,hero?0x52496f:navy,6);
  box(knee[0],knee[1],knee[2]+.123,.18,.157,.063,dark);
  box(x,y,z+.054,.236,.19,.363,hero?jacket:0x4b3c58);
  oval(x,y-.026,z+.173,.124,.082,.126,hero?light:navy,6);
  box(x,y+.008,z-.131,.23,.088,.042,hero?light:navy);
  box(x,y-.079,z+.062,.26,.072,.428,hero?light:dark);
  box(x,y+.07,z+.07,.25,.052,.11,dark);
 }
 base.y+=bob*size;
 const spin=att?-.65*twistSide*strike:step*.26+(p.wind>0?.39:0);
 base.twist=true;base.ts=sin(spin);base.tc=cos(spin);
 tube([0,.86,0],[0,1.12,0],.293,.333,navy);
 tube([0,1.02,0],[0,1.53,.04],.326,.395,col,8);
 tube([0,.975,0],[0,1.079,0],.343,.342,dark);
 box(0,1.05,.325,.15,.102,.052,light);
 box(0,1.32,.36,.038,.43,.05,dark);
 if(plain){box(0,1.2,-.36,.5,.52,.24,0x2f8f86);box(0,1.3,-.49,.4,.05,.03,light);tube([.3,1.56,.1],[-.3,1.1,.33],.045,.045,0x1f5f5a,5);oval(0,1.62,-.1,.3,.13,.24,col,8)}
 else if(hero){
  box(0,1.324,-.317,.43,.50,.166,dark);box(0,1.325,-.407,.341,.396,.026,navy);
  tri([.063,1.5,-.426],[-.121,1.30,-.426],[.026,1.30,-.426],trim);
  tri([.121,1.36,-.427],[-.016,1.36,-.427],[-.066,1.165,-.427],trim);
  tube([0,1.56,0],[0,1.682,0],.35,.312,scarf);
  const len=.56+min(1.36,p.speed*.122)+.24*strike,wave=t*(6+min(10,p.speed));
  const drop=1.01-min(.92,p.speed*.11+strike*.55+evPhase*.8);
  for(let branch=0;branch<2;branch++){
   let prev=[-.13,1.617,-.23];
   for(let k=1;k<=7;k++){
    let f=k/7,next=[-.14-.5*f-.17*f*sin(wave-5*f)-branch*.23*f,1.62+.14*f*sin(wave-f*4)-drop*f*f+branch*.14*f,-.23-f*len*(branch?.71:1)];
    const plus=v=>[v[0]+.14,v[1]+.072,v[2]];
    face(prev,plus(prev),plus(next),next,scarf,k%2?.99:.88);prev=next;
   }
  }
 }
 const lean=att?.083*strike:.06,torso={ts:base.ts,tc:base.tc};
 if(p.look)Object.assign(base,{ts:sin(p.look),tc:cos(p.look)});
 if(hero&&!plain){
  for(const side of [-1,1]){
   tube([side*.24,1.55,-.24],[side*.235,1.112,-.261],.05,.047,dark,5);
   tube([side*.24,1.55,-.24],[side*.278,1.53,.268],.05,.05,dark,5);
   tube([side*.278,1.53,.268],[side*.179,1.065,.286],.05,.05,navy,5);
  }
 }
 if(plain){
  headOf(cast.Sam,t,p);
 }else oval(0,1.907,lean,.356,.383,.34,hero?col:dark,10);
 if(hero&&!plain){
  for(const s of [-1,1]){
   box(s*.339,1.88,lean,.062,.23,.216,navy);
   box(s*.376,1.88,lean,.032,.143,.117,trim);
   box(s*.254,1.01,-.175,.16,.214,.195,dark);
   box(s*.254,1.043,-.276,.13,.053,.024,0xa48651);
  }
  const crest=[[0,2.27,lean+.07],[0,2.206,lean-.208],[0,1.96,lean-.34],[0,1.718,lean-.283]];
  for(let j=1;j<crest.length;j++)tube(crest[j-1],crest[j],.024,.023,trim,4);
 }
 if(!hero){
  if(heavy){box(0,1.362,.346,.65,.43,.19,navy);box(0,1.363,.453,.47,.077,.042,col)}
  if(p.bomber){oval(0,1.3,-.42,.3,.36,.24,0x4d5a1c,7);for(const s of [-1,1])oval(s*.2,1.06,.35,.09,.1,.09,0xff7a22,5)}
  else if(p.gunner){tube([-.25,1.576,.279],[.286,1.06,.272],.067,.064,dark,6)}
  if(p.boss!=='Conductor'){tube([0,1.99,lean],[0,2.205,lean],.386,.296,col);box(0,1.996,lean+.23,.72,.087,.43,col)}
  if(heavy&&!p.boss)box(0,2.04,.013,.89,.115,.35,0xa477e6);
 }
 if(p.boss!=='Conductor'&&!plain){oval(0,1.864,lean+.15,.303,.293,.271,dark,9);box(0,1.919,lean+.384,.426,.113,.091,hero?trim:0xff8552)}
 if(p.boss==='Rivet'){
  box(0,1.91,.456,.66,.56,.13,col);box(0,1.97,.53,.55,.16,.04,dark);
  box(0,1.96,.56,.46,.046,.03,lemon);
  for(const s of [-1,1])box(s*.39,1.49,0,.38,.31,.62,col);
 }else if(p.boss==='Sideband'){
  oval(0,2.145,.03,.424,.202,.416,light,9);
  for(const s of [-1,1])box(s*.344,1.958,.07,.139,.505,.52,light);
  box(0,1.925,.506,.627,.142,.051,aqua);
 }else if(p.boss==='Crown'){
  box(0,1.893,.471,.58,.435,.123,dark);
  box(0,2.082,.393,.717,.083,.36,lemon);
  for(const s of [-1,0,1]){
   tube([s*.262,2.12,.429],[s*.342,2.57-.158*abs(s),.455],.137,.009,lemon,4);
   if(s){box(s*.126,1.91,.54,.049,.25,.04,0xf467ff);box(s*.446,1.54,.09,.323,.115,.526,lemon)}
  }
 }else if(p.boss==='Conductor'){
  // White mask scored like a stave, tailcoat, and a coil turning behind his head.
  oval(0,1.93,.17,.3,.36,.27,0xf6f2ff,9);
  for(let i=-2;i<=2;i++)box(0,1.93+i*.088,.45,.4-.05*abs(i),.02,.03,0xb8ff2e,6);
  for(const s of [-1,1]){
   box(s*.3,1.66,.08,.16,.34,.4,0x171a24);
   tri([s*.05,1.02,-.3],[s*.36,1.02,-.26],[s*.3,.2,-.62-.12*step*s],0x20242f);tri([s*.36,1.02,-.26],[s*.4,1,.05],[s*.3,.2,-.62-.12*step*s],0x2c313d);
  }
  box(0,1.4,.37,.2,.36,.04,0xf6f2ff);
  for(let j=0;j<12;j++){
   const a=j*TAU/12+t*1.5,b=a+TAU/12*.72;
   tube([cos(a)*.74,2+sin(a)*.74,-.26],[cos(b)*.74,2+sin(b)*.74,-.26],.05,.05,j%3?0x8d93a8:0xc8ff3a,4);
  }
 }
 Object.assign(base,torso);
 for(let side of [-1,1]){
  let move=-step*side,hit=side===(p.combo===1?-1:1)&&att&&p.combo!==2;
  const shoulder=[side*.361,1.47,.014];
  let elbow=[side*.481,1.18,.04+move*.26],hand=[side*.46,1.02,.19+move*.48];
  if(!hero){hand=[side*.36,1.47,.53];elbow=[side*.55,1.18,.28]}
  if(air){elbow=[side*.7,1.40,-.14];hand=[side*.91,1.43,-.28]}
  if(p.rope&&side===1){elbow=[side*.48,1.788,.11];hand=[side*.56,2.108,.24]}
  if(climb){elbow=[side*.53,1.54+move*.16,.16];hand=[side*.415,1.76+move*.27,.31]}
  if(p.lift){elbow=[side*.52,1.82,.02];hand=[side*.4,2.32,.05]}
  if(ev&&!p.lift)hand=[side*.23,1.46,.42];
  if(flip)hand=[side*.2,1.05,.42];
  if(p.wind>0){elbow=[side*.56,1.51,-.23];hand=[side*.49,1.77,-.31]}
  if(p.cast>0){const k=sin(p.cast*9);elbow=[side*.6,1.7,.1];hand=[side*(.62+.1*k),2.14+.16*k*side,.3]}
  if(p.guard&&side===-1){elbow=[-.42,1.2,.3];hand=[-.3,1.24,.56]}
  if(hit){hand=[side*.073,1.46,.3+.76*strike]}
  if(p.boss==='Conductor'&&side===1){
   const v=p.cast>0?[.1,.62,.1]:[.04,.16,.5];tube(hand,[hand[0]+v[0],hand[1]+v[1],hand[2]+v[2]],.035,.014,light,4);
  }
  if(p.bomber&&side===1){hand=p.wind>0?[.3,2.02,-.1]:[.36,1.2,.34];oval(hand[0],hand[1]+.17,hand[2],.17,.17,.17,p.wind>0&&sin(t*30)>0?light:0x23222e,7)}
  else if(p.gunner&&side===1){
   hand=[.25,1.36,p.wind>0?.79:.54];box(.25,1.431,hand[2]+.16,.164,.191,.485,navy);
   box(.25,1.434,hand[2]+.43,.096,.117,.14,scarlet);
  }
  if(p.fall)hand=[side*.79,1.15,.1];
  if(p.gest){const q=p.gest[side<0?'l':'r'];if(q)hand=[...q]}
  elbow=joint(shoulder,hand,.418,.407,side*.65,-.94,-.73);
  tube(shoulder,elbow,heavy?.21:.16,.125,col);tube(elbow,hand,.132,.098,navy);
  oval(...shoulder,heavy?.26:.172,.17,.177,heavy&&!hero?0x5f416e:col,6);
  oval(...elbow,.136,.135,.131,navy,5);
  const sleeve=[lerp(hand[0],elbow[0],.4),lerp(hand[1],elbow[1],.4),lerp(hand[2],elbow[2],.4)];
  tube(sleeve,hand,.143,.105,p.counter>0?aqua:dark,6);
  if(p.guard&&side===-1){
   box(-.12,1.12,.72,1.06,1.5,.08,0x9fc0ea);box(-.12,1.55,.77,.8,.3,.03,0x1b2540);box(-.12,.95,.77,.9,.16,.03,lemon);
   for(const s of [-1,1])box(-.12+s*.51,1.12,.74,.08,1.5,.13,0x35507f);
  }
  oval(...hand,.135,.14,.164,(hit||p.wind>0)?0xff7746:dark,6);
  if(hero&&p.rope&&side===1){
   const q=used;add(...hand,0,1,0);p.grip=stream.slice(q,q+3);used=q;
  }
 }
 base=null;
 if(ground<=p.y+.05&&p.y-ground<4)castShadow(start,ground+.035);
}
function hoop(q,yaw,r,w,col,n=26,spin=0){
 const c=cos(yaw),s=sin(yaw);
 const v=j=>{const a=j*TAU/n+spin,x=cos(a)*r;return [q.x+x*c,q.y+sin(a)*r,q.z-x*s]};
 for(let j=0;j<n;j++)tube(v(j),v(j+1),w,w,col,4);
}
function combatFX(g){
 const p=g.p;
 for(const s of g.shots){
  const dy=s.dy||0;
  tube([s.x,s.y,s.z],[s.x-s.dx*.82,s.y-dy*.82,s.z-s.dz*.82],.105,.048,0xff3f23,5);
  oval(s.x,s.y,s.z,.159,.153,.148,0xfff498,5);
 }
 for(const e of g.enemies){
  if(e.bomber||e.boss==='Conductor'&&e.gunner)continue;
  if(e.leap){
   // Echo's landing spot, gold when a dodge will count.
   const q=e.leap.to,c=g.danger(e)?lemon:0xa06bff;
   if(!e.leap.retreat)for(let j=0;j<24;j++){
    const a=at(q,j*TAU/24,3.4,.16),b=at(q,(j+1)*TAU/24,3.4,.16);
    tube([a.x,a.y,a.z],[b.x,b.y,b.z],.07,.07,c,4);
   }
   tube([e.x,e.y+2,e.z],[lerp(e.leap.from.x,q.x,.6),q.y+24,lerp(e.leap.from.z,q.z,.6)],.04,.07,0xff8a1f,5);
   continue;
  }
  if(!(e.wind>0))continue;
  if(e.shield){
   for(let j=0;j<18;j++){
    const a=at(e,j*TAU/18,1.02,1.12),b=at(e,(j+1)*TAU/18,1.02,1.12);
    tube([a.x,a.y,a.z],[b.x,b.y,b.z],.082,.082,0xe094ff,4);
   }
  }
  if(e.drone){
   if(e.line)for(let d=.8;d<26;d+=1.1)tube([e.x+e.line.x*d,e.y+e.line.y*d,e.z+e.line.z*d],[e.x+e.line.x*(d+.6),e.y+e.line.y*(d+.6),e.z+e.line.z*(d+.6)],.027,.027,0xff3540,3);
  }else if(e.gunner){
   const cones=e.boss==='Crown'?[-.42,-.21,0,.21,.42]:e.boss?[-.24,0,.24]:[0];
   for(const offset of cones)for(let d=1;d<19;d+=.89){
    const a=at(e,e.aim+offset,d,1.29),b=at(e,e.aim+offset,d+.54,1.29);
    tube([a.x,a.y,a.z],[b.x,b.y,b.z],.027,.027,0xff3540,3);
   }
  }else{
   const r=e.heavy?3.95:2.9;
   for(let j=0;j<18;j++){
    const ang=e.yaw-1.79+j*.2,a=at(e,ang,r,.15),b=at(e,ang+.175,r,.15);
    tube([a.x,a.y,a.z],[b.x,b.y,b.z],.044,.048,g.danger(e)?lemon:scarlet,3);
   }
  }
 }
 for(const h of g.hazards){
  if(h.kind==='ring'){
   if(h.r<=.3||h.r>=h.max)continue;
   const c=g.imminent(h)?lemon:0xb8ff2e,k=1-h.r/h.max;
   for(let j=0;j<44;j++){const a=at(h,j*TAU/44,h.r,.3+.12*sin(j*5+g.time*30)),b=at(h,(j+1)*TAU/44,h.r,.3+.12*sin((j+1)*5+g.time*30));tube([a.x,a.y,a.z],[b.x,b.y,b.z],.07+.1*k,.07+.1*k,c,4)}
   for(let j=0;j<14;j++){const a=at(h,j*TAU/14+h.r*.1,h.r,.5);glow([a.x,a.y,a.z],1.3,c,.4)}
  }else if(h.t<h.life){
   const c=g.imminent(h)?lemon:h.kind==='bolt'?0xb8ff2e:scarlet,f=h.t/h.life;
   for(let j=0;j<26;j++){const a=at(h,j*TAU/26,h.r,.12),b=at(h,(j+1)*TAU/26,h.r,.12);tube([a.x,a.y,a.z],[b.x,b.y,b.z],.05,.05,c,3)}
   for(let j=0;j<18;j++){const a=at(h,j*TAU/18,h.r*f,.1),b=at(h,(j+1)*TAU/18,h.r*f,.1);tube([a.x,a.y,a.z],[b.x,b.y,b.z],.035,.035,light,3)}
   if(h.kind==='bomb'){const x=lerp(h.from.x,h.x,f),z=lerp(h.from.z,h.z,f),y=lerp(h.from.y,h.y+.2,f)+sin(PI*f)*4;oval(x,y,z,.26,.26,.26,sin(g.time*(18+40*f))>0?0xff5a2a:0x23222e,7);glow([x,y,z],.9,0xff7a2a,.7)}
  }
 }
 for(const f of g.rings){
  const r=f.size*(1-(1-f.age/.45)**2),w=(1-f.age/.45)*.38*min(1,f.size/5);
  for(let j=0;j<30;j++){
   const a=at(f,j*TAU/30,r,.19),b=at(f,(j+1)*TAU/30,r,.19);
   tube([a.x,a.y,a.z],[b.x,b.y,b.z],w,w,f.color||aqua,3);
  }
 }
 if(p.attack>0&&p.combo===2){
  const progress=1-p.attack/p.span;
  for(let j=0;j<12;j++){
   const a=p.yaw+progress*4.2-2.7+j*.143,r=1.37+sin(progress*PI)*.35,h=1.19+.16*cos(j*.28);
   const u=at(p,a,r,h),v=at(p,a+.15,r,h);
   tube([u.x,u.y,u.z],[v.x,v.y,v.z],.004*j,.004*(j+1),p.charged?aqua:light,3);
  }
 }
}
function inFront(g,v,pad=3){
 const x=v.x-g.p.x,z=v.z-g.p.z,depth=x*g.lookX+z*g.lookZ+6;
 return depth> -pad&&abs(x*g.lookZ-z*g.lookX)<max(depth,0)*g.frustum+pad;
}
function weather(g){
 const p=g.p,rain=g.storm(),fast=p.speed>22&&!p.ground;
 const sx=cos(g.yaw),sz=-sin(g.yaw);
 if(rain>.02)for(let i=0;i<190*rain;i++){
  // Drops live in a box that scrolls with the hero, so the rain never runs out.
  const a=sin(i*127.1)*43758.5,b=sin(i*311.7)*24634.6,u=a-floor(a),v=b-floor(b);
  const x=p.x+((u*34-p.x)%34+34)%34-17,z=p.z+((v*34-p.z)%34+34)%34-17;
  const y=p.y-6+(((u+v)*40-g.time*31-p.y)%22+22)%22;
  if(y<0||under({x,z})?.h>y)continue;
  tri([x-sx*.012,y,z-sz*.012],[x+sx*.012,y,z+sz*.012],[x+.05,y+.95,z],0xa9b6ea,.95);
 }
 if(fast){
  const k=clip((p.speed-22)/14,0,1),h=[sin(p.yaw),cos(p.yaw)];
  for(let i=0;i<16;i++){
   const a=i*2.39+floor(g.time*9+i*.37)*1.7,r=2.4+((i*7)%5)*.7,back=((g.time*40+i*5.3)%22)-9;
   const x=p.x+cos(a)*r*h[1]-h[0]*back,z=p.z-cos(a)*r*h[0]-h[1]*back,y=p.y+1+sin(a)*r;
   if(y<.3)continue;
   tube([x,y,z],[x-h[0]*3.2*k,y,z-h[1]*3.2*k],.014,.004,light,3);
  }
 }
}
function details(g){
 g.lookX=sin(g.yaw);g.lookZ=cos(g.yaw);g.frustum=g.viewWidth||.87;
 const p=g.p;
 if(!g.isRush)for(const q of caches)if(!g.found.has(q.id)){
  const y=q.y+1.64+sin(g.time*3)*.24;
  base={x:q.x,y,z:q.z,c:cos(g.time*2),s:sin(g.time*2),size:1};
  tube([0,-1.04,0],[0,0,0],.01,.71,0xff8b10,5);tube([0,0,0],[0,1.04,0],.71,.01,0xffd430,5);
  tube([0,-.065,0],[0,.065,0],.745,.745,light,5);base=null;
  tube([q.x,q.y+.04,q.z],[q.x,q.y+.14,q.z],1.3,1.25,lemon,10);
 }
 if(g.objective){
  const q=g.site;
  for(let j=0;j<32;j++){
   const a=at(q,j*TAU/32,4,.28),b=at(q,(j+1)*TAU/32,4,.28);
   tube([a.x,a.y,a.z],[b.x,b.y,b.z],.116,.116,aqua,4);
  }
  for(let j=0;j<3;j++){
   const y=q.y+1.55+j*1.06+.24*sin(g.time*4);
   for(const side of [-1,1])tube([q.x,y,q.z],[q.x+side*1.36,y+.78,q.z],.19,.139,j===1?light:aqua,5);
  }
 }
 if(g.isRush)for(let i=g.gate;i<min(gates.length,g.gate+3);i++){
  const q=g.ring(i),from=gates[i-1]||p,yaw=bear(from,q),next=i===g.gate;
  hoop(q,yaw,next?5.2+.18*sin(g.time*6):4.4,next?.24:.12,next?lemon:0x8a7bd8);
  if(next){hoop(q,yaw,4.55,.07,light,20,g.time);hoop(q,yaw,1.1,.07,aqua,4,g.time*2)}
 }
 // A thin column of light marks the target from across the city.
 if(!g.done&&!g.isRush&&dist(g.site,p)>26){
  const q=g.site,c={getaway:scarlet,drones:0xff5ad1}[g.kind]||(g.objective||g.device||g.holding?aqua:lemon),y=q.y+7;
  for(let j=0;j<9;j++){const v=y+j*8-(g.time*5%8);if(v>q.y+3)beam([q.x,v,q.z],[q.x,v+4.6,q.z],.34,.34,c,1)}
 }
 if(g.pages&&!g.isRush&&!g.isStory)for(const q of g.pages)if(dist(q,p)<70){
  const y=q.y+1.5+.2*sin(g.time*2.4+q.id);
  base={x:q.x,y,z:q.z,c:cos(g.time*1.6+q.id),s:sin(g.time*1.6+q.id),size:1};
  box(0,0,0,.86,1.12,.06,light);for(const s of [-1,1]){box(-.2,.24,s*.035,.34,.46,.02,0xff5a4a);box(.2,.24,s*.035,.34,.46,.02,0x2fbfd8);box(0,-.28,s*.035,.74,.4,.02,0xffc93a)}
  base=null;glow([q.x,y,q.z],1.9,0xfff0b0,.5);
 }
 if(g.clues)for(const q of g.clues){
  const y=q.y+1.25+.14*sin(g.time*3+q.x);
  base={x:q.x,y,z:q.z,c:cos(g.time*1.8),s:sin(g.time*1.8),size:1};
  for(let j=0;j<12;j++){const a=j*TAU/12,b=(j+1)*TAU/12;tube([cos(a)*.36,sin(a)*.36+.16,0],[cos(b)*.36,sin(b)*.36+.16,0],.06,.06,light,4)}
  tube([-.26,-.12,0],[-.58,-.5,0],.075,.075,lemon,5);base=null;
  tube([q.x,q.y+.03,q.z],[q.x,q.y+.1,q.z],.9+.1*sin(g.time*5),.9,lemon,12);glow([q.x,y,q.z],1.9,0xffd23a,.65);
 }
 if(g.device){
  // Breaker boxes, charges and relays share one casing. The holding ring fills as the work goes on.
  const q=g.device,h=g.holding,r=h?h.r:2.8,n=48,k=h?h.t/h.need:0;
  box(q.x,q.y+.55,q.z,.95,1.1,.55,0x343052);box(q.x,q.y+1.14,q.z,1.05,.1,.65,lemon);
  for(let i=0;i<3;i++)box(q.x-.27+i*.27,q.y+.74,q.z-.29,.13,.13,.05,sin(g.time*(5+i*2)+i)>0?aqua:scarlet,6);
  for(let j=0;j<n;j++){
   const a=at(q,j*TAU/n,r,.16),b=at(q,(j+1)*TAU/n,r,.16),on=j/n<k,w=on?.17:.09;
   tube([a.x,a.y,a.z],[b.x,b.y,b.z],w,w,on?lemon:h&&!h.in?scarlet:aqua,4);
  }
  glow([q.x,q.y+1,q.z],h?3.4:2.5,h&&!h.in?0xff4a3a:0x2effdf,.35+.1*sin(g.time*5));
 }
 if(g.tail){const e=g.site,c=g.tail.heat>.25?scarlet:g.tail.gap>52?0x8a7bd8:lemon;for(const s of [-1,1])tube([e.x,e.y+3.2+.2*sin(g.time*5),e.z],[e.x+s*.8,e.y+4.1+.2*sin(g.time*5),e.z],.13,.1,c,4);glow([e.x,e.y+3.6,e.z],1.7,c,.6)}
 combatFX(g);weather(g);
 if(p.rope){
  const e=p.rope.anchor,v=at(p,p.yaw+1.14,.61,2.1),ripe=sweet(p.rope),c=ripe?lemon:p.kit?.trim||aqua;
  tube(p.grip||[v.x,v.y,v.z],[e.x,e.y,e.z],ripe?.05:.027,ripe?.1:.066,c,5);
  oval(e.x,e.y,e.z,.19,.19,.19,c,5);glow([e.x,e.y,e.z],ripe?1.5:.9,c,.7);
 }
 const ally=g.ally;
 if(ally?.leap){const l=ally.leap,q=ally.y+13;tube([ally.x,ally.y+2,ally.z],[lerp(l.from.x,l.to.x,.62),q,lerp(l.from.z,l.to.z,.62)],.026,.06,0x8f8bff,4)}
 for(const f of g.particles)box(f.x,f.y,f.z,.088,.123,.109,f.color,f.color===0x5b5170?0:6);
 g.inkFrom=used/7;
 cityMotion(g);
 for(const e of g.enemies)if(dist(e,p)<(e.vehicle||e.drone?95:58)&&inFront(g,e,5)){
  if(e.vehicle)getawayCar(e,g.time);else if(e.drone)droneMesh(e,g.time);else avatar(e,!!e.mimic,g.time);
 }
 if(ally&&dist(ally,p)<70&&inFront(g,ally,5))avatar(ally,true,g.time);
 if(g.wreck){
  const w=g.wreck;car(w.x,w.z,w.yaw,0x463c5e);
  for(let j=0;j<6;j++){const f=(g.time*.7+j/6)%1;oval(w.x+.5*sin(j*2+g.time),1.2+f*5,w.z+.4*cos(j*3),.35+f*.8,.3+f*.7,.35+f*.8,j%3||f>.3?0x5b5170:0xff7a22,5)}
  glow([w.x,1.4,w.z],3.4,0xff7a22,.5+.15*sin(g.time*17));
 }
 for(const e of g.defeated)avatar(e,!!e.mimic,g.time);
 if(g.lift){
  // A fallen radio mast, and the one person still under it.
  const q=g.lift,k=g.bench?g.bench.stage/g.bench.stages.length:0,c=cos(p.yaw),s=sin(p.yaw),h=p.y+2.42+(g.qte?.05*sin(g.time*31)*(1-k):0)+k*.35;
  const at3=(u,v,w)=>[p.x+u*c+w*s,v,p.z-u*s+w*c],end=[-5.5,6.5],yOf=u=>h+(u<0?-u*.32:-u*.34);
  for(const [v,w] of [[0,-.28],[0,.42],[.6,.07]])tube(at3(end[0],yOf(end[0])+v,w),at3(end[1],yOf(end[1])+v,w),.085,.085,0xd8573a,5);
  for(let u=end[0];u<end[1];u+=.8){tube(at3(u,yOf(u),-.28),at3(u+.4,yOf(u+.4)+.6,.07),.045,.045,0xb8432e,4);tube(at3(u+.4,yOf(u+.4)+.6,.07),at3(u+.8,yOf(u+.8),.42),.045,.045,0xb8432e,4);tube(at3(u+.8,yOf(u+.8),.42),at3(u,yOf(u),-.28),.04,.04,0x7d3040,4)}
  const e=at3(2.1,p.y,1.3);avatar({x:e[0],y:e[1],z:e[2],yaw:p.yaw+PI,stride:0,walk:0,speed:0,ground:true,fall:.24,kit:suits[4]},true,g.time);
  p.lift=true;p.wall=false;
 }else p.lift=false;
 avatar(p,true,g.time);
 g.inkTo=used/7;
 lights(g);
}
// Additive light: soft discs that face the camera, and beams between two points.
let lit=new Float32Array(1<<15),litUsed=0,view=null;
function spot(x,y,z,u,v,r,g,b,k){
 if(litUsed+9>lit.length){const next=new Float32Array(lit.length*2);next.set(lit);lit=next}
 lit[litUsed++]=x;lit[litUsed++]=y;lit[litUsed++]=z;lit[litUsed++]=u;lit[litUsed++]=v;lit[litUsed++]=r;lit[litUsed++]=g;lit[litUsed++]=b;lit[litUsed++]=k;
}
function glow(q,size,color,strength=1){
 if(!view||strength<=.01)return;
 const {right:R,up:U}=view,r=((color>>16)&255)/255*strength,g=((color>>8)&255)/255*strength,b=(color&255)/255*strength;
 for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])spot(q[0]+(R[0]*u+U[0]*v)*size,q[1]+(R[1]*u+U[1]*v)*size,q[2]+(R[2]*u+U[2]*v)*size,u,v,r,g,b,0);
}
function beam(a,c,wa,wc,color,strength=1){
 if(!view||strength<=.01)return;
 const e=view.eye,d=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],s=[a[0]-e[0],a[1]-e[1],a[2]-e[2]];
 let n=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]];const l=hypot(...n)||1;n=n.map(v=>v/l);
 const r=((color>>16)&255)/255*strength,g=((color>>8)&255)/255*strength,b=(color&255)/255*strength;
 for(const [u,v] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){const w=v?wc:wa,o=v?c:a;spot(o[0]+n[0]*w*u,o[1]+n[1]*w*u,o[2]+n[2]*w*u,u,v,r,g,b,1)}
}
function lights(g){
 const p=g.p,night=g.night(),near=(q,r)=>dist(q,p)<r&&inFront(g,q,4);
 if(night>.05)for(const b of blocks){
  if(!near(b,72))continue;
  for(const [x,z] of [[b.x-11.2,b.z-8.47],[b.x+11.2,b.z+8.47]]){
   glow([x,4.05,z],1.35,0xffc27a,.85*night);beam([x,4.05,z],[x,.05,z],.3,2.1,0xffb060,.2*night);
  }
  if(!b.park&&b.id%3===1&&sin(g.time*3+b.id)>0)glow([b.x-b.w+2,b.h+7,b.z+b.d-2],1.5,0xff3a2a,.9*night);
 }
 const lampsOn=(c,k)=>{for(const s of [-1,1]){
  const f=at(c,c.yaw,1.99),t=at(c,c.yaw,-1.98),x=cos(c.yaw)*.57*s,z=-sin(c.yaw)*.57*s;
  glow([f.x+x,.72,f.z+z],.55,0xfff0c0,k);glow([t.x+x,.68,t.z+z],.45,0xff2a2a,k*(c.braking?1:.55));
  const far=at(c,c.yaw,8.5);beam([f.x+x,.72,f.z+z],[far.x+x*1.6,.15,far.z+z*1.6],.12,1.3,0xffe2a0,.16*k);
 }};
 if(night>.15)for(const c of g.street.cars)if(near(c,50))lampsOn(c,night);
 for(const e of g.enemies){
  if(!near(e,70))continue;
  if(e.vehicle)lampsOn(e,max(.5,night));
  if(e.drone)glow([e.x,e.y,e.z],e.wind>0?1.7:.8,0xff4326,e.wind>0?.9:.5);
  if(e.shield)glow([e.x,e.y+1.1,e.z],2.1,0xd080ff,.45);
  if(e.boss==='Conductor'){glow([e.x,e.y+2.3,e.z],1.5+.5*max(0,e.cast||0),0xb8ff2e,.35+.6*max(0,e.cast||0));if(e.cast>0)for(let i=0;i<3;i++)zap([e.x,e.y+3,e.z],[e.x+sin(g.time*31+i*2)*2.4,e.y+4.2+i*.4,e.z+cos(g.time*27+i*3)*2.4],.07,0xc8ff3a,.9,i+floor(g.time*22))}
 }
 for(const s of g.shots)glow([s.x,s.y,s.z],.75,s.color||0xff6a2a,.9);
 for(const r of g.rings){const k=1-r.age/.45;glow([r.x,r.y+1,r.z],r.size*(.5+.4*(1-k)),r.color||0x5affea,k*k*.75)}
 for(const f of g.particles)if(f.color!==0x5b5170)glow([f.x,f.y,f.z],.26,f.color,min(1,f.life*2.4)*.6);
 for(const q of caches)if(!g.isRush&&!g.found.has(q.id)&&near(q,70))glow([q.x,q.y+1.6,q.z],2.1,0xffc02a,.5);
 if(g.isRush){const q=g.ring(g.gate);if(q)glow([q.x,q.y,q.z],6.5,0xffb81a,.2+.05*sin(g.time*6))}
 if(g.objective)glow([g.site.x,g.site.y+1,g.site.z],5,0x2effdf,.28+.08*sin(g.time*4));
 if(p.counter>0)glow([p.x,p.y+1.2,p.z],1.5,0x2effdf,.4);
 if(g.finale)glow([g.finale.foe.x,g.finale.foe.y+1.2,g.finale.foe.z],3.2,g.finale.team?0x9f8bff:0x37ffe1,.35);
 // The hum: the reel crackles around the helmet when an attack is about to land.
 if(!g.plain&&!g.qte&&!g.finale&&(g.enemies.some(e=>g.danger(e))||g.shots.some(s=>g.incoming(s))||g.hazards.some(h=>g.imminent(h)))){
  const {right:R,up:U}=view,o=[p.x,p.y+1.95,p.z],on=(a,r)=>[o[0]+(R[0]*cos(a)+U[0]*sin(a))*r,o[1]+(R[1]*cos(a)+U[1]*sin(a))*r,o[2]+(R[2]*cos(a)+U[2]*sin(a))*r];
  for(let i=0;i<7;i++){const a=-.25+i*(PI+.5)/6;zap(on(a,.62),on(a,1.06+.12*sin(g.time*40+i*2)),.035,0xffd23a,1,i+floor(g.time*20))}
  glow(o,1.5,0xffd23a,.3);
 }
 for(const h of g.hazards){
  if(h.kind==='bolt'&&h.t>=h.life){zap([h.x+3,h.y+30,h.z+2],[h.x,h.y,h.z],.15,0xd8ff7a,1,h.x*7);glow([h.x,h.y+.6,h.z],4.2,0xc8ff3a,.9)}
  if(h.kind==='bomb'&&h.t>=h.life)glow([h.x,h.y+1,h.z],5.4,0xff8a2a,1);
 }
 if(g.bolt>.25){const a=floor(g.time*2.6)*2.4,x=p.x+sin(a)*130,z=p.z+cos(a)*130;zap([x,120,z],[x+14*sin(a*3),6,z+14*cos(a*5)],1.3,0xc9d4ff,g.bolt,a);glow([x,85,z],60,0x8fa0ff,.35*g.bolt)}
 // Searchlights over the skyline once it gets dark.
 if(night>.4&&!g.isRush)for(let i=0;i<3;i++){const x=[-150,150,20][i],z=[60,90,165][i],a=g.time*.21+i*2.2;beam([x,8,z],[x+sin(a)*75,130,z+cos(a*.8)*50-30],1.5,13,i===1?0xff9ad0:0x9ab8ff,.13*(night-.3))}
}
// A jagged arc between two points.
function zap(a,b,w,color,k,seed){
 let q=a;const n=7;
 for(let i=1;i<=n;i++){
  const f=i/n,j=i<n?hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*.09:0,r=v=>{const s=sin(seed*12.9+i*78.2+v*37.7)*4375.5;return (s-floor(s)-.5)*2*j};
  const o=[lerp(a[0],b[0],f)+r(1),lerp(a[1],b[1],f)+r(2)*.4,lerp(a[2],b[2],f)+r(3)];
  beam(q,o,w,w*.8,color,k);beam(q,o,w*.3,w*.25,0xffffff,k);q=o;
 }
}
function renderer(canvas){
 const two=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
 const gl=two||canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'high-performance'});
 // Newer browsers get the modern shader language, which the room and light code needs.
 const modern=(v,frag)=>'#version 300 es\n#define ES3 1\n'+(frag?v.replace(/precision (\w+) float;/,'precision $1 float;\nprecision highp sampler2D;\nout vec4 outColor;').replace(/\bvarying\b/g,'in').replace(/gl_FragColor/g,'outColor').replace(/texture2D/g,'texture'):v.replace(/\battribute\b/g,'in').replace(/\bvarying\b/g,'out'));
 if(!gl)throw Error('This device needs WebGL to play Skyhook.');
 function program(v,f){
  const prog=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   const s=gl.createShader(type);gl.shaderSource(s,two?modern(source,type===gl.FRAGMENT_SHADER):source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(prog,s);
  }
  gl.bindAttribLocation(prog,0,'pos');gl.bindAttribLocation(prog,1,'tint');gl.bindAttribLocation(prog,2,v===glowVS?'uv':'mat');if(v===glowVS)gl.bindAttribLocation(prog,3,'kind');
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  return {prog,...Object.fromEntries(['eye','right','up','forward','scale','night','power','wet','bolt','ink','back','rim','clock','tex','soft','px','speed','hit','dots','comic','sun','wide','focus','lens','city','fine','lampAt','lampTint','ambient'].map(k=>[k,gl.getUniformLocation(prog,k)]))};
 }
 const main=program(vert,frag),bg=program(skyVS,skyFS),shine=program(glowVS,glowFS),lightBuffer=gl.createBuffer();
 const passes=two&&{bright:program(postVS,brightFS),blur:program(postVS,blurFS),print:program(postVS,printFS),plain:program(postVS,plainFS),rays:program(postVS,raysFS),copy:program(postVS,copyFS)};
 const plan=new Float32Array(256);blocks.forEach((b,i)=>plan.set([b.w,b.d,b.h,0],i*4));
 // Off-screen targets: a smooth multisampled one to draw in, then textures for the print pass.
 let target=null,direct=!two;
 function targets(w,h){
  if(target?.w===w&&target.h===h)return target;
  if(target){for(const t of target.textures)gl.deleteTexture(t);for(const f of target.frames)gl.deleteFramebuffer(f);for(const b of target.buffers)gl.deleteRenderbuffer(b)}
  const T={w,h,textures:[],frames:[],buffers:[]},qw=max(1,w>>2),qh=max(1,h>>2);
  const texture=(inner,format,type,tw,th,filter)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,inner,tw,th,0,format,type,null);
   for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,filter],[gl.TEXTURE_MAG_FILTER,filter],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);T.textures.push(t);return t};
  const frame=color=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);T.frames.push(f);return f};
  gl.activeTexture(gl.TEXTURE1);
  T.color=texture(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,w,h,gl.LINEAR);T.flat=frame(T.color);
  T.a=texture(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,qw,qh,gl.LINEAR);T.fa=frame(T.a);T.b=texture(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,qw,qh,gl.LINEAR);T.fb=frame(T.b);T.qw=qw;T.qh=qh;
  T.c=texture(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,qw,qh,gl.LINEAR);T.fc=frame(T.c);T.d=texture(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,qw,qh,gl.LINEAR);T.fd=frame(T.d);
  T.draw=gl.createFramebuffer();T.frames.push(T.draw);gl.bindFramebuffer(gl.FRAMEBUFFER,T.draw);
  for(const [kind,slot] of [[gl.RGBA8,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){const b=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,b);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,min(4,gl.getParameter(gl.MAX_SAMPLES)),kind,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,slot,gl.RENDERBUFFER,b);T.buffers.push(b)}
  gl.activeTexture(gl.TEXTURE0);
  if(T.frames.some(f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);return gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE}))direct=true;
  return target=T;
 }
 function finish(g,quad,sun){
  const T=target,F=g.film,comic=comicLook&&quality>.7||!!F;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.draw);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.flat);
  gl.blitFramebuffer(0,0,T.w,T.h,0,0,T.w,T.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.disable(gl.DEPTH_TEST);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const pass=(p,frame,w,h,from,x,y)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.viewport(0,0,w,h);gl.useProgram(p.prog);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,from);gl.uniform1i(p.tex,1);if(p.px)gl.uniform2f(p.px,x,y)};
  if(comic){
   pass(passes.bright,T.fa,T.qw,T.qh,T.color,1/T.w,1/T.h);gl.drawArrays(gl.TRIANGLES,0,3);
   for(const s of [1,2.2]){pass(passes.blur,T.fb,T.qw,T.qh,T.a,s/T.qw,0);gl.drawArrays(gl.TRIANGLES,0,3);pass(passes.blur,T.fa,T.qw,T.qh,T.b,0,s/T.qh);gl.drawArrays(gl.TRIANGLES,0,3)}
   let bloom=T.a;
   if(sun){pass(passes.rays,T.fb,T.qw,T.qh,T.a);gl.uniform2f(passes.rays.sun,sun[0],sun[1]);gl.uniform1f(passes.rays.speed,sun[2]);gl.drawArrays(gl.TRIANGLES,0,3);bloom=T.b}
   if(F){
    pass(passes.copy,T.fc,T.qw,T.qh,T.color,1/T.w,1/T.h);gl.drawArrays(gl.TRIANGLES,0,3);
    for(const s of [.7,1.35]){pass(passes.blur,T.fd,T.qw,T.qh,T.c,s/T.qw,0);gl.drawArrays(gl.TRIANGLES,0,3);pass(passes.blur,T.fc,T.qw,T.qh,T.d,0,s/T.qh);gl.drawArrays(gl.TRIANGLES,0,3)}
   }
   const P=passes.print;pass(P,null,T.w,T.h,T.color,1/T.w,1/T.h);
   gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,bloom);gl.uniform1i(P.soft,3);
   gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,F?T.c:T.a);gl.uniform1i(P.wide,2);
   gl.uniform1f(P.lens,F?F.lens??1:0);gl.uniform1f(P.focus,F?1-Math.exp(-F.focus*.05):0);gl.uniform1f(P.clock,g.time);
   const p=g.p;gl.uniform1f(P.speed,F||p.ground?0:clip((p.speed-17)/16,0,1));gl.uniform1f(P.hit,g.flashFrame>0?1:0);gl.uniform1f(P.night,g.night());gl.uniform1f(P.dots,max(1,T.w/(canvas.clientWidth||T.w)));gl.uniform1f(P.comic,comicLook?1:.001);
  }else pass(passes.plain,null,T.w,T.h,T.color);
  gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0);
 }
 const create=arr=>{let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr instanceof Float32Array?arr:new Float32Array(arr),gl.STATIC_DRAW);return b};
 const quad=create([-1,-1,3,-1,-1,3]);
 districtAtlas(gl,main.prog);
 stream=new Float32Array(3000000);used=0;outskirts();const n=used/7;
 for(const b of blocks){
  b.far=used/7;
  if(!b.park){box(b.x,b.h*.5,b.z,2*b.w,b.h,2*b.d,0x785980,1);box(b.x,b.h+.24,b.z,b.w*2,.46,b.d*2,navy)}
  b.farCount=used/7-b.far;
 }
 for(const b of blocks){b.offset=used/7;blockMesh(b);b.count=used/7-b.offset}
 const baked=create(stream.subarray(0,used)),animated=gl.createBuffer();stream=new Float32Array(1<<19);used=0;
 function set(prog,eye,right,up,forward,sx,sy){
  gl.useProgram(prog.prog);
  if(prog.eye)gl.uniform3fv(prog.eye,eye);
  gl.uniform3fv(prog.right,right);gl.uniform3fv(prog.up,up);gl.uniform3fv(prog.forward,forward);gl.uniform2f(prog.scale,sx,sy);
 }
 function mood(prog,g){
  gl.uniform1f(prog.night,g.night());gl.uniform1f(prog.wet,g.storm());gl.uniform1f(prog.bolt,g.bolt*(.6+.4*sin(g.time*60)));
  if(prog.power)gl.uniform1f(prog.power,g.power());if(prog.clock)gl.uniform1f(prog.clock,g.time);
 }
 function use(buffer){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,28,12);
  gl.vertexAttribPointer(2,1,gl.FLOAT,false,28,24);
 }
 gl.enableVertexAttribArray(0);
 return function render(g){
  const width=canvas.width,height=canvas.height,ratio=width/height;
  const p=g.p,F=g.film,yaw=F?F.yaw:g.yaw,pitch=F?F.pitch:g.pitch+(p.dive?.32:0)+.26*g.closeCamera+.08*g.sway*sin(g.time*83),cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
  const fx=F?F.zoom/max(1.08,ratio):min(1.72,1.99*sqrt(ratio))*(1-.105*clip(p.speed/26,0,1.5)+.065*clip(g.slow*4,0,1))/ratio,fy=fx*ratio;
  // Pull back a little at speed, and roll into turns.
  const reach=(ratio<.8?5.55:6.27)+1.25*g.closeCamera+(g.qte?1.5:.9*clip((p.speed-16)/16,0,1)*(p.ground?0:1));
  const roll=F?F.roll||0:g.lean,cr=cos(roll),sr=sin(roll),flatRight=[cy,0,-sy],flatUp=[sy*sp,cp,cy*sp],fwd=[sy*cp,-sp,cy*cp];
  const right=flatRight.map((v,i)=>v*cr-flatUp[i]*sr),up=flatUp.map((v,i)=>v*cr+flatRight[i]*sr);
  const eye=F?F.eye:[p.x-reach*fwd[0]+.85*cy*g.closeCamera,max(.53,p.y+1.72-reach*fwd[1]),p.z-reach*fwd[2]-.85*sy*g.closeCamera];
  if(!direct){targets(width,height);gl.bindFramebuffer(gl.FRAMEBUFFER,direct?null:target.draw)}
  gl.viewport(0,0,width,height);gl.clear(gl.DEPTH_BUFFER_BIT);
  if(F?.city===false){gl.clearColor(.03,.022,.055,1);gl.clear(gl.COLOR_BUFFER_BIT)}else{
  gl.disable(gl.DEPTH_TEST);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);
  set(bg,eye,right,up,fwd,fx,fy);mood(bg,g);
  gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);}
  gl.enable(gl.DEPTH_TEST);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);
  set(main,eye,right,up,fwd,fx,fy);mood(main,g);gl.uniform2f(main.ink,0,0);gl.uniform1f(main.back,0);gl.uniform1f(main.rim,0);use(baked);
  if(two){
   gl.uniform4fv(main.city,plan);gl.uniform1f(main.fine,rich?1:0);const lamp=F?.lamp;stageLamp=lamp||null;
   gl.uniform4fv(main.lampAt,lamp||[0,0,0,0]);gl.uniform3fv(main.lampTint,F?.tint||[1,1,1]);gl.uniform3fv(main.ambient,F?.ambient||[1,1,1]);
  }
  const open=!F||F.city!==false;if(open)gl.drawArrays(gl.TRIANGLES,0,n);
  if(open)for(const b of blocks){
   const dx=b.x-eye[0],dz=b.z-eye[2],fw=dx*sy+dz*cy;
   if(fw< -22||fw>175||abs(dx*cy-dz*sy)>max(0,fw)/fx+54)continue;
   let cut=false;
   if(!F&&!b.park&&hypot(dx,dz)<23){
    for(let i=0;i<=10;i++){
     const t=i*.1,check={x:lerp(eye[0],p.x,t),z:lerp(eye[2],p.z,t)};
     if(inside(check,b,.03)&&lerp(eye[1],p.y+1,t)<b.h+.1){cut=true;break}
    }
   }
   if(!cut){
    if(dx*dx+dz*dz>2100)gl.drawArrays(gl.TRIANGLES,b.far,b.farCount);
    else gl.drawArrays(gl.TRIANGLES,b.offset,b.count);
   }
  }
  g.viewWidth=1/fx+.1;used=0;litUsed=0;view={eye,right,up};if(F?.draw){g.lookX=sy;g.lookZ=cy;g.frustum=g.viewWidth;F.draw(g)}else details(g);
  use(animated);gl.bufferData(gl.ARRAY_BUFFER,stream.subarray(0,used),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,g.inkFrom);
  gl.uniform1f(main.rim,1);gl.drawArrays(gl.TRIANGLES,g.inkFrom,g.inkTo-g.inkFrom);gl.uniform1f(main.rim,0);
  // Outline everything that moves, like the inked cover art.
  if(quality>.7){
   gl.uniform1f(main.back,.16);const t=.034;
   for(const [x,y] of [[-1,-.7],[1,-.7],[-1,.7],[1,.7]]){gl.uniform2f(main.ink,x*t*fx,y*t*fy);gl.drawArrays(gl.TRIANGLES,g.inkFrom,g.inkTo-g.inkFrom)}
   gl.uniform1f(main.back,0);
  }
  if(litUsed){
   set(shine,eye,right,up,fwd,fx,fy);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);gl.depthMask(false);gl.enableVertexAttribArray(3);
   gl.bindBuffer(gl.ARRAY_BUFFER,lightBuffer);gl.bufferData(gl.ARRAY_BUFFER,lit.subarray(0,litUsed),gl.DYNAMIC_DRAW);
   gl.vertexAttribPointer(0,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(2,2,gl.FLOAT,false,36,12);gl.vertexAttribPointer(1,3,gl.FLOAT,false,36,20);gl.vertexAttribPointer(3,1,gl.FLOAT,false,36,32);
   gl.drawArrays(gl.TRIANGLES,0,litUsed/9);
   gl.disableVertexAttribArray(3);gl.depthMask(true);gl.disable(gl.BLEND);
  }
  if(!direct){
   // Where the sun or moon sits on screen, if it is ahead of us.
   const S=[.0405,.158,.9866],z=S[0]*fwd[0]+S[1]*fwd[1]+S[2]*fwd[2],sx=.5+.5*fx*(S[0]*right[0]+S[1]*right[1]+S[2]*right[2])/z,sy2=.5+.5*fy*(S[0]*up[0]+S[1]*up[1]+S[2]*up[2])/z;
   const k=rich&&z>.1&&open?clip(1.5-hypot(sx-.5,sy2-.5)*1.3,0,1)*(1-g.storm()*.9)*lerp(1,.55,g.night()):0;
   finish(g,quad,k>.03?[sx,sy2,k]:null);
  }
  return (q,h=0)=>{
   const x=q.x-eye[0],y=q.y+h-eye[1],z=q.z-eye[2];
   const depth=x*fwd[0]+y*fwd[1]+z*fwd[2];
   return {x:(1+fx*(x*right[0]+y*right[1]+z*right[2])/depth)*.5,y:(1-fy*(x*up[0]+y*up[1]+z*up[2])/depth)*.5,depth};
  };
 };
}
