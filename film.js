'use strict';
// Cutscenes, played live in 3D: characters with faces, sets with their own light, and a camera that moves.
// A line is [set/version/camera, speaker, words, options]. No speaker means Sam is telling it; no words means just watch.
// options: if:[choice, value]   snd: a sound   t: seconds to hold   title: [big words, small words]

// Who is who, out of costume.
const cast={
 Sam:{skin:0xc98a5e,hair:0x2a1c28,style:'mop',top:0xe0663a,bottom:0x332950},
 'Nana Jo':{skin:0xb98058,hair:0xe4dde6,style:'bun',top:0xe87f90,bottom:0x6f4a7e,skirt:true,glasses:true,old:true,size:.9},
 Inez:{skin:0xb5744c,hair:0x1d1a26,style:'tail',top:0x17a99a,bottom:0x2f4a78,band:0xffc523,belt:true},
 'Mr. Bell':{skin:0xdba57e,hair:0x6a6470,style:'bald',top:0xf4efe4,bottom:0x3a3350,apron:0xff9a4a,stache:true,wide:1.16},
 'Vera Pike':{skin:0x8a5638,hair:0x2b1d2b,style:'bob',top:0xcbbf9f,bottom:0x4a4058,skirt:true,glasses:true,coat:true},
 Conductor:{skin:0xe0b08c,hair:0xc4bfca,style:'swept',top:0x2c313d,bottom:0x20242f,coat:true,old:true},
 Echo:{skin:0xe7b08a,hair:0x4a37a0,style:'short',top:0x5a25d6,bottom:0x2b2350},
 'Mrs. Okafor':{skin:0x5e3a28,hair:0xf2b632,style:'wrap',top:0x2f8f86,bottom:0x7a3b52,skirt:true,old:true,size:.92},
 Dario:{skin:0xa86c46,hair:0x20161c,style:'mop',top:0x4f8fd6,bottom:0x3a3350,size:.7}
};
const masked={Skyhook:()=>({kit:suits[profile.suit]}),Echo:()=>({kit:suits[4]}),Rivet:()=>({boss:'Rivet',heavy:true}),Sideband:()=>({boss:'Sideband',heavy:true}),Crown:()=>({boss:'Crown',heavy:true}),Conductor:()=>({boss:'Conductor',heavy:true})};
// A smoother ball than oval(), for faces seen up close.
function ball(x,y,z,w,h,d,col,n=14,rows=7){
 let ring;
 for(let i=0;i<=rows;i++){
  const a=-PI/2+PI*i/rows,v=sin(a),r=cos(a),row=[];
  for(let j=0;j<=n;j++){const l=circle[n][j][0],f=circle[n][j][1];row.push([x+w*r*l,y+v*h,z+d*r*f]);if(i&&j)face(ring[j-1],ring[j],row[j],row[j-1],col,.9+.12*l+.05*f+.13*v)}
  ring=row;
 }
}
const shadeOf=(c,k)=>(min(255,((c>>16)&255)*k)<<16)|(min(255,((c>>8)&255)*k)<<8)|min(255,(c&255)*k);
// Eyes that blink and look around, brows with an opinion, and a mouth that moves with the words.
function headOf(w,t,p={}){
 const {skin,hair}=w,z=.05,low=shadeOf(skin,.72),q=p.talk||0,mood=p.mood||0,shut=p.shut||sin(t*.83+(w.top&255))>.988,g=clip(p.gaze||0,-1,1)*.03;
 ball(0,1.91,z,.3,.325,.3,skin);ball(0,1.79,z+.045,.235,.18,.235,skin,12,6);
 for(const s of [-1,1]){
  ball(s*.295,1.885,z-.01,.05,.075,.055,low,8,4);
  const h=shut?.012:.064;
  ball(s*.112,1.925,z+.262,.066,h,.045,shut?low:0xfffaf0,10,5);
  if(!shut){ball(s*.112+g,1.922,z+.297,.034,.044,.02,0x2a1a26,9,4);ball(s*.112+g+.012,1.94,z+.314,.011,.012,.008,0xffffff,5,3)}
  tube([s*.052,2.022-.035*max(0,-mood)+.02*max(0,mood),z+.288],[s*.178,2.028+.012*mood-.03*max(0,-(p.worry?0:mood))*-1-(p.worry?.035:0),z+.25],.017,.012,w.old?shadeOf(hair,.8):hair,4);
  if(w.old){tube([s*.17,1.86,z+.24],[s*.15,1.79,z+.245],.007,.004,low,3)}
  if(w.glasses){for(let j=0;j<10;j++){const a=j*TAU/10,b=(j+1)*TAU/10;tube([s*.118+cos(a)*.092,1.918+sin(a)*.082,z+.32],[s*.118+cos(b)*.092,1.918+sin(b)*.082,z+.32],.011,.011,0x33243c,4)}tube([s*.21,1.93,z+.31],[s*.295,1.93,z+.02],.011,.011,0x33243c,4)}
 }
 if(w.glasses)tube([-.028,1.925,z+.325],[.028,1.925,z+.325],.011,.011,0x33243c,4);
 ball(0,1.862,z+.312,.038,.05,.045,shadeOf(skin,.93),8,5);
 // The mouth: a line at rest, curved by mood, open when speaking.
 const my=1.758,open=.008+.042*q;
 ball(0,my,z+.272,.062+.012*max(0,mood)-.012*q,open,.022,q>.08?0x5a1a28:low,9,4);
 for(const s of [-1,1])tube([s*.045,my,z+.284],[s*.088,my+.022*mood,z+.266],.008,.005,low,3);
 if(w.stache)for(const s of [-1,1])tube([s*.012,1.806,z+.31],[s*.15,1.772+.01*sin(t*2),z+.25],.036,.012,hair,6);
 const top=()=>ball(0,1.985,z-.045,.326,.27,.312,hair,14,6);
 if(w.style==='mop'){top();ball(.09,2.17,z+.05,.24,.12,.2,hair,9,5);ball(-.13,2.135,z+.1,.17,.1,.15,hair,8,5);ball(.12,2.075,z+.235,.13,.055,.07,hair,7,4);ball(-.1,2.085,z+.24,.12,.05,.06,hair,7,4)}
 if(w.style==='bun'){top();ball(0,2.27,z-.14,.15,.14,.15,hair,10,6);for(const s of [-1,1])ball(s*.17,2.09,z+.17,.15,.075,.1,hair,8,5)}
 if(w.style==='tail'){top();ball(0,2.03,z-.36,.13,.13,.13,hair,9,5);tube([0,2.02,z-.38],[.06*sin(t*1.7),1.56,z-.46],.11,.04,hair,8);ball(.1,2.1,z+.19,.17,.06,.1,hair,8,5)}
 if(w.style==='bald'){ball(0,1.9,z-.1,.318,.16,.27,hair,12,5)}
 if(w.style==='bob'){top();for(const s of [-1,1])ball(s*.27,1.83,z-.03,.1,.25,.2,hair,9,6);ball(0,1.85,z-.22,.29,.27,.13,hair,10,6);ball(.02,2.1,z+.2,.24,.055,.09,hair,9,5)}
 if(w.style==='swept'){ball(0,2.0,z-.07,.325,.25,.3,hair,12,6);ball(0,2.14,z+.09,.24,.09,.2,hair,9,5);ball(0,2.08,z-.24,.27,.2,.16,hair,9,5)}
 if(w.style==='short'){top();for(let i=0;i<5;i++)tube([-.2+i*.1,2.12,z+.12],[-.26+i*.09,2.02+.015*(i%2),z+.3],.07,.02,hair,5)}
 if(w.style==='wrap'){ball(0,2.03,z-.03,.33,.24,.32,hair,14,6);ball(0,2.27,z-.06,.21,.15,.2,shadeOf(hair,.86),10,6);tube([-.3,2.0,z+.1],[.3,2.0,z+.1],.05,.05,0xc2486a,6)}
 if(w.band)for(let j=-3;j<3;j++){const a=j*.42+PI/2,b=(j+1)*.42+PI/2;tube([cos(a)*.325,2.06,z+sin(a)*.3-.02],[cos(b)*.325,2.06,z+sin(b)*.3-.02],.032,.032,w.band,5)}
}
function person(w,p,t){
 const size=w.size||1,wide=w.wide||1,s=sin(p.yaw||0),c=cos(p.yaw||0),sit=!!p.sit,walk=p.walk||0,beat=sin(t*6.4),start=used;
 base={x:p.x,y:p.y-(sit?.43*size:0),z:p.z,size,s,c,bend:0,bs:0,bc:1};
 for(const k of [-1,1]){
  let hip=[k*.15,.94,0],foot=sit?[k*.17,.55,.52]:[k*.165,.13+max(0,cos(t*6.4)*k)*.13*walk,.36*beat*k*walk],knee=sit?[k*.19,.99,.47]:joint(hip,foot,.44,.43,k*.15,.1,1);
  if(!w.skirt||!sit){tube(hip,knee,.16,.13,w.bottom,9);tube(knee,foot,.125,.09,w.skirt?w.skin:w.bottom,9)}else tube(knee,foot,.1,.08,w.skin,9);
  box(foot[0],foot[1]-.02,foot[2]+.07,.19,.16,.36,0x3b2c44);box(foot[0],foot[1]-.09,foot[2]+.075,.2,.04,.39,0xefe6d8);
 }
 if(w.skirt){if(sit)tube([0,.98,-.02],[0,.93,.5],.35,.27,w.bottom,12);else tube([0,.42,0],[0,1.02,0],.4,.3,w.bottom,14)}
 const lean=p.lean||0;Object.assign(base,{bend:lean,bs:sin(lean),bc:cos(lean)});
 const air=.008*sin(t*1.9+p.x*3);
 tube([0,.9,0],[0,1.54+air,.02],.31*wide,.35*wide,w.top,14);ball(0,1.53+air,.01,.35*wide,.13,.24*wide,w.top,14,5);
 if(w.coat&&!sit){tube([0,.5,-.02],[0,1.05,0],.43*wide,.33*wide,w.top,14);box(0,1.1,.33*wide,.06,.9,.03,shadeOf(w.top,.6))}
 if(w.apron){box(0,sit?1.2:1.08,.33*wide,.5,sit?.5:.86,.05,w.apron);box(0,1.05,.365*wide,.26,.16,.03,shadeOf(w.apron,.8))}
 if(w.belt){tube([0,.96,0],[0,1.05,0],.335,.335,0x7a4a2a,12);box(.3,.95,.1,.13,.2,.13,0x8d93a8)}
 if(w.old&&w.skirt)ball(0,1.47,.0,.42,.16,.32,shadeOf(w.top,.82),12,5);
 tube([0,1.5,0],[0,1.7,.03],.115,.115,shadeOf(w.skin,.85),9);
 // The head turns on its own.
 const look=p.look||0,nod=(p.nod||0)+(p.talk||0)*.05*sin(t*5);
 Object.assign(base,{twist:true,ts:sin(look),tc:cos(look),bend:lean+nod*.12,bs:sin(lean+nod*.12),bc:cos(lean+nod*.12)});
 headOf(w,t,p);
 Object.assign(base,{twist:false,bend:lean,bs:sin(lean),bc:cos(lean)});
 for(const k of [-1,1]){
  const sh=[k*.36*wide,1.46,0],set=p.gest?.[k<0?'l':'r'];
  let hand=set?[...set]:sit?[k*.24,1.06,.4]:[k*.43*wide,.98-.02*beat*k*walk,.08-.3*beat*k*walk];
  if(!set&&p.talk>.02){hand=[k*(.4+.05*sin(t*3+k)),1.12+.12*sin(t*2.7+k*1.4),.36]}
  const elbow=joint(sh,hand,.4,.39,k*.7,-.8,-.55);
  tube(sh,elbow,.13,.105,w.top,9);tube(elbow,[lerp(elbow[0],hand[0],.78),lerp(elbow[1],hand[1],.78),lerp(elbow[2],hand[2],.78)],.105,.085,p.cast===k?0xf6f2ff:w.top,9);
  ball(...elbow,.108,.108,.108,w.top,8,5);ball(...hand,.088,.095,.1,p.cast===k?0xf6f2ff:w.skin,9,5);
 }
 base=null;
 if(p.shadow!==false&&!p.dark)castShadow(start,p.y+.02);
}

