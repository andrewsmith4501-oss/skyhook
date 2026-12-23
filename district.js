'use strict';
// Storefront artwork and the ground shadow mask share one GPU texture.
function districtAtlas(gl,program){
 const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=2048;
 const c=atlas.getContext('2d');
 const signs=['BAIT & TACKLE','PIER 09','PORT COFFEE','HARBOUR','NORTH DOCKS','FISH MARKET','ARCADE','NIGHT OWL','CITY DINER','METRO • 24','RECORDS','RADIO 88','NOVA','SUSHI','HORIZON','EAST HOTEL'];
 const cols=['#ff9650','#76fff2','#ff4c5d','#fed44a'];
 for(let i=0;i<16;i++){
  const x=i%2*512,y=floor(i/2)*128,c1=cols[i%4];
  c.fillStyle='#1a1832';c.fillRect(x,y,512,128);
  c.fillStyle=c1;c.fillRect(x+6,y+5,500,118);
  if(i%3){
   c.fillStyle='#211936';c.fillRect(x+12,y+11,488,106);
  }
  c.font='italic 900 64px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=i%3?c1:'#241834';
  c.fillText(signs[i],x+256,y+67,455);
 }
 c.save();c.translate(512,1536);c.scale(4,4);
 c.fillStyle='#eeeeee';c.fillRect(-128,-128,256,256);
 c.fillStyle='#494949';
 for(const b of buildings){
  const l=b.x-b.w,r=b.x+b.w,f=b.z-b.d,k=b.z+b.d,x=-b.h*.44,z=-b.h*1.9;
  c.beginPath();c.moveTo(l,f+z);c.lineTo(r+x,f+z);c.lineTo(r,f);c.lineTo(r,k);c.lineTo(l,k);c.lineTo(l+x,k+z);c.lineTo(l+x,f+z);c.fill();
 }
 // Ambient occlusion, pools of light and tree shadows.
 for(const b of blocks){
  if(!b.park){
   c.fillStyle='#19191959';c.fillRect(b.x-b.w-.47,b.z-b.d-.47,2*b.w+.94,2*b.d+.94);
  }
  for(const sign of [-1,1]){
   const x=b.x+sign*11.4,z=b.z+sign*8.47;
   const grad=c.createRadialGradient(x,z,0,x,z,3.9);
   grad.addColorStop(0,'#ffffffb0');grad.addColorStop(1,'#ffffff00');
   c.fillStyle=grad;c.fillRect(x-4,z-4,8,8);
  }
  for(const k of [-1,1])if(k===-1?b.id%3!==1:b.id%2===1){
   c.fillStyle='#18182866';c.beginPath();c.ellipse(b.x+10.23*k-.48,b.z-5*k-1.85,1.24,2.67,-.24,0,TAU);c.fill();
  }
 }
 c.restore();
 const tex=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.generateMipmap(gl.TEXTURE_2D);
 gl.useProgram(program);gl.uniform1i(gl.getUniformLocation(program,'atlas'),0);
}
function storefront(b,trim){
 const {id,x,z,w,d}=b;
 const signs=zone(b)===0?id%6:zone(b)===1?6+id%6:12+id%4;
 for(let k=0;k<4;k++){
  const r=PI*k/2,side=k%2?w:d;
  base={x:x+sin(r)*side,z:z+cos(r)*side,y:0,size:1,c:cos(r),s:sin(r)};
  // Local X increases toward the sign's left when viewed from outside.
  box(0,3.68,.14,5.42,1.21,.27,dark);
  const sign=10+(k===1||k===2?signs:(signs+1)%16);
  face([2.61,4.21,.29],[-2.61,4.21,.29],[-2.61,3.15,.29],[2.61,3.15,.29],light,1,sign+k*16);
  box(0,2.83,.41,5.63,.22,.94,trim);
  box(0,2.7,.71,5.58,.065,.26,light);
  box(0,1.34,.055,2.26,2.61,.09,navy);
  for(let j of [-1,1]){
   box(.516*j,1.38,.13,.94,2.22,.08,0x59426a);
   box(.516*j,1.63,.17,.84,1.61,.025,0xe9815b);
   box(.166*j,1.21,.23,.07,.39,.101,light);
   box(j*3.8,1.4,.04,.2,2.85,.13,navy);
  }
  if((id+k)%3===1){
   box(-5.85,.32,.53,2.97,.52,.95,0x423458);box(-5.85,.61,.53,3.06,.13,1,0xae8094);
   for(let j=-1;j<=1;j++)oval(-5.85+j*.87,.92,.51,.65,.48,.44,0x357560,5);
  }
  if(k===0||k===2){
   for(let j of [-1,1]){
    box(5.11+j*.65,.34,.73,.09,.5,.51,dark);
    box(5.11+j*.65,.65,.54,.1,.81,.11,dark);
   }
   box(5.11,.58,.75,1.96,.105,.54,0xe8844e);
   box(5.11,.91,.52,1.96,.23,.09,0xc15739);
  }
  base=null;
 }
}
function streetSignal(b,frame,clock){
 const r=b.id%2===0?0:PI/2;
 const x=b.x-10.5,z=b.z-10.5;
 base={x,z,y:0,size:1,c:cos(r),s:sin(r)};
 if(frame){
  box(0,2.34,0,.124,4.68,.124,dark);box(-1.58,4.58,0,3.24,.16,.14,dark);
  box(-3,4.02,0,.48,1.35,.43,0x231e3b);
  box(-3.27,4.02,0,.058,1.29,.39,0xee9b1c);
 }else{
  const phase=lightState(clock,b.id%2===1);
  const j=phase==='stop'?0:phase==='go'?2:1,col=[0xff2e37,0xffbe20,aqua][j];
  box(-3,4.39-.38*j,0,.3,.27,.452,col);
 }
 base=null;
}
function citizen(u,t,help=false,safe=false){
 const x=u.x,z=u.z,y=u.y;
 const skin=[0x905139,0xffbc84,0xb77152,0xf2a36f,0x6b3a2e][u.skin||0];
 const cloth=help?0x16ceb9:[0x2c97bc,0xc58642,0xc2597e,0x68709f,0xe5cfa4,0x318783,0x836eab][u.coat];
 const step=help&&!safe?0:sin(u.phase||t*8);
 const dir=u.heading??PI;
 base={x,y,z,size:u.height||1,c:cos(dir),s:sin(dir)};
 for(const side of [-1,1]){
  const f=step*side,lift=max(0,-f)*.17,pace=u.panic>0?.43:.29;
  const k=[side*.13,.46+.09*max(f,0),.065+pace*.55*f],foot=[side*.135,.083+lift,pace*f];
  tube([side*.1,.85,0],k,.117,.095,navy,4);tube(k,foot,.094,.065,dark,4);
  box(foot[0],foot[1],foot[2]+.059,.165,.134,.29,0x372840);
  const elbow=[side*.325,1.14,-.15*f],hand=[side*.35,.932,-.29*f+.08];
  if(help&&!safe){elbow[1]=1.52;hand[1]=1.82+.13*sin(t*6);hand[0]=side*.47}
  tube([side*.21,1.36,0],elbow,.105,.086,cloth,5);tube(elbow,hand,.08,.06,skin,4);
 }
 tube([0,.796,0],[0,1.376,0],.223,.261,cloth,6);
 tube([0,1.36,0],[0,1.525,0],.09,.114,skin,5);
 oval(0,1.604,.01,.175,.211,.185,skin,6);
 oval(0,1.732,-.038,.186,.132,.196,u.skin%2?0x442538:dark,6);
 if(u.coat%2===0)box(0,1.195,-.234,.32,.362,.155,dark);
 base=null;
}
function cityMotion(g){
 const p=g.p;
 for(const c of g.street.cars)if(dist(c,p)<54&&inFront(g,c,4))car(c.x,c.z,c.yaw,[lemon,0x3383ad,0x9b3658,light,0x157785,0xef5e3f][c.paint],c.braking);
 for(const u of g.street.walkers)if(dist(u,p)<31&&inFront(g,u,2)){
  const d=dist(u,p);
  if(d<16)citizen(u,g.time);
  else{
   base={x:u.x,y:.08,z:u.z,size:u.height,c:cos(u.heading),s:sin(u.heading)};
   box(0,1.11,0,.43,.64,.3,[0xbd5569,0x389b91,lemon][u.coat%3]);
   box(0,1.6,0,.28,.32,.28,0xe39978);
   box(0,1.76,0,.33,.121,.32,dark);
   for(let k of [-1,1])tube([k*.11,.8,0],[k*.13,.07,k*.27*sin(u.phase)],.133,.085,navy,4);
   base=null;
  }
 }
 for(const b of blocks)if(dist(b,p)<45&&inFront(g,b,15))streetSignal(b,false,g.time);
 const v=g.victim;
 if(!g.hideVictim&&dist(v,p)<58&&inFront(g,v,3)){
  const walk=g.done?min(3.1,(4.5-g.next)*1.68):0;
  citizen({...v,x:v.x-walk,skin:1,heading:g.done?-PI/2:PI},g.time,true,g.done);
 }
 for(let j=0;j<6;j++){
  const t=g.time*.16+j*.05,x=p.x+sin(t)*32+j*1.7,z=p.z+cos(t)*34,y=35+j%3*1.1+3*sin(t);
  const flap=.44*sin(g.time*6+j);
  for(let s of [-1,1])tri([x,y,z],[x+s*.75,y+flap,z-.21],[x+s*.34,y+.13,z+.14],dark);
 }
}
