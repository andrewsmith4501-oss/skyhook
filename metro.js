'use strict';
// Core simulation: city plan, movement, combat and free-roam crimes.
const PI=Math.PI,TAU=PI*2,{sin,cos,atan2,sqrt,hypot,abs,min,max,floor}=Math;
const clip=(n,a,b)=>min(b,max(a,n)),lerp=(a,b,t)=>a+(b-a)*t;
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),bear=(a,b)=>atan2(b.x-a.x,b.z-a.z);
const turn=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t;
const smooth=(a,b,v)=>{const t=clip((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const point=(x,y,z)=>({x,y,z});
const at=(p,r,d,h=0)=>point(p.x+sin(r)*d,p.y+h,p.z+cos(r)*d);
function seeded(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
const blocks=[],roads=[],parks=[],buildings=[];
const zones=['WEST HARBOR','MIDTOWN','EAST HEIGHTS'];
const zone=p=>p.x<-30?0:p.x>30?2:1;
function cityPlan(){
 const rnd=seeded(232);
 for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
  const x=i*30+15,z=j*30+15;
  const park=(i===-2&&j===1)||(i===1&&j===-1)||(i===2&&j===2)||(i===-3&&j===-3);
  const b={x,z,y:0,id:blocks.length,w:8.5+rnd()*1.25,d:8.5+rnd()*1.25,h:park?0:10+floor(rnd()*27),park};
  if(!park&&abs(x)===15&&z===15)b.h=x<0?13:19;
  if(!park&&i===1&&j===2)b.h=49;
  if(!park&&i===-2&&j===-2)b.h=43;
  if(park)parks.push(b);else buildings.push(b);blocks.push(b);
 }
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)roads.push(point(i*30,0,j*30));
}
cityPlan();
const caches=[[-75,15],[15,15],[75,-15]].map(([x,z],id)=>({x,z,y:buildings.find(b=>b.x===x&&b.z===z).h,id}));
const inside=(p,b,r=0)=>abs(p.x-b.x)<b.w+r&&abs(p.z-b.z)<b.d+r;
const under=(p,r=0)=>buildings.find(b=>inside(p,b,r));
const level=p=>under(p)?.h||0;
const edge=118;
function collide(p,was,climb){
 let surface=0;p.wall=false;
 p.x=clip(p.x,-edge,edge);p.z=clip(p.z,-edge,edge);
 const b=under(p,.36);
 if(b){
  if(was.y>=b.h-.12||p.y>=b.h){
   surface=b.h;
  }else{
   const dx=abs(p.x-b.x)-b.w,dz=abs(p.z-b.z)-b.d;
   const k=dx>dz?'x':'z',width=k==='x'?b.w:b.d;
   const sign=Math.sign(was[k]-b[k])||1;
   p[k]=b[k]+sign*(width+.361);
   if(climb){
    p.wall=true;p.vy=9.6+min(8,p.speed*.32);p.ground=false;p.y=max(p.y,was.y);
    p.yaw=k==='x'?-sign*PI/2:sign>0?PI:0;
    if(p.y>=b.h-.22){p[k]-=sign*1.4;p.y=b.h+.03;p.vy=2.5;p.wall=false;surface=b.h}
   }
  }
 }
 p.ground=p.y<=surface+.001&&!p.wall;
 if(p.ground){p.y=surface;p.vy=0}
 return b;
}
function fighter(x,y,z,yaw,hp){
 return {x,y,z,yaw,hp,maxHP:hp,vy:0,ground:true,wall:false,stride:0,speed:0,immune:0,attack:0,wind:0,flash:0,stun:0,
  counter:0,land:0,evade:0,cooldown:0,combo:0,chain:0,launch:0,flip:0,rope:null,walk:0};
}
function drone(x,z,y,id,hp=3){
 const e=fighter(x,y,z,PI,hp);
 return Object.assign(e,{drone:true,gunner:true,ground:false,id,t:id*2.1,alt:y,hand:1,delay:1.1+id*.75});
}
// Every kind of opponent, by name. Bosses have more than 9 health.
const foeHealth={shade:6,scout:4,shooter:4,bomber:5,guard:8,bulwark:9,Rivet:25,Sideband:27,Crown:48,Echo:68,Conductor:145};
function makeFoe(type,x,y,z,id=0){
 const hp=foeHealth[type],e=fighter(x,y,z,PI,hp);
 return Object.assign(e,{type,id,hand:id%2?1:-1,delay:.8+id*.4,heavy:hp>=8,gunner:['shooter','bomber','Sideband'].includes(type),
  bomber:type==='bomber',guard:type==='bulwark',boss:hp>9?type:undefined});
}
// Lines are pendulums: a.a is the angle past the lowest point. Gold covers the second half of the upswing.
const sweet=r=>!!r&&!r.fixed&&r.a>r.max*.42&&r.a<r.max*.97;
class Metro{
 constructor(progress=0,emit=()=>{},random=Math.random){
  this.skills=new Set();this.found=new Set();this.emit=emit;this.random=random;this.wins=progress;this.time=0;this.p=fighter(0,0,-4,0,8);
  this.yaw=0;this.pitch=.27;this.particles=[];this.input={x:0,z:0};
  this.street=new Street();this.defeated=[];this.rings=[];this.shots=[];this.slow=0;this.freeze=0;
  this.streak=0;this.streakTime=0;this.shock=0;this.sway=0;this.flow=0;this.rest=0;this.bolt=0;this.peak=0;this.clean=true;this.reward=0;this.skips=0;
  this.qte=null;this.finale=null;this.hazards=[];this.focus=0;this.ally=null;this.side=1;this.looked=0;this.lean=0;this.next=0;this.done=false;this.dead=false;this.started=false;this.threat=0;this.spawn(true);
 }
 // Free roam drifts from sunset into a neon night and back. Every other night it storms.
 night(){const t=this.time%380;return smooth(60,130,t)-smooth(290,360,t)}
 power(){return 1}
 storm(){const n=floor(this.time/380),t=this.time%380;return n%2?0:smooth(140,165,t)-smooth(245,275,t)}
 spawn(initial=false){
  const r=this.random;
  this.kind=initial?'crew':['crew','getaway','crew','drones','bombs'][(this.wins+this.skips)%5];this.objective=false;this.hazards=[];
  this.hideVictim=this.kind!=='crew';this.done=false;this.roof=false;this.clock=0;this.peak=0;this.clean=true;this.enemies=[];
  const far=list=>{const pool=list.filter(v=>dist(v,this.p)>32&&dist(v,this.p)<93);return pool.length?pool:list};
  if(this.kind==='getaway'){this.getaway(far(roads));this.emit('spawn',this.site);return}
  if(this.kind==='drones'){
   const pool=far(roads),s=pool[floor(r()*pool.length)],n=min(4,3+floor(this.wins/8));
   this.site=point(s.x,0,s.z);this.title='DRONE SWARM';this.victim=this.site;
   for(let i=0;i<n;i++)this.enemies.push(drone(s.x+sin(i*2.1)*6,s.z+cos(i*2.1)*6,9+i*2.2,i));
   this.emit('spawn',this.site);return;
  }
  if(this.kind==='bombs'){
   // Three charges, each in a different part of town, one clock.
   const pool=[...roads].filter(v=>dist(v,this.p)>24),stops=[];let from=this.p;
   while(stops.length<3){
    const near=pool.filter(v=>dist(v,from)>38&&dist(v,from)<74&&!stops.some(s=>dist(s,v)<20)),s=(near.length?near:pool)[floor(r()*(near.length||pool.length))];
    stops.push(point(s.x,0,s.z));from=s;
   }
   this.stops=stops;this.stop=0;this.clock=max(24,34-floor(this.wins/5)*2);this.objective=true;this.site=stops[0];this.victim=this.site;this.title='CHARGE 1 / 3';
   this.emit('spawn',this.site);return;
  }
  const roof=!initial&&(this.wins%3===2||r()<.18);
  const pool=far(roof?buildings:roads);
  const site=initial?point(0,0,8):pool[floor(r()*pool.length)];
  this.site=point(site.x,site.h||0,site.z);
  this.title=roof?'ROOFTOP RAID':initial?'STREET ROBBERY':r()<.5?'AMBUSH':'STREET ROBBERY';
  this.roof=roof;
  const count=initial?2:2+floor(r()*2)+(this.wins>7?1:0);
  for(let i=0;i<count;i++){
   const w=this.wins,bag=i===0?['scout','shooter']:i===1?w<4?['scout','bulwark']:['shooter','bulwark','bomber']:w<6?['guard','bomber']:['guard','bulwark','bomber'];
   const type=initial?'scout':bag[floor(r()*bag.length)];
   this.enemies.push(makeFoe(type,site.x+[-1.36,1.52,-2.35,2.5][i],this.site.y,site.z+[0,1.2,2.8,3.5][i],i));
  }
  this.victim=point(site.x,this.site.y,site.z+3.9);
  this.emit('spawn',this.site);
 }
 getaway(pool){
  const s=pool[floor(this.random()*pool.length)],e=fighter(s.x+1.56,0,s.z,0,9);
  Object.assign(e,{vehicle:true,heavy:true,id:0,hand:1,delay:9,stage:0,shy:0,node:point(s.x,0,s.z),from:point(s.x,0,s.z-30)});
  this.steer(e);e.yaw=bear(e,e.goal);
  this.enemies=[e];this.site=e;this.victim=e;this.title='GETAWAY CAR';this.clock=90;this.perfects=0;
  // Each stage names the button and what it does. The last is always the line around a lamppost.
  const mid=[['dodge','Hang on!'],['fight','Smash the roof!'],['dodge','Shots! Duck!'],['fight','Kick the driver!'],['swing','Swing around!']];
  for(let i=mid.length-1;i>0;i--){const j=floor(this.random()*(i+1));[mid[i],mid[j]]=[mid[j],mid[i]]}
  e.stages=[...mid.slice(0,min(5,3+floor(this.wins/6))),['swing','Rope the wheels!']];
 }
 // Bomb runs: reach each ring before the clock runs out.
 charge(){
  this.spark(this.p,20,0x17ffe9);this.stop++;
  if(this.stop<this.stops.length){this.site=this.stops[this.stop];this.title='CHARGE '+(this.stop+1)+' / '+this.stops.length;this.emit('relay');return}
  this.objective=false;this.done=true;this.next=4.5;this.wins++;this.reward=140+Math.round(this.clock)*4;this.clock=0;this.emit('safe',this.p);
 }
 timeout(){this.emit('escaped');this.skips++;this.spawn()}
 gain(n){const was=this.focus;this.focus=min(100,this.focus+n);if(was<100&&this.focus>=100)this.emit('focus')}
 // A full focus meter buys a finishing move, or a breather when no one is close.
 special(){
  const p=this.p,e=this.nearest();
  if(this.focus<100||this.finale||p.dive)return;
  if(e&&!e.vehicle&&dist(p,e)<13&&abs(p.y-e.y)<6){
   Object.assign(p,{rope:null,pending:false,attack:0,evade:0,stun:0,launch:0,vy:0,charged:false,counter:0});
   e.leap=null;e.wind=0;e.shield=false;if(!e.drone&&this.roof)e.y=this.site.y;
   this.focus=0;this.finale={foe:e,t:0,n:0,a:bear(e,p),yaw:this.yaw,team:!!this.ally};
   Object.assign(this.input,{swing:false,fight:false,dodge:false});this.emit('special',e);
  }else if(p.hp<p.maxHP){this.focus=0;p.hp=min(p.maxHP,p.hp+4);this.spark(p,20,0x37ffe1);this.emit('heal',p)}
 }
 strike(dt){
  const f=this.finale,e=f.foe,p=this.p,w=dt*.2;
  f.t+=dt;this.time+=w;this.sway=max(0,this.sway-dt);this.bolt=max(0,this.bolt-dt*2.6);
  for(const r of this.rings)r.age+=dt*.6;this.rings=this.rings.filter(r=>r.age<.45);
  for(const q of this.particles){q.x+=q.vx*dt*.5;q.z+=q.vz*dt*.5;q.y+=q.vy*dt*.5;q.vy-=9*dt;q.life-=dt*.5}
  this.particles=this.particles.filter(q=>q.life>0);this.street.update(this,w);
  const q=at(e,f.a+f.n*2.2,1.42),k=min(1,dt*15);
  p.x=lerp(p.x,q.x,k);p.z=lerp(p.z,q.z,k);p.y=lerp(p.y,e.y,k);p.yaw=bear(p,e);p.ground=!e.drone;p.immune=1;p.walk=0;p.speed=7;
  p.attack-=dt;p.flip-=dt;e.flash-=dt;
  if(f.team){const a=this.ally,o=at(e,f.a+f.n*2.2+PI,1.42);a.leap=null;a.x=lerp(a.x,o.x,k);a.z=lerp(a.z,o.z,k);a.y=lerp(a.y,e.y,k);a.yaw=bear(a,e);a.attack-=dt;a.walk=0;a.ground=!e.drone}
  this.yaw=turn(this.yaw,f.yaw+.9+f.t*1.7,min(1,dt*6));this.pitch=lerp(this.pitch,.12,min(1,dt*5));this.lean=lerp(this.lean,.12*(f.n%2?1:-1),min(1,dt*7));
  if(f.n<3&&f.t>.2+f.n*.27){
   p.combo=f.n;p.span=p.attack=.3;if(f.team)Object.assign(this.ally,{combo:(f.n+1)%3,span:.3,attack:.3});
   f.n++;e.flash=.14;this.sway=.1;this.spark(e,14,f.n===3?0x37ffe1:0xffc12a);this.emit('hit',e);
  }
  if(f.t<1.12)return;
  this.finale=null;this.lean=0;e.guard=false;e.hp-=e.boss?f.team?13:10:99;e.stun=1.1;e.knock=e.boss?6:9;e.push=bear(p,e);
  for(const o of this.enemies)if(o!==e&&!o.vehicle&&dist(o,e)<6.5&&abs(o.y-e.y)<3){o.hp-=3;o.guard=false;o.knock=12;o.push=bear(e,o);o.stun=.9;o.flash=.2}
  this.rings.push({...point(e.x,e.y,e.z),age:0,size:9.5});this.freeze=.09;this.flashFrame=.07;this.sway=.2;this.streak++;this.streakTime=3;
  if(e.drone){p.vy=11;p.ground=false;p.launch=.5}
  this.emit('finisher',e);this.sweep(true);
 }
 lob(e){
  const p=this.p,lead=at(p,p.yaw,p.ground?p.speed*.28:0),y=level(lead);
  this.hazards.push({kind:'bomb',owner:e,from:point(e.x,e.y+1.9,e.z),x:lead.x,y:this.roof?this.site.y:y,z:lead.z,t:0,life:1.15,r:2.9,power:1});this.emit('lob',e);
 }
 // A hazard that is about to land, close enough that a dodge now counts as perfect.
 imminent(h){
  const p=this.p,d=dist(p,h);
  if(h.kind==='ring')return !h.hit&&h.r>0&&d>h.r-.4&&d-h.r<2.7&&d<h.max&&p.y<h.y+1.3&&p.y>h.y-2;
  return h.life-h.t<.36&&h.t<h.life&&d<h.r&&abs(p.y-h.y)<2.4;
 }
 trouble(dt){
  const p=this.p;
  for(const h of this.hazards){
   const d=dist(p,h);
   if(h.kind==='ring'){
    h.r+=dt*h.speed;
    if(!h.hit&&h.r>0&&h.r<h.max&&abs(d-h.r)<.55&&p.y<h.y+1.2&&p.y>h.y-2){h.hit=true;this.damage(h.power)}
   }else if((h.t+=dt)>=h.life&&!h.hit){
    h.hit=true;this.rings.push({...point(h.x,h.y,h.z),age:0,size:h.r*1.25,color:h.kind==='bolt'?0xc8ff3a:0xff7a22});
    this.spark(point(h.x,h.y-.8,h.z),16,h.kind==='bolt'?0xe6ffa0:0xff9a32);this.sway=max(this.sway,.08);this.emit(h.kind==='bolt'?'zap':'blast',h);
    if(d<h.r&&abs(p.y-h.y)<2.2)this.damage(h.power);
   }
  }
  this.hazards=this.hazards.filter(h=>h.kind==='ring'?h.r<h.max:h.t<h.life+.16);
 }
 // Echo at your side. She keeps up on her own line and flanks whoever you are fighting.
 join(kit){
  const p=this.p,a=at(p,p.yaw+1.35,2.5);
  this.ally=Object.assign(fighter(a.x,p.y,a.z,p.yaw,1),{kit,mimic:true,ally:true,delay:1});
 }
 partner(dt){
  const a=this.ally,p=this.p;
  for(const k of ['attack','delay','flip','land'])a[k]-=dt;a.walk=0;
  if(a.leap){
   const l=a.leap;l.t=min(1,l.t+dt/l.d);
   a.x=lerp(l.from.x,l.to.x,l.t);a.z=lerp(l.from.z,l.to.z,l.t);a.y=lerp(l.from.y,l.to.y,l.t)+sin(PI*l.t)*l.h;
   a.ground=false;a.speed=24;a.yaw=turn(a.yaw,bear(l.from,l.to),min(1,dt*10));
   if(l.t>=1){a.leap=null;a.ground=true;a.vy=0;a.y=l.to.y;a.land=.27;a.speed=0}
   return;
  }
  const gap=dist(a,p);
  const foe=this.enemies.filter(e=>!e.vehicle&&!e.drone&&dist(e,p)<24&&abs(e.y-p.y)<5).sort((m,n)=>dist(m,a)-dist(n,a)+(m===p.lock?6:0)-(n===p.lock?6:0))[0];
  if(gap>18||abs(p.y-a.y)>4.5&&(p.ground||gap>11)||!foe&&gap>11){
   const t=foe?at(foe,foe.yaw+PI,1.7):at(p,p.yaw+(p.ground?1.35:.5),p.ground?2.5:9);
   t.x=clip(t.x,-edge,edge);t.z=clip(t.z,-edge,edge);t.y=foe?foe.y:level(t);
   const d=hypot(dist(a,t),t.y-a.y);
   a.leap={from:point(a.x,a.y,a.z),to:t,t:0,d:clip(d/34,.4,1.1),h:clip(d*.28,2.5,9)};return;
  }
  const old=point(a.x,a.y,a.z),to=foe?at(foe,foe.yaw+PI,1.45):at(p,p.yaw+1.35,2.5),d=dist(a,to);
  if(this.started&&d>(foe?.6:1.8)){a.walk=min(8.5,3+d*2);a.yaw=turn(a.yaw,bear(a,to),min(1,dt*12));a.x+=sin(a.yaw)*a.walk*dt;a.z+=cos(a.yaw)*a.walk*dt}
  else if(foe){
   a.yaw=turn(a.yaw,bear(a,foe),min(1,dt*12));
   if(this.started&&a.delay<=0&&!foe.shield&&!foe.leap&&abs(foe.y-a.y)<2){
    a.combo=(a.combo+1)%3;a.span=a.attack=.36;a.delay=1.05;foe.hp-=this.perks?.has('echo')?2:1;foe.flash=.12;foe.knock=1.5;foe.push=a.yaw;
    this.spark(foe,6,0x8f8bff);this.emit(foe.hp<=0?'ko':'assist',foe);this.sweep(true);
   }
  }else a.yaw=turn(a.yaw,p.yaw,min(1,dt*5));
  a.speed=a.walk*2;a.stride+=a.walk*dt*1.85;a.vy-=26*dt;a.y+=a.vy*dt;collide(a,old,false);
 }
 // The same prompts at a fixed spot: breakers, charges and locks.
 work(site,stages,done){
  if(!this.bench)this.bench={x:site.x,y:site.y,z:site.z,yaw:this.p.yaw,speed:0,stage:0,stages,shy:0};
  const e=this.bench;e.yaw=this.p.yaw;this.board(e);Object.assign(this.qte,{fixed:true,done,limit:this.perks?.has('inez')?1.9:1.5});
 }
 board(e){
  const p=this.p;
  p.dive=null;p.rope=null;p.attack=0;p.pending=false;p.vy=0;p.speed=0;p.land=.27;p.queued=false;p.wall=false;
  Object.assign(this.input,{swing:false,fight:false,dodge:false});
  this.shots=[];this.qte={car:e,phase:'ready',t:0,limit:max(.95,1.45-.05*floor(this.wins/4))*(this.perks?.has('inez')?1.25:1),turn:e.yaw};
  this.sway=.12;this.emit('board',e);
 }
 // The quick time event. Prompts run in real time while the city slows down around them.
 ride(dt){
  const q=this.qte,e=q.car,p=this.p,w=q.phase==='ask'?dt*.38:dt;
  q.t+=dt;this.time+=w;this.sway=max(0,this.sway-dt);this.bolt=max(0,this.bolt-dt*2.6);
  for(const r of this.rings)r.age+=w;this.rings=this.rings.filter(r=>r.age<.45);
  for(const f of this.particles){f.x+=f.vx*w;f.z+=f.vz*w;f.y+=f.vy*w;f.vy-=19*w;f.life-=w}
  this.particles=this.particles.filter(f=>f.life>0);
  for(const k of ['attack','evade','flip','flash','land','stun'])p[k]-=w;
  this.street.update(this,w);
  if(q.phase==='end'&&!q.fixed){
   // The line snaps tight and the car whips around it.
   e.speed=lerp(e.speed,0,min(1,dt*2.6));e.yaw+=dt*7.5*(1-q.t/.95);e.x+=sin(q.turn)*e.speed*dt;e.z+=cos(q.turn)*e.speed*dt;
   if(!under(e,1.2)&&(q.spark=(q.spark||0)-dt)<=0){q.spark=.06;this.spark(point(e.x,-.9,e.z),5,0xffc12a)}
  }else if(!q.fixed){this.drive(e,w);q.turn=e.yaw}
  if(q.fixed){p.x=e.x-sin(e.yaw)*1.25;p.z=e.z-cos(e.yaw)*1.25;p.y=e.y}else{p.x=e.x;p.z=e.z;p.y=1.7}
  p.ground=true;p.wall=false;p.immune=1;p.walk=0;p.speed=q.fixed?2:9;
  if(q.fixed&&q.phase==='end'&&q.t>.45){this.qte=null;this.bench=null;p.rope=null;p.immune=.4;this.lean=0;this.yaw=e.yaw;q.done();return}
  if(q.phase!=='end')p.yaw=turn(p.yaw,e.yaw,min(1,dt*9));
  const view=[2.5,-2.3,.75,-.8,2.9][(e.stage+(q.phase==='hit'?1:0))%5];
  this.yaw=turn(this.yaw,e.yaw+view,min(1,dt*3.2));this.pitch=lerp(this.pitch,.3,min(1,dt*4));this.lean=lerp(this.lean,.09*sin(this.time*2.2),min(1,dt*4));
  if(q.phase==='ready'&&q.t>.62||q.phase==='hit'&&q.t>.5){
   q.phase='ask';q.t=0;[q.key,q.say]=e.stages[e.stage];this.emit('ask',q);
  }else if(q.phase==='ask'&&q.t>=q.limit)this.throwOff();
  else if(q.phase==='end'&&q.t>.95){
   this.qte=null;p.rope=null;p.y=2.6;p.vy=13;p.ground=false;p.launch=.6;p.speed=8;p.yaw=q.turn;p.flip=.55;p.tricked=true;this.yaw=q.turn+PI;this.lean=0;
   e.hp=0;this.freeze=.07;this.sway=.2;this.sweep(true);
  }
 }
 answer(k){
  const q=this.qte,p=this.p,e=q.car;
  if(q.phase!=='ask'||q.t<.12)return;
  if(k!==q.key){this.throwOff();return}
  // Pressing as the ring closes is worth more.
  q.perfect=q.t>q.limit*.55;if(q.perfect)this.perfects++;
  e.stage++;q.phase='hit';q.t=0;this.sway=.12;this.streak++;this.streakTime=3;this.peak=max(this.peak,this.streak);
  if(k==='fight'){p.combo=e.stage%2?2:0;p.span=p.attack=.42;e.flash=.15;this.spark(p,16,0xffc12a);this.rings.push({...point(p.x,p.y,p.z),age:0,size:3})}
  if(k==='dodge'){p.roll=e.yaw+PI/2;p.evade=.26;for(const s of [-.3,0,.3]){const o=at(p,e.yaw+s,1.5);this.particles.push({...o,y:p.y+2.1,vx:-sin(e.yaw)*20,vz:-cos(e.yaw)*20,vy:1,life:.3,color:0xfff498})}}
  if(q.fixed){if(e.stage>=e.stages.length)q.phase='end'}
  else if(k==='swing'){
   p.flip=.55;
   if(e.stage>=e.stages.length){q.phase='end';p.flip=0;p.rope={anchor:at(e,e.yaw+.9,11,4.4),t:0,a:0,max:1,fixed:true}}
  }
  this.emit('nice',q);
 }
 throwOff(){
  const q=this.qte,p=this.p,e=q.car;
  if(q.fixed){this.qte=null;this.lean=0;e.shy=1.1;p.immune=0;this.damage(1);p.stun=.3;this.yaw=e.yaw;this.emit('slip',e);return}
  this.qte=null;this.lean=0;e.shy=1.3;p.rope=null;p.immune=0;p.y=2.4;p.ground=false;
  this.damage(1);p.stun=0;p.vy=12;p.speed=6;p.yaw=e.yaw+PI;p.launch=.5;p.immune=1.4;this.yaw=e.yaw;this.emit('thrown',e);
 }
 steer(e){
  // Pick the next corner: never reverse, and prefer streets that lead away from the hero.
  let best=null,score=-1e9;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const n=point(e.node.x+dx*30,0,e.node.z+dz*30);
   if(abs(n.x)>90||abs(n.z)>90||dist(n,e.from)<1)continue;
   const s=dist(n,this.p)*.05+this.random()*2.4;
   if(s>score){score=s;best=n}
  }
  const a=bear(e.node,best);
  e.from=e.node;e.node=best;e.goal=point(best.x+cos(a)*1.56,0,best.z-sin(a)*1.56);
 }
 drive(e,dt){
  const p=this.p,d=dist(e,p);
  e.flash-=dt;e.stun-=dt;e.shy=max(0,e.shy-dt);
  e.speed=lerp(e.speed,this.qte?17:this.tail?10.5:e.stun>0?4:this.started&&d<46?14.2:8.2,min(1,dt*2.3));
  if(dist(e,e.goal)<6.5)this.steer(e);
  e.yaw=turn(e.yaw,bear(e,e.goal),min(1,dt*3.5));
  e.x=clip(e.x+sin(e.yaw)*e.speed*dt,-edge,edge);e.z=clip(e.z+cos(e.yaw)*e.speed*dt,-edge,edge);
  if(e.stage>1&&(e.smoke=(e.smoke||0)-dt)<=0){
   e.smoke=.07;const q=at(e,e.yaw,1.6,1);
   this.particles.push({...q,vx:this.random()-.5,vz:this.random()-.5,vy:7,life:.6,color:0x5b5170});
  }
  if(!this.tail&&p.y<.6&&d<2.2&&e.speed>8&&p.evade<=0&&p.immune<=0){this.damage(1);const q=at(p,bear(e,p),1.6);p.x=q.x;p.z=q.z}
 }
 hover(e,dt){
  const p=this.p,d=hypot(dist(e,p),e.y-p.y);
  e.flash-=dt;e.stun-=dt;e.delay-=dt;e.t+=dt*.55;
  const c=this.site,k=min(1,dt*1.9);
  e.x=lerp(e.x,c.x+sin(e.t)*6.5,k);e.z=lerp(e.z,c.z+cos(e.t)*6.5,k);e.y=lerp(e.y,c.y+e.alt+sin(this.time*1.7+e.id)*1.1,k);
  if(e.knock>0){e.x+=sin(e.push)*e.knock*dt;e.z+=cos(e.push)*e.knock*dt;e.knock*=Math.exp(-7*dt)}
  e.yaw=turn(e.yaw,bear(e,p),min(1,dt*7));
  if(e.wind>0){
   e.wind-=dt;
   if(e.wind>.24){const h=p.y+1.1-e.y,n=hypot(dist(e,p),h)||1;e.line=point((p.x-e.x)/n,h/n,(p.z-e.z)/n)}
   if(e.wind<=0){
    this.shots.push({x:e.x,y:e.y,z:e.z,owner:e,dx:e.line.x,dy:e.line.y,dz:e.line.z,life:1.9});
    e.delay=2.1+this.random();this.emit('shot',e);
   }
  }else if(this.started&&e.stun<=0&&e.delay<=0&&d<34)e.wind=1;
 }
 travel(dest){
  const car=dest==='crime'&&this.site.vehicle;
  const s=dest==='crime'?this.site:dest;
  const d=dest==='crime'&&!car?(this.roof?6:9):0;
  const q=car?at(s,s.yaw,-13):point(s.x,s.y,s.z-d);
  this.p=fighter(q.x,q.y,q.z,car?s.yaw:0,8+this.found.size+(this.extra||0));this.p.kit=this.kit;this.yaw=this.p.yaw;this.pitch=.27;this.started=false;this.dead=false;
  this.input={x:0,z:0};this.particles=[];this.qte=null;this.finale=null;this.hazards=[];this.lean=0;this.bench=null;
  this.shots=[];this.streak=this.shock=this.streakTime=this.freeze=this.slow=this.flow=this.rest=0;this.rings=[];this.defeated=[];
  if(this.clock&&!this.isStory)this.clock=this.kind==='bombs'?36:90;
  if(this.ally){const a=at(this.p,this.p.yaw+1.35,2.5);Object.assign(this.ally,{x:a.x,y:this.p.y,z:a.z,yaw:this.p.yaw,leap:null,vy:0})}
  this.enemies.forEach((e,i)=>{e.delay=.8+i*.32;e.wind=0;e.attack=0});
 }
 look(dx,dy){
  if(this.qte)return;
  this.yaw+=dx;this.pitch=clip(this.pitch+dy,-.68,1.08);this.looked=this.isRush?.6:1.1;
 }
 nearest(){
  let p=this.p,best=null,v=1e5;
  for(const e of this.enemies){
   const n=dist(p,e)+abs(p.y-e.y)*.5;
   if(n<v){best=e;v=n}
  }
  return best;
 }
 canDive(e){
  if(!e||e.leap||this.finale)return false;
  if(e.vehicle)return !e.shy&&dist(this.p,e)<32&&this.p.y<34;
  if(e.drone)return hypot(dist(this.p,e),this.p.y-e.y)<27;
  return !this.p.ground&&this.p.y>e.y+1.15&&dist(this.p,e)<34;
 }
 hook(){
  const p=this.p;if(p.rope||p.stun>0||p.evade>0||p.dive)return;
  const m=this.input,yaw=hypot(m.x,m.z)>.15?this.yaw+atan2(m.x,m.z):this.yaw;
  const grounded=p.ground||p.wall;
  if(grounded)p.yaw=yaw;p.wall=false;p.ground=false;p.tricked=false;
  // Lines alternate left and right, catching a roof edge ahead.
  let pick=null,score=Infinity;this.side=-this.side;
  for(const b of buildings){
   const dx=b.x-p.x,dz=b.z-p.z,forward=dx*sin(yaw)+dz*cos(yaw),side=dx*cos(yaw)-dz*sin(yaw);
   if(forward<6||forward>52||abs(side)>27||b.h<p.y+4)continue;
   const q=abs(forward-20)+abs(abs(side)-12)+max(0,16-b.h)*.74+(side*this.side<0?9:0);
   if(q<score){score=q;pick=point(b.x-Math.sign(dx)*b.w,b.h+.45,b.z-Math.sign(dz)*b.d)}
  }
  const len=20,room=clip(p.y-3.2,0,len*.36),start=-Math.acos(1-room/len);
  p.rope={anchor:pick||at(p,yaw+this.side*.5,22,20),t:0,yaw:p.yaw,len,a:start,max:lerp(.92,.5,smooth(11,30,p.y)),
   v:max(p.speed*1.04,grounded?15:17),lift:p.y<6?(6-p.y)*2.5:0};
  this.emit('hook',p);
 }
 release(){
  const p=this.p;
  if(!p.rope||p.rope.fixed)return;
  const r=p.rope,clean=sweet(r),tail=this.skills.has(8);
  // Keep the speed you built. Letting go early skims forward, letting go late throws you up.
  p.rope=null;p.launch=.7;p.speed=max(p.speed,r.now*.97);p.vy=clip(p.vy*.68,-6,13);
  if(clean){
   p.vy=max(p.vy,5)+lerp(tail?9.5:7,1.5,smooth(16,32,p.y));p.speed+=tail?5.5:3.5;this.addFlow();
   this.rings.push({...point(p.x,p.y+.7,p.z),age:0,size:2.6});this.spark(p,6,0xffde22);this.emit('flow',p);
  }
 }
 addFlow(){this.flow=min(12,this.flow+1);this.rest=0;this.gain(4)}
 action(k,on){
  if(this.dead)return;
  this.input[k]=on;
  if(this.qte){if(on)this.answer(k);return}
  if(this.finale)return;
  if(k==='special'){if(on)this.special();return}
  if(!on){if(k==='swing')this.release();return}
  this.started=true;
  const p=this.p;
  if(k==='swing')this.hook();
  if(k==='fight'){if(p.counter>0&&p.evade>0)p.queued=true;else this.attack()}
  if(k==='dodge'&&p.cooldown<=0){
   const aloft=!p.ground&&!p.wall;
   p.evade=.26;p.cooldown=this.skills.has(2)?.5:.78;p.immune=.42;p.stun=0;p.rope=null;p.dive=null;p.attack=0;p.pending=false;
   const attacker=this.enemies.find(e=>this.danger(e)),bolt=this.shots.find(s=>this.incoming(s)),near=this.hazards.find(h=>this.imminent(h));
   if(attacker||bolt||near){
    p.counter=1.75;p.rival=attacker||(bolt||near).owner;this.gain(20);
    if(near&&near.kind==='ring'){near.hit=true;near.owner.stun=max(near.owner.stun,1.2)}this.slow=.32;p.immune=.72;
    if(attacker){attacker.wind=0;attacker.stun=1.45;attacker.delay=1.75}
    if(bolt)this.shots=this.shots.filter(s=>s!==bolt);
    if(this.skills.has(7))p.hp=min(p.maxHP,p.hp+1);
    this.emit('perfect',p);this.spark(p,14,0x37ffe1);
    if(this.skills.has(6)){this.burst(7,2);this.sweep()}
   }else if(aloft&&!p.tricked){
    p.tricked=true;p.flip=.55;p.launch=max(p.launch,.5);p.vy=max(p.vy,6);this.addFlow();this.emit('trick',p);
   }
   p.roll=hypot(this.input.x,this.input.z)>.12?this.yaw+atan2(this.input.x,this.input.z):aloft?p.yaw:p.yaw+PI/2;
   this.emit('dodge',p);
  }
 }
 incoming(s){
  const p=this.p;
  return dist(p,s)<4.7&&abs(s.y-p.y-1)<(s.dy?3.4:1.55)&&(p.x-s.x)*s.dx+(p.z-s.z)*s.dz>0;
 }
 danger(e){
  if(e.leap)return !e.leap.retreat&&e.leap.t>.6&&dist(this.p,e.leap.to)<4.4&&abs(this.p.y-e.leap.to.y)<2.5;
  return e.wind>0&&e.wind<=(this.skills.has(3)?.42:.28)&&!e.gunner&&dist(e,this.p)<(e.heavy?4.35:3.5)&&abs(this.p.y-e.y)<2.5;
 }
 attack(){
  const p=this.p;if(p.attack>0||p.stun>0||p.evade>0||p.dive)return;
  const charged=p.counter>0&&p.rival?.hp>0&&dist(p,p.rival)<16;
  const e=charged?p.rival:this.nearest();
  p.charged=charged;
  if(charged){p.counter=0;this.gain(8);p.immune=.48;this.emit('counter',p)}
  if(this.canDive(e)){
   p.dive={target:e,start:point(p.x,p.y,p.z),t:0,duration:clip(hypot(dist(p,e),p.y-e.y)/43,.23,.76)};
   p.yaw=bear(p,e);p.rope=null;p.launch=0;p.wall=false;p.immune=p.dive.duration+.3;
   this.emit('dive',p);return;
  }
  if(e&&dist(e,p)<(charged?16:9)&&abs(p.y-e.y)<3.3){
   p.yaw=bear(p,e);p.lock=e;
  }else p.lock=null;
  p.combo=charged?2:p.chain>0?(p.combo+1)%3:0;p.chain=.85;p.attack=p.combo===2?.46:.33;
  p.span=p.attack;p.pending=true;this.emit('attack',p);
 }
 burst(r,n){
  const p=this.p;
  this.shock=.52;this.emit('burst',p);this.rings.push({...point(p.x,p.y,p.z),age:0,size:r});
  for(const e of this.enemies)if(!e.shield&&!e.vehicle&&dist(p,e)<r&&abs(p.y-e.y)<3){
   e.hp-=n;e.knock=18;e.push=bear(p,e);e.wind=0;e.stun=1;e.flash=.25;
   this.spark(e,18,0x17ffe9);
  }
 }
 hit(slam=false){
  const p=this.p;p.pending=false;let landed=false,bounce=false;
  for(const e of this.enemies){
   if(e.shield||e.vehicle||dist(p,e)>(slam?(this.skills.has(5)?8:5.5):p.combo===2?3.35:2.55)||abs(p.y-e.y)>3.6)continue;
   if(!slam&&cos(bear(p,e)-p.yaw)<-.24&&p.combo!==2)continue;
   // A riot shield stops anything from the front until a dive, a counter or a finisher breaks it.
   if(e.guard){
    if(slam||p.charged){e.guard=false;e.stun=1.5;this.emit('crack',e);this.spark(e,20,0xcfe2ff)}
    else if(e.stun<=.3&&cos(bear(e,p)-e.yaw)>.1){this.spark(at(e,e.yaw,.7),7,0xdfeaff);this.emit('block',e);continue}
   }
   landed=true;this.gain(3.5);
   e.hp-=p.charged?5:slam?(this.skills.has(5)?5:3):p.combo===2?(this.skills.has(0)?3:2):1;e.flash=.15;
   if(!e.heavy||slam||p.charged){e.stun=.27;e.wind=0}
   if(slam&&e.drone)bounce=true;
   if(p.combo===2&&!slam&&!e.heavy)e.vy=6.8;
   e.knock=slam?7:3.5;e.push=bear(p,e);
   this.spark(e,e.hp<=0?18:8,0xffc12a);
   this.emit(e.hp<=0?'ko':'hit',e);
  }
  if(landed){
   this.streak++;this.streakTime=bounce?4.5:2.7;this.peak=max(this.peak,this.streak);this.freeze=slam||p.combo===2?.056:.026;
   this.sway=slam?.13:.058;
   if(slam||p.charged)this.rings.push({...point(p.x,p.y,p.z),age:0,size:slam&&this.skills.has(5)?8:5.6});
   if(this.streak%(this.skills.has(1)?4:6)===0)this.burst(9,3);
  }
  // Springing off a drone keeps the hero in the air for the next strike.
  if(bounce){p.y+=1.6;p.vy=12.5;p.ground=false;p.launch=.5;p.tricked=false;p.speed=max(p.speed,11)}
  p.charged=false;this.sweep(landed);
 }
 sweep(landed=true){
  const p=this.p;
  for(const f of this.enemies)if(f.hp<=0){
   if(f.drone||f.vehicle){
    this.spark(f,26,0xff7a22);this.spark(point(f.x,f.y+.8,f.z),14,0xfff0a8);
    this.rings.push({...point(f.x,f.y,f.z),age:0,size:f.vehicle?8:4});this.emit('boom',f);
    if(f.vehicle)this.wreck={x:f.x,y:0,z:f.z,yaw:f.yaw+.4,t:0};
   }else this.defeated.push({...f,fall:.001,attack:0,wind:0,flash:0});
  }
  const fell=this.enemies.filter(e=>e.hp<=0).length;if(fell)this.gain(8*fell);
  this.enemies=this.enemies.filter(e=>e.hp>0);
  if(landed&&!this.enemies.length&&!this.done){
   if(this.more?.())return;
   this.done=true;this.shots=[];this.next=4.5;this.wins++;p.hp=p.maxHP;this.clock=0;
   this.hazards=[];this.reward={crew:100,getaway:160,drones:140}[this.kind]+(this.roof?30:0)+min(120,this.peak*10)+(this.clean?50:0)+(this.kind==='getaway'?this.perfects*20:0);
   this.emit('safe',p);
  }
 }
 spark(o,n,color){
  for(let i=0;i<n;i++){
   const a=TAU*i/n;
   this.particles.push({x:o.x,y:o.y+1.4,z:o.z,vx:sin(a)*6,vz:cos(a)*6,vy:1+Math.random()*6,life:.34,color});
  }
 }
 damage(n){
  const p=this.p;if(p.immune>0||this.dead)return;
  p.hp=max(0,p.hp-n);p.immune=.8;p.flash=.23;p.stun=.17;p.pending=false;
  this.streak=this.streakTime=0;this.flow=0;this.clean=false;this.sway=.1;
  this.spark(p,7,0xff4545);this.emit('hurt',p);
  if(!p.hp){this.dead=true;this.emit('down',p)}
 }
 enemy(e,dt){
  if(e.vehicle)return this.drive(e,dt);
  if(e.drone)return this.hover(e,dt);
  const p=this.p,d=dist(e,p),dy=abs(e.y-p.y),old={...e};
  e.attack-=dt;e.flash-=dt;e.stun-=dt;e.delay-=dt;e.walk=0;
  e.vy-=26*dt;e.y+=dt*e.vy;
  if(e.knock>0){
   e.x+=sin(e.push)*e.knock*dt;e.z+=cos(e.push)*e.knock*dt;e.knock*=Math.exp(-8*dt);
  }
  if(e.wind>0){
   e.wind-=dt;
   if(e.wind<=0){
    e.attack=.29;e.delay=e.heavy?1.45:1.08;
    if(e.bomber){this.lob(e);e.delay=1.9}
    else if(e.gunner){
     const angle=e.aim;
     this.shots.push({x:e.x,y:e.y+1.25,z:e.z,owner:e,dx:sin(angle),dz:cos(angle),life:1.45});
     e.delay=1.6;this.emit('shot',e);
    }else if(dy<2.3&&d<(e.heavy?3.95:2.9)&&cos(bear(e,p)-e.yaw)>-.25){
     this.damage(e.heavy?2:1);
    }
   }
  }else if(this.started&&e.stun<=0&&e.attack<=0&&d<15&&dy<3.3&&dist(p,this.site)<23){
   e.yaw=e.guard?turn(e.yaw,bear(e,p),min(1,dt*3.2)):bear(e,p);
   if(e.gunner&&d<5&&e.delay>.15){
    const back=at(e,e.yaw,-dt*2.4);
    if(!inside(back,{...this.site,w:12,d:12})||under(back,.52))e.walk=0;
    else{e.x=back.x;e.z=back.z;e.walk=2.4}
   }else if(d>(e.gunner?12:e.heavy?2.75:2.08)){
    e.walk=e.heavy?2.4:3.15;const angle=e.yaw+(d>3.6&&d<9&&!e.gunner?.35*e.hand:0);
    e.x+=sin(angle)*dt*e.walk;e.z+=cos(angle)*dt*e.walk;
   }else if(e.delay<=0){e.aim=e.yaw;e.wind=e.gunner?.98:e.heavy?.9:.62;e.hand*=-1}
  }else if(dist(e,this.site)>4.2&&(d>15||dy>4)){
   e.yaw=bear(e,this.site);e.walk=2.5;e.x+=sin(e.yaw)*dt*e.walk;e.z+=cos(e.yaw)*dt*e.walk;
  }
  for(const f of this.enemies)if(e!==f&&dist(e,f)<1.28){
   const a=bear(f,e);e.x+=sin(a)*dt*2;e.z+=cos(a)*dt*2;
  }
  e.stride+=e.walk*dt*3.8;
  if(this.roof){
   e.x=clip(e.x,this.site.x-7.5,this.site.x+7.5);e.z=clip(e.z,this.site.z-7.5,this.site.z+7.5);
  }
  collide(e,old,false);
 }
 step(dt){
  if(this.dead)return;
  if(this.qte){this.ride(dt);return}
  if(this.finale){this.strike(dt);return}
  this.time+=dt;
  this.sway=max(0,this.sway-dt);this.shock-=dt;
  this.bolt=max(0,this.bolt-dt*2.6);
  if(this.storm()>.5&&Math.random()<dt*.13){this.bolt=1;this.emit('thunder')}
  if((this.streakTime-=dt)<=0)this.streak=0;
  if(this.wreck&&(this.wreck.t+=dt)>9)this.wreck=null;
  for(const e of this.defeated)e.fall+=dt;
  this.defeated=this.defeated.filter(e=>e.fall<1.02);
  for(const r of this.rings)r.age+=dt;
  this.rings=this.rings.filter(r=>r.age<.45);
  this.street.update(this,dt);
  const p=this.p,i=this.input,old=point(p.x,p.y,p.z),mag=min(1,hypot(i.x,i.z)),go=mag>.09;
  const dir=this.yaw+atan2(i.x,i.z);let bankTo=0;
  if(go)this.started=true;
  for(const k of ['counter','land','attack','chain','evade','immune','cooldown','stun','flash','launch','flip'])p[k]-=dt;
  if(this.done&&(this.next-=dt)<=0)this.spawn();
  if(this.clock>0&&this.started&&!this.done&&(this.clock-=dt)<=0){this.timeout();if(this.dead)return}
  if(this.bench)this.bench.shy-=dt;
  if(this.kind==='bombs'&&this.objective&&dist(p,this.site)<4.8&&p.y<16)this.charge();
  if(i.fight||p.queued&&p.evade<=0){this.attack();if(p.evade<=0)p.queued=false}
  if(i.swing&&!p.wall&&!p.rope&&p.launch<.24&&!i.fight)this.hook();
  if(p.dive){
   const v=p.dive,e=v.target,f=min(1,(v.t+=dt)/v.duration),a=p.yaw;
   p.x=lerp(v.start.x,e.x-sin(a)*1.38,f);p.z=lerp(v.start.z,e.z-cos(a)*1.38,f);p.y=lerp(v.start.y,e.y,f*f);
   this.yaw=turn(this.yaw,a,dt*6);
   if(f>=1&&e.vehicle){this.board(e);return}
   if(f>=1){p.vy=0;p.dive=null;p.combo=2;p.span=p.attack=.39;this.hit(true);this.emit('slam',p)}
  }else{
   if(p.pending&&p.span-p.attack>.135)this.hit();
   if(p.evade>0){
    p.x+=sin(p.roll)*dt*16;p.z+=cos(p.roll)*dt*16;
   }else if(p.pending&&p.lock&&dist(p,p.lock)>1.48){
    const step=min(dist(p,p.lock)-1.48,dt*(p.charged?119:58));
    p.x+=sin(p.yaw)*step;p.z+=cos(p.yaw)*step;
   }else if(p.rope){
    const a=p.rope;a.t+=dt;
    if(go){const was=a.yaw;a.yaw=turn(a.yaw,dir,min(1,dt*3.4));bankTo=clip((a.yaw-was)/dt*.13,-.3,.3)}
    p.yaw=a.yaw;
    // Trade height for speed and back again, with a steady push toward cruising speed.
    a.v=lerp(a.v,(this.skills.has(4)?33:26)+min(this.flow,6)*1.3,min(1,dt*2));
    a.now=sqrt(max(100,a.v*a.v-31*a.len*(1-cos(a.a))));
    a.a+=a.now/a.len*dt;a.lift*=Math.exp(-3.4*dt);
    p.speed=lerp(p.speed,a.now*cos(a.a),min(1,dt*11));p.vy=lerp(p.vy,a.now*sin(a.a)+a.lift,min(1,dt*11));
    p.x+=sin(a.yaw)*p.speed*dt;p.z+=cos(a.yaw)*p.speed*dt;
    if(a.a>=a.max)this.release();
   }else{
    // In the air you steer by turning, and momentum carries. Pulling back brakes.
    const brake=go&&!p.ground&&cos(dir-p.yaw)<-.35;
    if(go&&p.attack<=0&&!brake)p.yaw=turn(p.yaw,dir,min(1,dt*(p.ground||p.speed<10?17:4.6)));
    const want=go?(p.attack>0?2.2:8.6)*mag:0;
    p.speed=lerp(p.speed,brake?0:want,min(1,dt*(p.ground?15:p.attack>0?5:brake?3.6:p.launch>0?.35:.8)));
    if(p.stun<=0){p.x+=sin(p.yaw)*p.speed*dt;p.z+=cos(p.yaw)*p.speed*dt}
   }
   if(p.attack>0&&p.lock)this.yaw=turn(this.yaw,p.yaw,dt*6);
   if(!p.rope)p.vy-=dt*(p.launch>0&&p.vy>0?21:26);
   p.y+=p.vy*dt;
  }
  if(p.y>52){p.y=52;p.vy=min(0,p.vy)}
  if(p.wall&&i.swing&&!go){p.x+=sin(p.yaw)*.02;p.z+=cos(p.yaw)*.02}
  const landing=!p.ground&&p.vy< -6;
  collide(p,old,(go||!!p.rope||i.swing)&&p.evade<=0&&!p.dive);
  if(p.wall){p.rope=null;p.launch=0}
  if(p.ground){
   p.launch=0;p.tricked=false;if(landing)p.land=.27;
   if((this.rest+=dt)>.4&&this.flow){if(this.flow>1)this.emit('bank',this.flow);this.flow=0}
  }else this.rest=0;
  for(const q of caches)if(!this.found.has(q.id)&&dist(p,q)<2.45&&abs(p.y-q.y)<3){
   this.found.add(q.id);p.maxHP++;p.hp=p.maxHP;this.spark(p,20,0xffde22);this.emit('cache',q);
  }
  // The camera swings in behind you unless you are looking around yourself.
  this.lean=lerp(this.lean,bankTo,min(1,dt*5));this.looked-=dt;
  const free=!p.ground&&!p.wall&&p.speed>12;
  if((free||this.isRush&&this.started)&&!p.dive&&this.looked<=0&&i.z>-.2){
   // Steering turns the camera with you. In a race it otherwise eases toward the next ring.
   const steering=abs(i.x)>.3,off=sin(bear(p,this.site)-this.yaw);
   const ring=this.isRush&&dist(p,this.site)>9&&!(steering&&i.x*off<0&&abs(off)>.3);
   this.yaw=turn(this.yaw,ring?bear(p,this.site):p.yaw,min(1,dt*(ring?2.7:!free?0:steering?2.5:1.5)));if(free)this.pitch=lerp(this.pitch,clip(.2-p.vy*.012,.05,.42),min(1,dt*1.6));
  }
  p.walk=p.wall?6:p.ground?p.speed:0;p.stride+=p.walk*dt*1.85;
  for(const e of this.enemies)this.enemy(e,dt);
  this.trouble(dt);if(this.ally)this.partner(dt);if(this.dead)return;
  for(const s of this.shots){
   s.x+=s.dx*dt*16;s.z+=s.dz*dt*16;s.y+=(s.dy||0)*dt*16;s.life-=dt;
   if(dist(p,s)<.72&&abs(s.y-p.y-1.08)<1.02){this.damage(1);s.life=0}
   if(level(s)>s.y||s.y<0)s.life=0;
  }
  this.shots=this.shots.filter(s=>s.life>0);
  for(const f of this.particles){f.x+=f.vx*dt;f.z+=f.vz*dt;f.y+=f.vy*dt;f.vy-=19*dt;f.life-=dt}
  this.particles=this.particles.filter(f=>f.life>0);
 }
}
// Sky Race: out across all three districts at sunset, then home the other way through a storm.
const outbound=[
 ['West Harbor',[[0,13,-62],[-30,14,-60],[-62,15,-60],[-90,13,-38],[-90,15,2],[-90,13,42],[-62,16,60],[-60,14,90],[-28,13,90],[-30,15,55],[-58,14,30],[-60,15,4],[-32,13,0]]],
 ['Midtown',[[0,15,0],[0,13,32],[2,15,60],[30,15,60],[30,12,24],[30,15,-14],[28,14,-30],[2,13,-30],[-30,15,-34],[-30,13,-74],[-28,14,-90],[0,16,-90],[30,14,-88],[30,15,-54],[32,14,-30],[56,13,-30],[60,15,4]]],
 ['East Heights',[[60,14,42],[62,15,74],[90,13,88],[90,16,48],[90,14,8],[90,13,-32],[90,16,-72],[88,15,-90],[62,14,-90],[60,15,-56],[58,14,-30],[34,13,-30],[2,15,-28],[0,14,12],[0,16,52],[0,14,94]]]
];
const homeward=n=>[...outbound[n][1]].reverse();
const legs=[...outbound,
 ['Heights return',[[30,15,88],[32,14,60],[30,15,28],[28,14,0],[2,14,0],...homeward(2).slice(3)]],
 ['Midtown return',homeward(1)],
 ['Harbor return',homeward(0)]
];
const gates=legs.flatMap(([,list],leg)=>list.map(([x,y,z])=>({x,y,z,leg})));
// Is there a building between two points?
function hidden(a,b){
 for(let k=1;k<16;k++){const t=k/16,u=under({x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t)});if(u&&u.h>lerp(a.y,b.y,t)+1)return true}
 return false;
}
const medals=[['Gold',165],['Silver',205],['Bronze',260]];
class Rush extends Metro{
 constructor(emit=()=>{}){
  super(0);this.emit=emit;this.isRush=true;this.enemies=[];this.hideVictim=true;this.kind='race';this.gate=0;this.split=0;this.splits=[];this.hour=0;this.title='SKY RACE';
  const roof=buildings.find(b=>b.x===-15&&b.z===-105);
  this.p=fighter(-7.6,roof.h,-105,.18,8);this.yaw=.1;this.site=this.ring(0);
 }
 night(){return smooth(.1,.5,this.hour)}
 storm(){return .8*smooth(.5,.62,this.hour)}
 // Rings on the way home drift from side to side.
 ring(i){
  const q=gates[i];if(q.leg<3||i===gates.length-1)return q;
  const from=gates[i-1],a=bear(from,q)+PI/2,s=sin(this.time*1.15+i*1.7)*3.6;
  return point(q.x+sin(a)*s,q.y+cos(this.time*.9+i)*1.4,q.z+cos(a)*s);
 }
 step(dt){
  if(this.finished)return;
  super.step(dt);
  if(this.started)this.split+=dt;
  this.hour=lerp(this.hour,this.gate/gates.length,min(1,dt*.6));
  const p=this.p,q=this.site=this.ring(this.gate);
  if(dist(p,q)<6.4&&abs(p.y+1-q.y)<8){
   const leg=gates[this.gate].leg;
   this.gate++;this.spark(p,20,0xffde22);this.rings.push({...point(p.x,p.y,p.z),age:0,size:6});
   if(!p.ground){p.vy=max(p.vy,7);p.speed=max(p.speed,24);p.tricked=false}
   const last=this.gate>=gates.length;
   if(last||gates[this.gate].leg!==leg)this.splits.push(Math.round(this.split*10)/10);
   if(last){this.finished=true;this.emit('finish');return}
   this.site=this.ring(this.gate);this.emit(gates[this.gate].leg!==leg?'leg':'gate',leg);
  }
 }
}