// The scene being shown: who is speaking, how far through the shot we are.
const S={t:0,who:'',talk:0,ver:'',cam:'',shot:0};
// Put someone on the set, in costume or out of it.
function act(name,x,y,z,yaw=0,o={}){
 const talk=S.who===name||o.voice&&S.who===o.voice?S.talk:0,p={x,y,z,yaw,talk,...o};
 if(masked[name]&&!o.bare){
  const f=Object.assign(fighter(x,y,z,yaw,9),masked[name](),{walk:0,stride:0,...o});
  if(o.walk){f.walk=4*o.walk;f.stride=S.t*6.4;f.speed=4}
  if(talk&&!f.gest&&!f.cast)f.gest={r:[.42,1.2+.14*sin(S.t*2.7),.42],l:[-.42,1.08+.1*sin(S.t*2.2),.34]};
  avatar(f,name==='Skyhook'||name==='Echo',S.t);return;
 }
 if(name==='Sam'&&o.bag){const k=[sin(yaw),cos(yaw)];base={x,y,z,size:1,s:k[0],c:k[1]};box(0,1.2,-.42,.52,.54,.26,0x2f8f86);box(0,1.3,-.56,.42,.06,.03,light);tube([.3,1.56,.1],[-.3,1.1,.36],.04,.04,0x1f5f5a,5);base=null}
 person(cast[name],p,S.t);
}
const F0=0x3a2f52;
function wall(x,y,z,w,h,d,c){box(x,y,z,w,h,d,c)}
function plank(w,d,c,z=0){box(0,-.05,z,w,.1,d,c);for(let i=-floor(w/1.2);i<=w/1.2;i++)box(i*.6,.003,z,.02,.012,d,shadeOf(c,.7))}
function table(x,z,w,d,h,c){box(x,h,z,w,.09,d,c);for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w/2-.12),h/2,z+b*(d/2-.12),.1,h,.1,shadeOf(c,.75))}
function bowl(x,y,z,c=0xf6f2ff,full=0xffb347){tube([x,y,z],[x,y+.15,z],.1,.2,c,12);tube([x,y+.13,z],[x,y+.135,z],.18,.18,full,12)}
function steam(x,y,z,k=1){for(let i=0;i<4;i++){const f=(S.t*.22+i/4)%1;glow([x+.09*sin(S.t*1.3+i*2+f*4),y+f*.75,z],.12+f*.2,0xffe9d0,.13*k*(1-f)*min(1,f*5))}}
function hangLamp(x,y,z,c=0x2f8f86){tube([x,y+2.4,z],[x,y+.34,z],.014,.014,0x1c1730,4);tube([x,y,z],[x,y+.34,z],.46,.1,c,14);ball(x,y-.01,z,.13,.09,.13,0xfff0c8,10,4);box(x,y-.02,z,.1,.04,.1,0xfff3d0,6);glow([x,y-.05,z],1.1,0xffc27a,.55);beam([x,y,z],[x,y-2.3,z],.35,1.9,0xffb060,.11)}
function pane(x,y,z,w,h,c=0x20264e){box(x,y,z+.05,w,h,.04,c,6);box(x,y,z,.06,h,.09,F0);box(x,y,z,w,.06,.09,F0);for(const s of [-1,1]){box(x+s*w/2,y,z,.12,h+.12,.12,F0);box(x,y+s*h/2,z,w+.12,.12,.12,F0)}}
// City lights beyond a window.
function outside(x,y,z,w,h,seed=1){for(let i=0;i<9;i++){const r=v=>{const q=sin(seed*7.3+i*12.9+v*78.2)*43758.5;return q-floor(q)},bx=x-w/2+w*(i+.5)/9,bh=h*(.25+.6*r(1));box(bx,y-h/2+bh/2,z+.03,w/9*.92,bh,.02,0x2b2a5c,6);for(let j=0;j<5;j++)if(r(j+3)>.45)box(bx+(r(j+9)-.5)*w/14,y-h/2+bh*(.12+j*.17),z+.015,.05,.07,.02,r(j)>.5?0xffc27a:0x7fd8ff,6)}}
const roofOf=(x,z)=>level({x,z});
const walkOn=(from,rate)=>from+S.t*rate;

const sets={
 // Nana Jo's kitchen on Alder Street.
 kitchen:{score:'warm',city:false,lamp:[0,2.75,1.3,2.5],tint:[1.25,.86,.5],ambient:[.36,.29,.46],
  draw(){
   const v=S.ver,late=v==='cake'||v==='alone';
   plank(9,8,0x7a4a38,1);wall(0,2,4,9,4.2,.2,0xd8925e);wall(-4,2,1,.2,4.2,8,0xc77f56);wall(4,2,1,.2,4.2,8,0xc77f56);wall(0,4.1,1,9,.1,8,0x9a6248);
   box(0,.5,3.55,8,1,.8,0x3a8f8b);box(0,1.04,3.5,8,.09,.95,0xefe6cf);
   outside(-1.9,2.35,3.84,2,1.6,3);pane(-1.9,2.35,3.82,2,1.6,0x1b1f4a);
   box(1.6,2.7,3.75,2.2,.08,.4,0x8c5a3c);for(let i=0;i<6;i++)tube([.75+i*.34,2.74,3.72],[.75+i*.34,2.98+.05*(i%3),3.72],.11,.12,[0xffc523,0xff5a4a,0xefe6cf,0x2f8f86][i%4],9);
   box(2.9,.8,3.4,1,1.6,.9,0xefe6cf);tube([2.7,1.62,3.3],[2.7,1.95,3.3],.25,.21,0xd84a3a,12);steam(2.7,2,3.3);
   // photographs, one of a man in a lineman's belt
   for(const [x,y,a,b] of [[.7,3.35,.55,.42],[1.5,3.4,.42,.55],[2.3,3.33,.5,.4]]){box(x,y,3.87,a,b,.05,0x5a3626);box(x,y,3.83,a-.1,b-.1,.03,0xe9d8b8);ball(x,y+.03,3.81,.07,.08,.02,0x9a6a4a,8,4);box(x,y-.11,3.81,.16,.1,.02,0x3f6fc4)}
   hangLamp(0,2.75,1.3);
   table(0,1.3,2.9,1.45,1.02,0x9a5f3c);box(0,1.075,1.3,2.2,.012,1,0xe87f90);
   const seat=(x,z)=>{box(x,.52,z,.55,.07,.55,0x6b3b34);for(const a of [-1,1])for(const b of [-1,1])box(x+a*.22,.26,z+b*.22,.06,.52,.06,0x55302b)};
   for(const [x,z] of [[-.95,2.35],[.95,2.35],[-1.95,1.3],[1.95,1.3]])seat(x,z);
   if(late){
    seat(.0,.2);act('Sam',.0,0,.25,.0,{sit:true,look:.25*sin(S.t*.5),mood:-.8,worry:true,gest:{l:[-.2,1.42,.55],r:[.2,1.42,.55]}});
    if(v==='cake'){tube([.35,1.08,1.35],[.35,1.1,1.35],.24,.26,0xf6f2ff,14);box(.35,1.21,1.35,.24,.2,.3,0xffe9c8);box(.35,1.33,1.35,.26,.05,.32,0xff8f9c);tube([.35,1.35,1.35],[.35,1.4,1.35],.018,.018,0x8fd8ff,6);glow([.35,1.46,1.35],.12,0xff9a3c,.25+.1*sin(S.t*9))}
    else{tube([.0,1.08,1.2],[.0,1.23,1.2],.26,.17,0xf6f2ff,14)}
    return;
   }
   act('Nana Jo',-.95,0,2.35,PI-.28,{sit:true,look:v==='ring'?0:.25+(S.who==='Sam'?.25:0),mood:.8});
   act('Sam',.95,0,2.35,PI+.3,{sit:true,look:-.3-(S.who==='Nana Jo'?.25:0),mood:v==='two'?.1:.7});
   bowl(-.75,1.08,1.62);bowl(.75,1.08,1.62);steam(.75,1.25,1.62);steam(-.75,1.25,1.62);
   if(v!=='two'&&v!=='ring'){act('Echo',-1.95,0,1.3,PI/2,{bare:v==='sunday',sit:true,mood:v==='sunday'?.9:.1,look:.2,gaze:.5*sin(S.t*.8),gest:{l:[-.16,1.36,.44],r:[.16,1.36,.44]}});bowl(-1.2,1.08,1.25)}
   if(v==='sunday'){act('Inez',1.95,0,1.3,-PI/2,{sit:true,mood:1,look:-.3});act('Mr. Bell',2.5,0,2.9,PI+.5,{mood:1,gest:{l:[-.2,1.3,.5],r:[.2,1.3,.5]}});bowl(1.2,1.08,1.25);tube([0,1.08,1.2],[0,1.17,1.2],.27,.3,0xc98a4e,14);tube([0,1.16,1.2],[0,1.18,1.2],.25,.25,0x8c2f4a,14)}
   if(v==='ring'){box(0,1.1,1.35,.5,.03,.36,0xe9d8b8);box(.25,1.12,1.5,.2,.05,.12,0x8d93a8)}
  },
  cams:{wide:[[0,2.1,-3.4,0,1.35,1.8,1.95],[0,1.8,-2.2,0,1.35,1.8,2]],jo:[[.55,1.78,-.1,-.9,1.42,2.3,3],[.25,1.76,.1,-.92,1.44,2.3,3.1]],sam:[[-.5,1.78,-.1,.95,1.45,2.3,3],[-.25,1.76,.1,.95,1.47,2.3,3.1]],echo:[[.95,1.8,.5,-1.9,1.45,1.35,2.8],[.75,1.76,.6,-1.9,1.45,1.35,2.9]],
   over:[[2.6,2.9,-1.2,0,1.1,1.7,2.1],[1.4,2.6,-1.7,0,1.2,1.7,2.1]],plate:[[1.5,1.95,.1,.35,1.3,1.35,2.5],[1.0,1.75,.15,.35,1.32,1.35,2.7]],late:[[2,1.6,2.7,0,1.3,.4,2.4],[1.5,1.5,2.4,.05,1.38,.4,2.6]],photo:[[1.2,2.6,1.5,1.5,3.36,3.8,2.7],[1.4,3.1,2.2,1.5,3.38,3.8,2.9]]}},

 // Hospital ward, second day of the storm.
 ward:{score:'lonely',city:false,lamp:[1.6,2.3,1.5,2.2],tint:[1.15,.86,.56],ambient:[.33,.40,.58],
  draw(){
   plank(8,8,0x5e7c8c,1);wall(0,2,4,8,4,.2,0x8fb6b8);wall(-3.6,2,1,.2,4,8,0x7fa6aa);wall(3.6,2,1,.2,4,8,0x7fa6aa);
   outside(-1.7,2.3,3.85,2.2,1.9,8);pane(-1.7,2.3,3.82,2.2,1.9,0x1a2248);
   for(let i=0;i<14;i++){const f=(S.t*1.6+i*.37)%1;box(-2.7+((i*.71)%2.1),3.1-f*1.6,3.79,.012,.16,.01,0xa9c6ff,6)}
   box(.3,.45,2.6,1.5,.3,2.6,0xd9dde8);box(.3,.66,2.5,1.4,.18,2.4,0xf6f2ff);box(.3,.78,1.9,1.44,.1,1.5,0x6fa6c8);box(.3,1.15,3.8,1.5,1.3,.1,0x8d93a8);box(.3,.95,3.35,1,.35,.35,0xffffff);
   box(1.6,.5,3.2,.6,1,.6,0xa3704e);tube([1.6,1,3.2],[1.6,1.35,3.2],.05,.05,0x8d93a8,8);tube([1.6,1.32,3.2],[1.6,1.62,3.2],.28,.16,0xffd9a0,12);glow([1.6,1.45,3.2],.9,0xffc27a,.6);
   act('Nana Jo',.3,.42,3.0,PI,{sit:true,shadow:false,look:.55,mood:.5,cast:1,gest:{l:[-.18,1.12,.44],r:[.2,1.15,.38]}});box(.3,.86,2.35,1.1,.2,1.1,0x6fa6c8);box(.1,1.03,2.45,.4,.02,.3,0xf6f2ff);
   box(-1.35,.5,1.9,.6,.08,.6,0x3a3350);box(-1.35,.25,1.9,.5,.5,.06,0x3a3350);
   act('Sam',-1.35,0,1.9,PI/2+.4,{sit:true,look:.1,lean:.12,mood:-.7,worry:true});
  },
  cams:{wide:[[-2.6,2.2,-2.4,-.1,1,2.4,2],[-1.6,1.9,-1.8,-.1,1.05,2.4,2.1]],jo:[[-1.1,1.6,.9,.3,1.6,2.95,3],[-.9,1.62,1.1,.3,1.62,2.95,3.1]],sam:[[.3,1.5,.9,-1.35,1.32,1.95,3],[.15,1.5,1.1,-1.35,1.34,1.95,3.1]],window:[[-.7,1.8,1.7,-1.8,2.3,3.9,2.2],[-1,1.9,2,-1.8,2.35,3.9,2.4]]}},

 // The door of substation nine.
 door:{score:'dread',city:false,lamp:[0,1.0,-1.1,1.6],tint:[1.25,.66,.3],ambient:[.30,.27,.52],
  draw(){
   const v=S.ver,burnt=v==='after',c=burnt?0x40384c:0x55477a;
   plank(14,9,0x3a3354,-1);wall(0,3,.6,14,7,.3,c);for(let i=0;i<10;i++)box(0,.45+i*.62,.43,14,.035,.03,shadeOf(c,.72));for(let i=0;i<34;i++)box(-6.8+(i*2.31)%13.6,.75+(i%9)*.62,.43,.035,.6,.03,shadeOf(c,.72));
   box(0,1.55,.42,2.5,3.2,.12,0x2a2442);
   if(burnt){box(-.5,1.5,.36,.9,2.9,.12,0x2b2028);box(.62,1.42,.05,.12,2.8,.95,0x4a2a30);box(0,1.4,.5,1.7,2.8,.05,0x0c0a14);for(let i=0;i<6;i++)glow([-.6+i*.25,.12+.08*sin(S.t+i),.1],.16,0xff6a2a,.35+.15*sin(S.t*3+i*2));
    tube([.15,.1,-.75],[.15,.16,-.75],.3,.3,0x4a4458,14);tube([.15,.13,-.75],[.15,.25,-.75],.2,.2,0xffc523,14);tube([.15,.2,-.75],[.15,.28,-.75],.08,.08,0x201a38,10);const h=.4+.35*sin(S.t*7);glow([.15,.25,-.75],.55,0xffd23a,h);for(let i=0;i<3;i++)zap([.15,.24,-.75],[.15+sin(S.t*9+i*2)*.45,.35+.1*i,-.75+cos(S.t*8+i*2)*.4],.012,0xffe07a,h,i+floor(S.t*18))}
   else{
    const bang=S.cam==='close'||S.cam==='slam'?max(0,sin(S.t*7.4))*(S.t%2.4<1.1?1:0):0;
    box(0,1.5,.32-.02*bang,2.05,3.0,.14,0x8c3b45);for(const y of [.7,2.3])box(0,y,.24,1.8,.09,.05,0x6d2c37);box(.78,1.45,.2,.09,.3,.12,0xc9b9a0);
    box(0,2.32,.24,.7,.5,.04,0xffd27a,6);for(const x of [-.18,0,.18])box(x,2.32,.21,.03,.5,.03,0x2a2442);
    box(0,.03,.2,2.05,.06,.07,0xff9a3c,6);for(const s of [-1,1])box(s*1.05,1.5,.3,.05,3,.05,0xff9a3c,6);
    glow([0,.1,.0],1.5,0xff8a2a,.4+.4*bang);glow([0,2.32,.1],.8,0xffc27a,.45+.4*bang);
    if(bang>.4)for(const s of [-1,1])for(let i=0;i<3;i++)tube([s*(1.3+i*.2),1.8+i*.28,.2],[s*(1.55+i*.2),1.95+i*.36,.2],.02,.01,0xffe9a8,4);
   }
   box(-1.75,2.7,.38,.9,.62,.06,0xffc523,6);for(const [a,b,d,e] of [[-.16,.2,.16,.2],[-.16,.2,-.16,0],[.16,.2,.16,-.2],[-.16,0,.16,0],[-.16,-.2,.16,-.2]])tube([-1.75+a,2.7+b,.33],[-1.75+d,2.7+e,.33],.03,.03,0x1c1730,5);
   for(let i=0;i<4;i++)tube([3.1+i*.3,0,.35],[3.1+i*.3,6,.35],.08,.08,0x6a5a88,8);
   // the payphone across the way
   if(v==='phone'){box(3.6,1.35,-1.4,.75,2.4,.6,0x2f6f9a);box(3.6,1.6,-1.72,.55,.8,.05,0x1c1730);box(3.45,1.65,-1.77,.16,.4,.08,0x8d93a8);box(3.6,2.6,-1.4,.85,.22,.7,0xffffff,6);glow([3.6,2.5,-1.7],1,0xbfe0ff,.6);act('Dario',3.55,0,-2.35,0,{shadow:false,...{}});}
   if(v==='walk'){const x=walkOn(.3,.62);act('Sam',x,0,-1.5,PI/2,{walk:1,bag:true,look:S.t<2.4?-.95:0,worry:true,mood:-.5})}
   if(v==='kneel')act('Sam',-.7,-.32,-1.1,.7,{sit:false,lean:.5,mood:-.6,worry:true,gest:{l:[-.1,.8,.6],r:[.2,.75,.62]}});
   if(v==='sit')act('Sam',-1.5,0,-.5,PI-.5,{sit:true,mood:-.9,worry:true});
  },
  cams:{wide:[[1.4,1.7,-7,.4,1.6,0,2],[.9,1.7,-5.6,.4,1.6,0,2]],close:[[.5,1.6,-3.1,0,1.6,.3,2.3],[.15,1.7,-1.9,0,1.75,.3,2.3]],slam:[[.0,.22,-1.7,0,.5,.3,2.1],[0,.25,-1.3,0,.6,.3,2.1]],walk:[[3.4,1.6,-4.6,1.3,1.5,-1,2.4],[4.9,1.55,-4.2,2.9,1.5,-1.2,2.4]],
   reel:[[.9,1.2,-2.6,.15,.3,-.7,2.5],[.45,.75,-1.8,.15,.25,-.75,2.7]],phone:[[1.4,1.6,-4.8,3.5,1.3,-1.8,2.3],[2,1.5,-4.4,3.5,1.3,-1.9,2.5]],glass:[[0,2.3,-1.5,0,2.32,.3,2.4],[0,2.32,-.75,0,2.32,.3,2.6]]}},

 // The bin behind Bell's Noodles.
 bin:{score:'lonely',city:false,lamp:[-1.9,3.1,-1.5,2.4],tint:[1.15,.72,.42],ambient:[.32,.32,.60],
  draw(){
   plank(14,9,0x342d50,-1);wall(0,3,1.6,14,7,.3,0x4c3f6e);for(let i=0;i<10;i++)box(0,.45+i*.62,1.43,14,.035,.03,0x372d54);
   box(-1.9,3.45,1.2,.9,.12,.8,0x201a38);box(-1.9,3.36,1.15,.5,.06,.4,0xffe0a8,6);glow([-1.9,3.25,1.1],1.2,0xffb347,.6);beam([-1.9,3.3,1.1],[-1.9,0,.6],.3,1.8,0xffa040,.13);
   box(-3.6,1.5,1.4,1.2,3,.1,0x8c3b45);box(-3.6,3.3,1.38,1.6,.4,.1,0xff9a4a,6);
   box(0,.72,.2,2.3,1.35,1.5,0x2f7f76);box(0,1.45,.2,2.45,.12,1.6,0x1f5650);box(0,2.15,1.05,2.4,1.4,.1,0x2f7f76);for(const s of [-1,1])box(s*.8,.1,-.35,.2,.2,.2,0x201a38);
   for(let i=0;i<5;i++)ball(-.85+i*.42,1.5+.08*sin(i*3),.2,.33,.22,.4,i%2?0x2a2340:0x3a3258,9,5);
   const inside=S.ver!=='empty';
   if(inside){const h=S.ver==='hum'?.5+.4*sin(S.t*7):0;
    base={x:.15,y:-.28,z:-.15,size:1,s:sin(PI+.35),c:cos(PI+.35)};ball(0,1.95,.06,.35,.37,.34,0xffc523,14,7);ball(0,1.88,.2,.29,.27,.25,0x201a38,12,6);box(0,1.94,.44,.42,.11,.08,0x30ffe5);for(const s of [-1,1])box(s*.34,1.9,.06,.07,.22,.2,0x332950);base=null;
    let q=[-.35,1.55,-.45];for(let i=1;i<=9;i++){const n=[-.42-.02*i,1.55-.14*i,-.62-.03*sin(i*1.4+S.t)];tri([q[0]-.16,q[1],q[2]],[q[0]+.16,q[1],q[2]],[n[0]+.16,n[1],n[2]],0xff3537);tri([q[0]-.16,q[1],q[2]],[n[0]+.16,n[1],n[2]],[n[0]-.16,n[1],n[2]],0xe02a30);q=n}
    tube([.72,1.58,-.2],[.72,1.58,-.36],.22,.22,0x51476e,14);tube([.72,1.58,-.36],[.72,1.58,-.4],.1,.1,0xffc523,10);if(h){glow([.72,1.58,-.4],.6,0xffd23a,h);for(let i=0;i<4;i++)zap([.72,1.6,-.4],[.72+sin(S.t*9+i*2)*.5,1.75+.13*i,-.4],.012,0xffe07a,h,i+floor(S.t*18))}}
   if(S.ver==='drop'||S.ver==='hum'){const near=S.ver==='hum';act('Sam',near?-.35:walkOn(-1.2,-.5),0,near?-1.55:-1.6,near?.2:-PI/2,{walk:near?0:1,mood:-.8,worry:true,lean:near?.2:.08,gest:near?{r:[.3,1.45,.6]}:null})}
   if(S.ver==='empty')act('Skyhook',0,0,-1.9,PI);
  },
  cams:{wide:[[-3.4,2.1,-6,-.2,1.3,0,2],[-2.4,2,-5.2,-.2,1.3,0,2]],close:[[1.1,2.2,-2.6,.15,1.62,-.2,2.6],[.6,2,-2,.15,1.6,-.2,2.8]],reel:[[1.5,1.9,-1.9,.72,1.6,-.35,2.6],[1.1,1.75,-1.5,.72,1.6,-.35,2.9]],hero:[[.5,.4,-5,0,1.5,-1.9,2.2],[.2,.5,-4.3,0,1.6,-1.9,2.4]]}},

 // A street at dusk: Sam on foot.
 street:{score:'neon',night:.55,power:1,
  draw(g){const z=walkOn(-26,1.5);cityMotion(g);lights(g);if(S.ver!=='bell')act('Sam',-3.1,0,z,0,{walk:1,bag:true,mood:S.ver==='sad'?-.8:.4,worry:S.ver==='sad',look:.25*sin(S.t*.7)});else act('Sam',-3.1,0,-20.2,-PI/2-.9,{bag:true,mood:-.5,worry:true});if(S.ver==='bell')act('Mr. Bell',-4.7,.08,-21.5,PI/2+.6,{mood:-.8,gest:{l:[-.45,1.35,.35],r:[.45,1.4+.15*sin(S.t*8),.4]}})},
  cams:{front:k=>{const z=-26+1.5*S.t;return [-2.3,1.35,z+4.4,-3.1,1.5,z,2.5]},side:k=>{const z=-26+1.5*S.t;return [.8,1.5,z+1.2,-3.1,1.45,z+.2,2.4]},feet:k=>{const z=-26+1.5*S.t;return [-2.4,.45,z+2.6,-3.1,.8,z,2.2]},high:k=>[2-2*k,9-2*k,-34+3*k,-2.6,1,-18,1.9],behind:k=>{const z=-26+1.5*S.t;return [-2.5,1.9,z-3.6,-3,1.7,z+4,1.9]},shop:[[-1.3,1.7,-25.4,-3.9,1.5,-21.2,2.3],[-1.5,1.65,-25,-4,1.52,-21.2,2.45]]}},

 // Rooftops at the center of town. Versions: solo, duo, trio.
 roof:{score:'hope',night:.35,power:1,
  draw(g){
   const [x,z]=[15,23.2],y=roofOf(15,15);cityMotion(g);lights(g);
   const v=S.ver,wind=.3*sin(S.t*.6);
   act('Skyhook',x,y,z,S.cam==='leap'?0:.12*wind,{speed:5,look:v==='solo'?0:.2,sit:v==='sit',gest:v==='sit'?{l:[-.28,1.02,.42],r:[.28,1.02,.42]}:null});
   if(v!=='solo')act('Echo',x+1.35,y,z+.05,-.1,{speed:5,sit:v==='sit',look:S.who==='Echo'?-.5:-.15,bare:false,gest:v==='sit'?{l:[-.28,1.02,.42],r:[.28,1.02,.42]}:null});
   if(v==='trio')act('Inez',x-1.4,y,z-.1,.1,{mood:.6,look:.35});
  },
  cams:{back:()=>{const y=roofOf(15,15);return [16.5-.5*S.k,y+2.1,23.2-5.6+1.3*S.k,15.4,y+2,23.4,1.95]},front:()=>{const y=roofOf(15,15);return [15.6+1.6-S.k*1.2,y+1.2,23.2+5.2-.6*S.k,15.5,y+1.5,23.2,2.3]},wide:()=>{const y=roofOf(15,15),a=-.9+.35*S.k;return [15.4+sin(a)*7.4,y+2.7,23.2-cos(a)*7.4,15.4,y+1.7,23.4,2]},echo:()=>{const y=roofOf(15,15);return [15.7-.3*S.k,y+1.75,26.2,16.35,y+1.75,23.2,2.9]},hero:()=>{const y=roofOf(15,15);return [15.7-.2*S.k,y+1.75,26.3,15,y+1.75,23.2,2.9]},low:()=>{const y=roofOf(15,15);return [15.9,y-.3+.3*S.k,27.4,15.4,y+2,23,2]},inez:()=>{const y=roofOf(15,15);return [14.4-.2*S.k,y+1.7,26,13.6,y+1.75,23.1,2.9]}}},

 // West Harbor, by the water.
 pier:{score:'neon',night:.62,power:0,
  draw(g){
   cityMotion(g);lights(g);const v=S.ver;
   for(const [x,z,c] of [[-113,-24,0x8c4a3a],[-113,-21.2,0x3a6f8c],[-110.4,-22.4,0xa8703a]])box(x,.7,z,2.3,1.4,2.3,c),box(x,.7,z,2.34,.12,2.34,0x201a38);
   box(-113,2.0,-22.8,2.1,1.3,2.1,0x6a4a8c);
   if(v==='inez'){box(-108.2,.45,-27,.9,.9,.9,0xa8703a);box(-108.2,1.05,-27,.6,.05,.42,0x201a38);box(-108.2,1.27,-26.8,.6,.4,.04,0x7ff5e6,6);glow([-108.2,1.27,-27],.9,0x2effdf,.55);act('Inez',-108.2,0,-28,0,{lean:.12,mood:-.3,worry:true,look:S.who==='Inez'?.4*sin(S.t*.8):0,gest:S.who==='Inez'?null:{l:[-.18,1.12,.55],r:[.18,1.12,.55]}})}
   if(v==='meet'){act('Inez',-108.2,0,-27,PI/2,{mood:.4,gest:{l:[-.42,1,.1],r:[.1,1.35,.5]}});act('Skyhook',-105.6,0,-27,-PI/2,{look:.1})}
   if(v==='rivet'||v==='mug'){act('Rivet',-109.6,0,-27,PI-.5,{look:.2,gest:v==='mug'?{r:[.2,1.62,.5]}:{l:[-.62,1.0,.2],r:[.62,1.0,.2]}});if(v==='mug'){const k=[sin(PI-.5),cos(PI-.5)];base={x:-109.6,y:0,z:-27,size:1.21,s:k[0],c:k[1]};tube([.2,1.62,.6],[.2,1.86,.6],.11,.12,light,12);base=null}
    tube([-114,0,-31],[-114,13,-31],.35,.3,0xc25a3a,6);tube([-114,13,-31],[-104,15.5,-26],.28,.2,0xc25a3a,6);tube([-105,15.2,-26.5],[-105,7+.4*sin(S.t),-26.5],.03,.03,0x201a38,4);box(-105,6.6+.4*sin(S.t),-26.5,1.4,.8,1.4,0x3a6f8c)}
   if(v==='crew')for(let i=0;i<4;i++)citizen({x:-110+i*1.5,y:0,z:-27+.5*(i%2),skin:i,coat:i*2+1,heading:PI,phase:S.t*.3},S.t);
  },
  cams:{water:[[-101,3,-31,-134,8,-12,1.8],[-103,2.5,-30.6,-134,8,-12,1.85]],inez:[[-107.2,1.5,-24.4,-108.2,1.5,-28,2.7],[-107.6,1.5,-25,-108.2,1.52,-28,2.9]],rivet:[[-106.4,.7,-31.4,-109.6,1.8,-27,2.1],[-106.9,.9,-30.9,-109.6,1.95,-27,2.3]],face:[[-107.6,1.9,-30,-109.6,2.2,-27,2.9],[-107.8,1.95,-29.7,-109.6,2.25,-27,3.1]],two:[[-106.9,1.7,-31.6,-106.9,1.35,-27,2.4],[-106.9,1.6,-31,-106.9,1.4,-27,2.5]],wide:[[-101,3.4,-36,-109,2,-26,2],[-102.4,3,-35,-109,2,-26,2.1]]}},

 // Sideband's van: every station at once.
 studio:{score:'neon',city:false,lamp:[0,2.2,-1.6,1.7],tint:[.45,1.05,1.05],ambient:[.42,.24,.52],
  draw(){
   plank(9,8,0x2a2442,1);wall(0,2,3.2,9,4.4,.2,0x2f2750);wall(-3.6,2,0,.2,4.4,8,0x282046);wall(3.6,2,0,.2,4.4,8,0x282046);
   for(let i=0;i<24;i++){const h=.12+1.35*abs(sin(S.t*(3+i%5)+i*1.7))*(S.who==='Sideband'?1:.3);box(-3+i*.26,1.1+h/2,3.05,.17,h,.05,i%3===0?0xff5fa8:i%3===1?0x2effdf:0xffc93a,6)}
   glow([0,1.7,2.8],2.6,0xff5fa8,.25);
   for(const s of [-1,1])for(let i=0;i<3;i++){box(s*2.9,.55+i*.85,1.7,1,.78,.8,0x1c1730);tube([s*2.9,.55+i*.85,1.29],[s*2.9,.55+i*.85,1.24],.3,.3+.03*sin(S.t*14),0x51476e,14);tube([s*2.9,.55+i*.85,1.24],[s*2.9,.55+i*.85,1.22],.12,.12,0x2effdf,10)}
   box(0,.95,.1,3.4,.12,.8,0x51476e);for(let i=0;i<14;i++)box(-1.5+i*.23,1.03,.05+.2*sin(i*2),.08,.05,.16,i%3?0xfff0c0:0xff4326,6);
   tube([.0,1.02,-.15],[.0,1.72,-.18],.02,.02,0x8d93a8,6);ball(0,1.78,-.2,.085,.12,.085,0x8d93a8,10,6);
   box(-1.2,2.75,3.0,1.5,.5,.06,0xff2f4a,6);glow([-1.2,2.75,2.9],1.1,0xff2f4a,.45+.15*sin(S.t*3));
   act('Sideband',0,0,1.05,PI,{look:.25*sin(S.t*1.6),gest:{l:[-.5,1.15,.5],r:S.who==='Sideband'?[.36,1.7+.12*sin(S.t*3),.4]:[.5,1.15,.5]}});
  },
  cams:{wide:[[1.6,1.7,-3.6,0,1.6,1,2],[.7,1.6,-3,0,1.65,1,2.1]],face:[[-.6,1.75,-1.9,0,1.98,1,2.6],[-.15,1.8,-1.6,0,2.02,1,2.8]],low:[[1,.6,-2,0,1.8,1,2],[.4,.7,-1.9,0,1.85,1,2.1]]}},

 // Crown's roof: the tallest in the city.
 throne:{score:'dread',night:.93,power:0,
  draw(g){
   cityMotion(g);lights(g);const x=45,z=76,y=roofOf(45,75);
   for(let i=0;i<3;i++)box(x,y+.12+i*.22,z+1+i*.4,5-i*1,.24,4-i*.9,0x3a2f5c);box(x,y+1.55,z+2.4,1.9,1.9,.35,0x5a3a8c);for(const s of [-1,1]){box(x+s*1.05,y+1.1,z+1.8,.3,1.2,1.2,0x5a3a8c);tube([x+s*1.05,y+2.4,z+2.4],[x+s*1.35,y+4,z+2.5],.13,.02,0xffbf14,6)}
   for(let i=0;i<16;i++){const a=i*TAU/16,r=4.6;const X=x+cos(a)*r,Z=z+1.6+sin(a)*r*.8;tube([X,y,Z],[X,y+1.5+.5*(i%3),Z],.05,.05,0x201a38,5);box(X,y+1.65+.5*(i%3),Z,.24,.3,.24,0xffd98a,6);glow([X,y+1.65+.5*(i%3),Z],.8,0xffb347,.4)}
   box(x,y+.02,z-3,2.2,.05,6,0x8c2f4a);
   if(S.ver==='two')act('Skyhook',x,y,z-4.6,0,{});
   act('Crown',x,y+.62,z+.7,PI,{look:.18*sin(S.t*.6),gest:S.who==='Crown'?{r:[.75,1.55+.1*sin(S.t*2),.35],l:[-.55,1.1,.35]}:{l:[-.62,1.05,.2],r:[.62,1.05,.2]}});
  },
  cams:{wide:()=>{const y=roofOf(45,75);return [45+3.6-1.8*S.k,y+1.1,76-8.5+S.k,45,y+2.4,77,2]},face:()=>{const y=roofOf(45,75);return [45-.9+.5*S.k,y+1.7,76-3.4,45,y+2.75,76.7,2.7]},over:()=>{const y=roofOf(45,75);return [45+.9,y+2.3,76-7.4+.5*S.k,45,y+2.3,77,2.1]},city:()=>{const y=roofOf(45,75);return [45-6+3*S.k,y+7,76+13,45,y+1.5,70,1.9]}}},

 // Echo's nest of stolen footage.
 nest:{score:'lonely',night:1,power:1,storm:.4,
  draw(g){
   cityMotion(g);lights(g);weather(g);const x=15,z=44,y=roofOf(15,45);
   for(let i=0;i<9;i++){const c=i%5-2,r=floor(i/5),X=x+c*1.35+(r?.65:0),Y=y+.8+r*1.05,Z=z+2.4+abs(c)*-.25;box(X,Y,Z,1.2,.9,.4,0x1c1730);box(X,Y,Z-.22,1.05,.75,.03,0x20386a,6);
    // each one replays a swing
    const a=1.1*sin(S.t*1.6+i),q=[X+sin(a)*.3,Y+.28-cos(a)*.42,Z-.25];tube([X,Y+.33,Z-.25],q,.01,.01,0x7ff5e6,3);box(q[0],q[1],Z-.26,.09,.12,.02,0xffc523,6);box(X-.35,Y-.28,Z-.25,.25,.1,.01,0x35508a,6)}
   glow([x,y+1.2,z+1.8],3.2,0x4a8cff,.35);
   box(x+3.4,y+.35,z+.4,.8,.7,.8,0x51476e);box(x+3.4,y+.72,z+.4,.34,.02,.26,0xf6f2ff);
   const bare=S.ver==='bare';act('Echo',x+.3,y,z,S.ver==='back'?0:PI+.35,{bare,sit:S.ver!=='stand',look:S.ver==='back'?0:.3*sin(S.t*.5),mood:-.5,worry:true,gest:{l:[-.2,1.15,.5],r:[.2,1.15,.5]}});
  },
  cams:{wide:()=>{const y=roofOf(15,45);return [15+4.6-1.5*S.k,y+2.3,44-6.5+S.k,15,y+1.2,45,2]},face:()=>{const y=roofOf(15,45);return [15-.9+.5*S.k,y+1.35,44-2.7,15.3,y+1.5,44,2.8]},screens:()=>{const y=roofOf(15,45);return [15+1.8-1.6*S.k,y+1.6,44-1.2,15-.2*S.k,y+1.3,46.4,2.2]},cake:()=>{const y=roofOf(15,45);return [15+2.7,y+1.6-.2*S.k,44-1.1,15+3.4,y+.75,44.4,2.8]}}},

 // The grid workshop. Version then: eleven years ago, two people at one bench.
 shop:{score:'lonely',city:false,lamp:[0,2.3,.4,2.3],tint:[1.25,.92,.58],ambient:[.28,.30,.50],
  draw(){
   const then=S.ver==='then',hum=S.ver==='reel'||then;
   plank(9,8,0x5a4038,1);wall(0,2,3.4,9,4.4,.2,0x3f5a6a);wall(-4,2,0,.2,4.4,8,0x38505e);wall(4,2,0,.2,4.4,8,0x38505e);
   box(-1.6,2.5,3.27,2.6,1.7,.06,0x2a4a7a);for(let i=0;i<7;i++)tube([-2.7+i*.36,1.85+.7*abs(sin(i*2.1)),3.22],[-2.4+i*.36,1.85+.7*abs(sin((i+1)*2.1)),3.22],.018,.018,0xbfe0ff,4);
   for(let i=0;i<6;i++){box(1+i*.4,2.9,3.25,.06,.5+.14*(i%3),.05,0x8d93a8);box(1+i*.4,2.6,3.25,.12,.2,.06,[0xff5a4a,0xffc523,0x2f8f86][i%3])}
   hangLamp(0,2.35,.5,0xffc523);table(0,.6,3.2,1.2,1.02,0x8c5a3c);
   box(-1.1,1.15,.6,.5,.16,.35,0x51476e);for(let i=0;i<5;i++)tube([.7+i*.16,1.07,.5+.1*sin(i*3)],[.7+i*.16,1.1,.5+.1*sin(i*3)],.05,.05,0xc9b9a0,8);
   // the reel, on the bench
   if(hum){tube([0,1.08,.45],[0,1.2,.45],.18,.18,0xffc523,14);tube([0,1.2,.45],[0,1.24,.45],.07,.07,0x201a38,9);const h=.35+.3*sin(S.t*6);glow([0,1.22,.45],.5,0xffd23a,h)}
   if(then){act('Inez',-.75,0,1.6,PI-.2,{mood:.9,look:.35,lean:.1,gest:{l:[-.2,1.15,.55],r:[.2,1.15,.55]}});act('Conductor',.75,0,1.6,PI+.2,{bare:true,shut:true,mood:.6,look:-.2,lean:.12,gest:{l:[-.15,1.15,.55],r:[.2,1.2,.55]}})}
   else{act('Inez',-.45,0,1.6,PI,{mood:-.6,worry:true,look:S.who==='Inez'?.2*sin(S.t):-.1,lean:.1,gest:{l:[-.25,1.12,.5],r:hum?[.25,1.25,.6]:[.25,1.12,.5]}});if(S.ver==='sam'||S.ver==='mask')act(S.ver==='mask'?'Skyhook':'Sam',1.35,0,1.35,PI+.7,{mood:-.4,worry:true,look:-.2});
    box(1.5,.52,2.75,.55,.07,.55,0x6b3b34);box(1.5,.95,3,.55,.8,.06,0x6b3b34);box(1.5,.26,2.75,.45,.5,.45,0x55302b)}
  },
  cams:{wide:[[1.8,2.2,-3.4,0,1.3,1.3,2],[.9,2,-2.8,0,1.35,1.3,2.1]],inez:[[.3,1.55,-.9,-.45,1.62,1.6,2.9],[.1,1.55,-.7,-.45,1.64,1.6,3.1]],vale:[[0,1.5,-.9,.75,1.62,1.6,2.9],[.15,1.52,-.7,.75,1.64,1.6,3.1]],reel:[[.7,1.9,-.8,0,1.15,.45,2.7],[.3,1.65,-.4,0,1.15,.45,2.9]],chair:[[.2,1.5,.9,1.5,.75,2.8,2.6],[.45,1.45,1.1,1.5,.78,2.8,2.8]],sam:[[-.4,1.6,-1.1,1.35,1.6,1.35,2.8],[-.2,1.6,-.9,1.35,1.62,1.35,3]]}},

 // The Evening Ledger, after midnight.
 news:{score:'neon',city:false,lamp:[-1.1,2.0,.2,2],tint:[1.2,.95,.55],ambient:[.26,.30,.50],
  draw(){
   plank(9,8,0x4a3a3e,1);wall(0,2,3.4,9,4.4,.2,0x4a5570);wall(-4,2,0,.2,4.4,8,0x414b64);wall(4,2,0,.2,4.4,8,0x414b64);
   outside(1.3,2.5,3.25,3,2,5);for(let i=0;i<11;i++)box(1.3,1.6+i*.18,3.15,3,.035,.09,0xc9b9a0);
   for(let i=0;i<5;i++){box(-2.9+(i%3)*.8,2.9-floor(i/3)*.9,3.27,.65,.75,.03,0xefe6cf);box(-2.9+(i%3)*.8,3.1-floor(i/3)*.9,3.24,.5,.13,.02,0x1d1822);box(-2.9+(i%3)*.8,2.8-floor(i/3)*.9,3.24,.5,.28,.02,0x6a6478)}
   table(0,.5,3.4,1.4,1.02,0x6b4030);
   box(.1,1.18,.75,.85,.22,.55,0x2f3a46);box(.1,1.3,.9,.95,.1,.2,0x1c1730);if(S.ver==='type')box(.1,1.5,.92,.5,.42,.02,0xf6f2ff);for(let i=0;i<8;i++)box(-.2+i*.085,1.31,.6+.05*(i%2),.05,.03,.05,light);
   tube([-1.1,1.06,.7],[-1.1,1.55,.7],.03,.03,0x8d93a8,6);tube([-1.1,1.5,.6],[-1.1,1.72,.75],.24,.1,0x2f8f86,12);glow([-1.1,1.5,.55],.7,0xffd08a,.6);
   for(let i=0;i<4;i++)box(1.2,1.09+i*.04,.6,.55-.03*i,.035,.7,0xe9e0c9);tube([.95,1.06,.1],[.95,1.24,.1],.09,.1,0x8c3b45,10);steam(.95,1.3,.1,.8);
   if(S.ver==='phone'){box(-.55,1.12,.2,.34,.14,.3,0x1c1730)}
   act('Vera Pike',.1,0,1.75,PI,{sit:true,look:S.ver==='two'?-.5:.15*sin(S.t*.7),mood:S.ver==='two'?.1:-.5,gest:S.ver==='type'?{l:[-.17,1.62+.03*sin(S.t*17),.72],r:[.17,1.62+.03*sin(S.t*21),.72]}:S.ver==='phone'?{r:[.3,1.9,.12]}:null});
   if(S.ver==='two')act('Skyhook',2.35,0,1.9,-PI/2-.4,{look:.1});
   if(S.ver==='sam')act('Sam',2.1,0,1.3,-PI/2-.6,{mood:-.5,worry:true});
  },
  cams:{wide:[[-2.2,2.1,-3.2,.3,1.35,1.4,2],[-1.3,1.9,-2.8,.3,1.4,1.4,2.1]],face:[[-.8,1.85,-1,.1,1.5,1.75,2.7],[-.5,1.8,-.8,.1,1.52,1.75,2.9]],keys:[[.8,1.85,-.4,.1,1.3,.75,2.6],[.5,1.75,-.2,.1,1.32,.75,2.7]],two:[[1.2,1.7,-2.4,1.2,1.5,1.8,2.2],[1.2,1.65,-1.9,1.2,1.5,1.8,2.3]]}},

 // Bell's Noodles.
 bell:{score:'warm',city:false,lamp:[0,2.6,.2,2.5],tint:[1.3,.78,.42],ambient:[.40,.27,.40],
  draw(){
   plank(9,8,0x6b3b34,1);wall(0,2,3.4,9,4.4,.2,0xb5543e);wall(-4,2,0,.2,4.4,8,0x9a4636);wall(4,2,0,.2,4.4,8,0x9a4636);
   for(let i=0;i<5;i++){box(-2.6+i*1.3,3.15,3.2,.9,.7,.05,0xefe6cf);box(-2.6+i*1.3,3.25,3.16,.6,.08,.02,0x1d1822);box(-2.6+i*1.3,3.05,3.16,.45,.06,.02,0xb5543e)}
   for(const x of [-2,0,2])hangLamp(x,2.65,.9,0xd84a3a);
   box(0,.55,1,6.6,1.1,.8,0x7a4a38);box(0,1.13,1,6.8,.09,1,0xe0a878);
   for(const x of [-1.7,1.9]){tube([x,1.17,2.7],[x,1.75,2.7],.42,.42,0x8d93a8,14);tube([x,1.74,2.7],[x,1.76,2.7],.38,.38,0xffb347,14);steam(x,1.85,2.7,1.6)}box(0,.6,2.75,6,1.15,.8,0x51476e);
   for(let i=0;i<4;i++){tube([-2.1+i*1.4,.0,-.35],[-2.1+i*1.4,.72,-.35],.05,.05,0x8d93a8,8);tube([-2.1+i*1.4,.7,-.35],[-2.1+i*1.4,.8,-.35],.26,.26,0xd84a3a,12)}
   act('Mr. Bell',0,0,1.95,PI,{mood:S.ver==='mad'?-1:.6,look:S.ver==='mad'?-.35:.2,gest:S.ver==='mad'?{l:[-.4,1.75,.3],r:[.4,1.7+.1*sin(S.t*9),.35]}:S.ver==='serve'?{l:[-.2,1.35,.6],r:[.2,1.35,.6]}:null});
   if(S.ver==='serve'||S.ver==='night'){bowl(0,1.18,1.0);steam(0,1.35,1)}
   if(S.ver!=='night')act('Sam',1.35,0,-.35,S.ver==='mad'?-.45:-.5,{sit:false,bag:S.ver==='mad',mood:-.3,worry:S.ver==='mad'});
   if(S.ver==='kid'||S.ver==='serve')act('Dario',-1.0,.0,-.2,.35,{mood:.4});
   if(S.ver==='night'){box(-3.2,1.5,3.28,1.3,2.9,.08,0x1a1f42,6);box(-3.8,1.5,2.75,.1,2.9,1,0x8c5a3c);glow([-3.2,1.6,3],1.6,0x7a9cff,.35)}
  },
  cams:{wide:[[-1.8,1.9,-4.2,.2,1.35,1,2],[-1,1.8,-3.6,.2,1.4,1,2.1]],bell:[[.7,1.6,-.8,0,1.7,1.95,2.7],[.35,1.6,-.5,0,1.72,1.95,2.9]],sam:[[3.2,1.75,1.1,1.35,1.6,-.35,2.6],[3,1.72,.9,1.35,1.62,-.35,2.8]],kid:[[-2.7,1.45,.75,-1,1.18,-.2,2.5],[-2.5,1.42,.6,-1,1.2,-.2,2.7]],door:[[-.6,1.9,-1.4,-3,1.5,3,2],[-1.2,1.8,-.6,-3.1,1.5,3,2.1]]}},

 // The room across from substation nine, where Vale sat and counted.
 chair:{score:'dread',city:false,lamp:[0,1.7,4.6,2.2],tint:[1.2,.55,.26],ambient:[.27,.25,.42],
  draw(){
   plank(9,9,0x3a2c38,1);wall(-2.6,2,4,3.4,4.4,.2,0x33284a);wall(2.6,2,4,3.4,4.4,.2,0x33284a);wall(0,.45,4,2,.9,.2,0x33284a);wall(0,3.8,4,2,1,.2,0x33284a);wall(-3.8,2,0,.2,4.4,9,0x2b2140);wall(3.8,2,0,.2,4.4,9,0x2b2140);
   box(0,2.1,4.35,2,2.4,.04,0x3a2540,6);box(.1,1.85,4.32,.6,1.25,.03,0x8c3b45,6);const f=.6+.4*abs(sin(S.t*6)*sin(S.t*2.3));glow([.1,1.6,4.2],1.7,0xff7a2a,.7*f);box(.1,1.24,4.3,.7,.05,.02,0xffa040,6);
   for(const x of [-1,0,1])box(x,2.1,4,.08,2.4,.12,0x1c1730);box(0,2.1,4,2,.07,.12,0x1c1730);beam([0,2,4],[0,.05,-.6],.9,1.7,0xff8a3a,.12*f);
   box(0,.55,1.2,.62,.08,.62,0x6b3b34);box(0,1.05,.92,.62,.95,.07,0x6b3b34);for(const a of [-1,1])for(const b of [-1,1])box(a*.25,.27,1.2+b*.25,.07,.54,.07,0x55302b);
   if(S.ver==='vale')act('Conductor',0,.05,1.25,0,{bare:true,sit:true,mood:-.6,look:S.who==='Conductor'?.25*sin(S.t*.6):0,gest:{l:[-.22,1.06,.42],r:[.24,1.08+.05*(sin(S.t*6)>.7?1:0),.42]}});
   if(S.ver==='coat'){box(0,1.1,.9,.68,.8,.16,0x4a5a7a);box(0,.62,1.2,.5,.06,.4,0x4a5a7a)}
   if(S.ver==='echo')act('Echo',-1.1,0,.4,.5,{look:-.2});
  },
  cams:{back:[[.9,1.9,-2.6,0,1.5,4,2],[.5,1.75,-1.8,0,1.55,4,2.1]],face:[[-1.2,1.25,3.3,0,1.4,1.2,2.6],[-.7,1.3,3.1,0,1.45,1.2,2.8]],window:[[0,1.7,1.9,0,1.85,4.3,2],[0,1.75,2.7,.05,1.85,4.3,2.1]],empty:[[1.7,1.6,-1.6,0,.8,1.2,2.2],[1.1,1.4,-1,0,.85,1.2,2.4]]}},

 // The last roof. Storm, coils, and one man conducting.
 tower:{score:'storm',night:1,power:1,storm:1,
  draw(g){
   cityMotion(g);lights(g);weather(g);const x=45,z=76,y=roofOf(45,75),v=S.ver;
   for(const s of [-1,1])for(let i=0;i<2;i++){const X=x+s*(3.6+i*2.2),Z=z+2-i*3;tube([X,y,Z],[X,y+4.4,Z],.34,.2,0x3a3458,9);for(let j=0;j<5;j++)hoop(point(X,y+1.2+j*.7,Z),0,.55-.05*j,.05,j%2?0xb8ff2e:0x8d93a8,12);glow([X,y+4.6,Z],1.3,0xb8ff2e,.5+.3*sin(S.t*9+i+s));if(sin(S.t*5+i*2+s)>.2)zap([X,y+4.6,Z],[x+s*.6,y+3.1,z+1],.05,0xc8ff3a,.8,i+floor(S.t*16))}
   if(v!=='fallen'){tube([x,y,z-1.1],[x,y+1.15,z-1.1],.04,.04,0x201a38,6);box(x,y+1.3,z-1.1,.85,.5,.05,0x51476e);box(x,y+1.32,z-1.14,.7,.38,.02,0xf6f2ff)}
   const bare=v==='bare'||v==='fallen';
   if(v==='fallen'){act('Conductor',x,y,z+.6,PI,{bare:true,sit:false,lean:.35,mood:-.8,worry:true,gest:{l:[-.3,.9,.3],r:[.3,.9,.3]}});act('Inez',x-1,y,z+.3,PI/2+.3,{mood:.2,worry:true,gest:{r:[.3,1.25,.6]}});act('Echo',x+1.5,y,z-.6,-1.95,{bare:true,mood:-.3,worry:true})}
   else act('Conductor',x,y,z+.6,PI,{bare,mood:-.3,cast:S.who==='Conductor'&&!bare?1+S.t%1:0,look:.1});
   if(v==='all'){act('Skyhook',x-.2,y,z-5,0);act('Echo',x+1.4,y,z-5.2,0);act('Inez',x-1.7,y,z-5.3,0,{worry:true,mood:-.4})}
  },
  cams:{wide:()=>{const y=roofOf(45,75);return [45+5-2.5*S.k,y+1.2+.6*S.k,76-9,45,y+2.4,77,1.9]},face:()=>{const y=roofOf(45,75);return [45-.7+.5*S.k,y+1.7,76-2.7,45,y+2.15,76.6,2.6]},over:()=>{const y=roofOf(45,75);return [45+.6,y+2.5,76-8.6+S.k,45,y+2,77,2.1]},rise:()=>{const y=roofOf(45,75);return [45-8+3*S.k,y-5+9*S.k,76-17+3*S.k,45,y+1.5,75,2]},echo:()=>{const y=roofOf(45,75);return [45+.6-.2*S.k,y+1.7,76-2.9,46.5,y+1.6,75.4,2.7]},low:()=>{const y=roofOf(45,75);return [45-1.6+.6*S.k,y+1.0,76-3.1,45-.2,y+1.45,76.6,2.3]}}},

 // Two hundred and six steps.
 stairs:{score:'storm',city:false,lamp:[0,4.2,-1,2.6],tint:[1.2,.7,.4],ambient:[.38,.42,.68],
  draw(){
   for(let i=0;i<9;i++)box(0,.12+i*.25,-1+i*.42,3.6,.25,.45,shadeOf(0x5b5278,.8+.04*i));for(const s of [-1,1]){wall(s*2,3,1,.2,7,8,0x3f3860);for(let i=0;i<9;i++)box(s*1.75,.9+i*.25,-1+i*.42,.05,1.1,.05,0x201a38)}wall(0,4.6,3,4,5,.2,0x352e54);box(0,3.6,2.85,1.3,2.3,.08,0xb8ff9a,6);glow([0,3.6,2.6],1.9,0xb8ff2e,.45+.2*sin(S.t*7));plank(6,5,0x342d50,-3);
   const u=min(1.4,S.t*.16);act('Inez',-.75,.12+.25*2,-1+.84,0,{mood:-.2,worry:true,look:S.who==='Inez'?1.0:.2});act('Skyhook',.75,.12+.25*2,-1+.84,-.2,{look:-.5});act('Echo',.1,0,-2.3,.0,{bare:S.ver==='bare',look:.15,mood:-.2,worry:true});
  },
  cams:{back:[[1.2,1.3,-5.6,0,1.9,1,2],[.7,1.5,-5,0,2,1,2]],front:[[.3,2.6,2.4,0,1.9,-.5,2.2],[.1,2.5,2.1,0,1.95,-.5,2.4]],inez:[[.5,2.35,1.6,-.75,2.2,-.2,2.8],[.3,2.35,1.4,-.75,2.22,-.2,3]],echo:[[1.0,1.75,-.75,.1,1.62,-2.3,2.3],[.75,1.75,-.7,.1,1.64,-2.3,2.45]]}},

 // Morning.
 dawn:{score:'hope',night:0,power:1,
  draw(g){
   cityMotion(g);lights(g);
   if(S.ver==='crowd'){for(let i=0;i<16;i++)citizen({x:-6+(i%6)*2.3+.4*sin(i*5),y:0,z:34+floor(i/6)*1.9,skin:i%5,coat:i%7,heading:PI+.2*sin(i),phase:0,height:.9+.12*sin(i*3)},S.t+i,i%3!==0);return}
   sets.roof.draw(g);
  },
  cams:{crowd:[[2.6,1.2,27.5,0,1.9,36,2],[.6,1.5,28.4,0,2.2,36,2]],sky:k=>[4,18+10*k,-30+8*k,3,20+6*k,60,1.8],back:()=>sets.roof.cams.back(),wide:()=>sets.roof.cams.wide(),front:()=>sets.roof.cams.front(),echo:()=>sets.roof.cams.echo(),hero:()=>sets.roof.cams.hero()}},

 // Black, for words alone.
 black:{score:null,city:false,lamp:[0,1,0,.01],tint:[0,0,0],ambient:[0,0,0],draw(){box(0,0,2,40,40,.1,0)},cams:{card:[[0,0,-4,0,0,0,2]]}}
};

const soften=k=>k*k*(3-2*k);
// Point the lens for this instant. The focus follows whatever the camera looks at.
function aimLens(set,cam,k,still){
 S.k=still?1:soften(k);
 const c=set.cams[cam]||Object.values(set.cams)[0],v=typeof c==='function'?c(S.k):c[0].map((q,i)=>lerp(q,(c[1]||c[0])[i],S.k));
 const [ex,ey,ez,lx,ly,lz,tight=2.2]=v,dx=lx-ex,dy=ly-ey,dz=lz-ez,h=still?0:.004,zoom=tight*.86,wide=innerWidth>innerHeight;
 return {eye:[ex+h*2*sin(S.t*1.1),ey+h*2*sin(S.t*1.7+1),ez],yaw:atan2(dx,dz)+h*sin(S.t*.9),pitch:-atan2(dy,hypot(dx,dz))+(wide?.17:.09)/zoom+h*sin(S.t*1.3+2),roll:h*.7*sin(S.t*.7),zoom,focus:hypot(dx,dy,dz)};
}
