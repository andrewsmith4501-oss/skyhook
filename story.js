'use strict';
const finalMission=episodes.length-1;
// Comic pages hidden around the city, in reading order.
const pages=[
 [[-75,-45],'Inez, first week','My new boss solders with his eyes closed. Says you can hear a bad joint. I laughed. Then he found one from across the room.'],
 [[-15,-45],'Rooftop note','If you can read this, you climbed up here for no reason. Me too. Nice view. The one in yellow'],
 [[45,45],'Vale, notebook','I built a line reel that hums a second before a fault. Inez asked what it was for. I said, listening. I will never build another.'],
 [[-45,75],'Rivet, harbor log','New client pays in advance and never gives a name. He tapped the table the whole time. One two three. One two three.'],
 [[75,45],'Inez, year eleven','Tomás wants to test the grid by turning it all off at once. He was joking. I am almost sure he was joking.'],
 [[-75,75],'Fire report','Substation 9. Door jammed from outside. One engineer unaccounted for. Coat found on the rail, folded. A caller reported knocking, then hung up.'],
 [[15,-75],'Echo, day 1','He says my name is Echo because I came back. I do not remember leaving.'],
 [[-45,15],'Echo, day 90','Watched the yellow one save a dog from a ledge. Forty seconds. It had no tactical value. I watched it nine times.'],
 [[75,-45],'Sideband, voicemail','Hey, it’s me. The music guy wants another blackout. A longer one. I said for who? He said for the audience.'],
 [[15,75],'Vale, notebook','Crown wants a throne. Rivet wants a fight. They will do for the overture.'],
 [[-15,-75],'Echo, day 212','I practiced smiling in the visor. I think you have to mean it.'],
 [[45,75],'Inez, last page','If you ever find this, Tomás: I kept your chair. I kept it for two years. Then I needed the space.']
].map(([[x,z],title,text],id)=>({id,x,z,y:level({x,z}),title,text}));
// Standing jobs for free roam. Three are open at a time.
const contracts=[
 ['perfect','Sixth sense','Land 6 perfect dodges',6,90],['counter','Return to sender','Land 5 counters',5,90],['ko','Street sweeper','Knock out 15 enemies',15,100],
 ['flow','Golden thread','Let go on gold 20 times',20,100],['trick','Show-off','Do 12 air tricks',12,80],['getaway','Road closed','Stop 2 getaway cars',2,140],
 ['drones','Clear skies','Bring down 8 drones',8,110],['bombs','Cool head','Finish a bomb run',1,120],['finisher','Exclamation point','Use 3 finishing moves',3,120],
 ['crack','Can opener','Break 4 riot shields',4,110],['chain','Never touch down','Reach a chain of 8',1,130],['page','Archivist','Find 2 comic pages',2,100]
];
const suits=[
 {name:'Daybreak',coat:0xffc523,scarf:0xff3537,trim:0x30ffe5},
 {name:'Foundry',coat:0xff5520,scarf:0xffd13c,trim:0xfff2bc},
 {name:'Ghostwave',coat:0x99f6ff,scarf:0x663aff,trim:0x19fff1},
 {name:'Night reign',coat:0x8344df,scarf:0x13f9df,trim:0xffcb36},
 {name:'Echo',coat:0x5a25d6,scarf:0x2456ff,trim:0xffb21f},
 {name:'Live wire',coat:0x2b3040,scarf:0xb8ff2e,trim:0xd8ff6a},
 {name:'Encore',coat:0xfff0d8,scarf:0xff2f74,trim:0xffc523}
];
// Sam's own clothes.
const street={name:'Sam',coat:0xe0663a,scarf:0xe0663a,trim:0x30ffe5,plain:true};
// Three branches of three. The third row was added with Act 4, so saved numbers 0 to 5 keep their meaning.
const talents=[
 ['Heavy heel','Combo kicks deal 3 damage instead of 2.'],['Overload','Shockwaves trigger every 4 hits instead of 6.'],
 ['Quick step','Dodge again after 0.5 seconds.'],['Sixth gear','The gold dodge window lasts 50% longer in melee.'],
 ['Slingshot','Raise top swing speed from 26 to 33 m/s.'],['Meteor','Dive strikes hit for 5 damage in an 8 m radius.'],
 ['Static field','Perfect dodges release a shockwave around you.'],['Second wind','Perfect dodges restore 1 health.'],['Tailwind','Perfect releases throw you higher and faster.']
];
const needs=j=>j>5?j*2-11:j%2?j-1:-1;
const ranks=[['Rookie',0],['Rooftop regular',300],['Night runner',800],['Line walker',1500],['Skybreaker',2500],['City legend',4000],['Folk hero',6000],['Myth',9000]];
class Profile{
 constructor(data={}){
  this.cleared=Number.isInteger(data?.cleared)?clip(data.cleared,0,episodes.length):0;
  this.rep=Number.isFinite(data?.rep)?max(0,floor(data.rep)):0;
  // Splits at the end of each leg. Saved as tour: times from the shorter course don't compare.
  this.tour=Array.isArray(data?.tour)&&data.tour.length===legs.length&&data.tour.every((v,i,a)=>Number.isFinite(v)&&v>(a[i-1]||20))?data.tour:null;
  this.suit=0;this.skills=[];
  this.pages=Array.isArray(data?.pages)?[...new Set(data.pages.filter(i=>pages[i]))]:[];
  this.seen=Array.isArray(data?.seen)?data.seen.filter(v=>typeof v==='string'):[];
  // The story was retold, so earlier viewings of the cutscenes don't count.
  if(data?.tale!==3)this.seen=[];
  this.solo=data?.solo===true;this.jobsDone=Number.isInteger(data?.jobsDone)?max(0,data.jobsDone):0;
  // Where to pick up an unfinished mission, and the choices made along the way.
  this.tales=Array.isArray(data?.tales)?[...new Set(data.tales.filter(id=>tales.some(t=>t.id===id)))]:[];
  this.mark=Number.isInteger(data?.mark?.m)&&chapterAt(data.mark.m)&&(data.mark.m>99||data.mark.m<=this.cleared)&&data.mark.s>0&&data.mark.s<chapterAt(data.mark.m).steps.length?{m:data.mark.m,s:data.mark.s}:null;
  this.choices=Object.fromEntries(['rivet','sideband','echo','truth','dinner','crown','witness','pike','name'].filter(k=>['a','b'].includes(data?.choices?.[k])).map(k=>[k,data.choices[k]]));
  this.jobs=Array.isArray(data?.jobs)?data.jobs.filter(j=>contracts[j?.id]&&Number.isFinite(j.n)).slice(0,3).map(({id,n})=>({id,n})):[];this.fill();
  if(Number.isInteger(data?.suit)&&data.suit>=0&&data.suit<suits.length&&data.suit*2<=this.cleared)this.suit=data.suit;
  if(Array.isArray(data?.skills))talents.forEach((_,i)=>{if(data.skills.includes(i))this.buy(i)});
 }
 // Both halves of someone's story are done.
 helped(who){return tales.every(t=>t.who!==who||this.tales.includes(t.id))}
 open(t){return this.cleared>=t.need&&(t.part===1||this.tales.includes(t.who+1))}
 get race(){return this.tour?this.tour[this.tour.length-1]:0}
 get rank(){let r=0;ranks.forEach((v,i)=>{if(this.rep>=v[1])r=i});return r}
 get points(){return this.cleared+this.rank+floor(this.pages.length/4)-this.skills.length}
 // Keep three different contracts open, working through the list in order.
 fill(){for(let k=0;this.jobs.length<3&&k<contracts.length*2;k++){const id=(this.jobsDone+k)%contracts.length;if(!this.jobs.some(j=>j.id===id))this.jobs.push({id,n:0})}}
 progress(key,n=1){
  const j=this.jobs.find(j=>contracts[j.id][0]===key);if(!j)return null;
  const c=contracts[j.id];j.n+=n;if(j.n<c[3])return null;
  this.jobs=this.jobs.filter(x=>x!==j);this.jobsDone++;
  for(let k=0;this.jobs.length<3;k++){const id=(j.id+3+k)%contracts.length;if(id!==j.id&&!this.jobs.some(x=>x.id===id))this.jobs.push({id,n:0})}
  return c;
 }
 earn(n){const was=this.rank;this.rep+=Math.round(n);return this.rank>was}
 buy(i){
  if(!talents[i]||this.points<1||this.skills.includes(i)||(needs(i)>=0&&!this.skills.includes(needs(i))))return false;
  this.skills.push(i);return true;
 }
 finish(i){
  if(i>99){const id=tales[i-100].id;if(this.tales.includes(id))return false;this.tales.push(id);return true}
  if(i!==this.cleared||!episodes[i])return false;this.cleared++;return true}
 apply(g){g.kit=suits[this.suit];g.p.kit=g.plain?street:g.kit;g.skills=new Set(this.skills);g.perks=new Set(Object.keys(people).filter(k=>this.helped(k)));if(g.perks.has('jo'))g.focus=max(g.focus,50)}
}
// Keep street-level clues clear of the walls they lean against.
function offWall(x,z){
 const b=under({x,z},2.3);if(!b)return [x,z];
 const dx=b.w-abs(x-b.x),dz=b.d-abs(z-b.z);
 if(min(dx,dz)>3)return [x,z];
 return dx<dz?[b.x+Math.sign(x-b.x)*(b.w+2.4),z]:[x,b.z+Math.sign(z-b.z)*(b.d+2.4)];
}
function missionPoint([x,z]){return point(x,level({x,z}),z)}
// A step can wait on an earlier choice: [choice, value], or [choice, '!value'] for everyone else.
const suits2=(w,past)=>!w||(typeof w[1]==='string'&&w[1][0]==='!'?past[w[0]]!==w[1].slice(1):past[w[0]]===w[1]);
class Blackout extends Metro{
 // from: the step to pick up at. past: choices made earlier in the story.
 constructor(index,emit=()=>{},from=0,past={}){
  super();this.emit=()=>{};this.index=index;this.chapter=chapterAt(index);this.isTale=index>99;this.past=past;this.isStory=true;this.spoke={};this.hideVictim=true;
  this.enemies=[];this.steps=this.chapter.steps.filter(s=>suits2(s.when,past));this.part=min(from,this.steps.length-1);
  this.bonus=index>7&&!this.isTale&&past.rivet==='b'?2:0;
  const here=this.placeOf(this.part),before=this.part?this.placeOf(this.part-1):missionPoint(this.chapter.start);
  this.beginPart();
  this.travel(dist(here,before)<2?point(before.x,before.y,before.z-6.5):before);
  if(this.part&&this.steps.slice(0,this.part).some(s=>s.join))this.join(suits[4]);
  this.yaw=this.p.yaw=bear(this.p,this.site);this.emit=emit;
 }
 placeOf(i){
  const s=this.steps[i],q=s.at||s.to?.[s.to.length-1]||s.spots?.[0]||(i?null:this.chapter.start);
  return q?missionPoint(q):this.placeOf(i-1);
 }
 night(){return this.chapter.night??[.46,.72,.79,.86,.93,1,.95,1,.34,.08,.62,1][this.index]}
 power(){return this.isTale?this.chapter.power??1:this.index>5?1:this.index===5&&this.done?clip((4.5-this.next)/1.45,0,1):0}
 storm(){return this.isTale?this.chapter.storm||0:[0,0,0,0,0,0,.85,1,0,0,0,1][this.index]}
 // Without the reel there is nothing to swing on.
 action(k,on){if(this.plain&&k!=='dodge'){if(on)this.emit('noreel');return}super.action(k,on)}
 get lift(){return this.steps?.[this.part]?.lift&&!this.done?this.site:null}
 timeout(){this.dead=true;this.late=true;this.emit('down')}
 beginPart(){
  const s=this.steps[this.part],keep=s.keep&&this.clock>0;
  Object.assign(this,{objective:false,enemies:[],boss:null,holding:null,clues:null,tail:null,device:null,bench:null,kind:'crew',hideVictim:true,roof:false});
  this.plain=!!s.plain;if(this.kit)this.p.kit=this.plain?street:this.kit;
  if(!keep)this.clock=s.clock||0;this.timed=this.clock>0;this.title=s.title;
  if(s.join&&!this.ally){this.join(suits[4]);if(this.past.echo==='b'&&this.index===8)this.focus=100}
  if(s.kind==='go'){this.route=s.to;this.checkpoint=0;this.beacon()}
  else if(s.kind==='fight')this.encounter(s.at,s.crew,s.victim);
  else if(s.kind==='chase'||s.kind==='tail'){
   this.getaway([missionPoint(s.at)]);this.title=s.title;this.clock=0;this.kind=s.kind==='chase'?'getaway':'crew';
   if(s.stages)this.site.stages=s.stages;
   if(s.kind==='tail'){this.tail={t:0,need:s.time,heat:0};this.site.shy=1e9}
  }else if(s.kind==='search'){this.clues=s.spots.map(([x,z,who,line])=>({...missionPoint(offWall(x,z)),who,line}));this.site=this.clues[0]}
  else if(s.kind==='hold'){this.site=missionPoint(s.at);this.roof=this.site.y>0;this.holding={t:0,need:s.time,r:6.5,n:0,rest:1.5};this.device=this.site}
  else if(s.kind==='work'){this.site=missionPoint(s.at);this.roof=this.site.y>0;this.device=this.site}
  else this.site=this.placeOf(this.part);
  this.emit('part',s);
 }
 nextPart(){
  const s=this.steps[this.part];this.emit('partdone',s);
  if(this.part>=this.steps.length-1){this.objective=false;this.done=true;this.next=4.5;this.clock=0;this.emit('safe');return}
  const p=this.p;p.hp=min(p.maxHP,p.hp+3);this.hazards=[];this.part++;if(this.steps[this.part].lift)p.hp=p.maxHP;this.beginPart();
 }
 more(){if(!this.holding)this.nextPart();return true}
 beacon(){
  this.objective=true;this.site=missionPoint(this.route[this.checkpoint]);this.roof=this.site.y>0;
  const s=this.steps[this.part];this.title=s.title+(this.route.length>1?' '+(this.checkpoint+1)+' / '+this.route.length:'');
  if(s.people){this.victim=at(this.site,0,1.8);this.hideVictim=false}
 }
 encounter(place,crew,victim){
  this.site=missionPoint(place);this.roof=this.site.y>0;this.victim=at(this.site,0,3.9);this.hideVictim=!victim;
  this.enemies=[];this.boss=null;this.muster(crew);
 }
 muster(crew){
  const from=this.enemies.length;
  crew.forEach((type,k)=>{
   const i=from+k;
   if(type==='drone'){this.enemies.push(drone(this.site.x+sin(i*2.1)*6,this.site.z+cos(i*2.1)*6,8+i*2.1,i));return}
   const v=at(this.site,0,[0,1,2,3.2][k%4]),e=makeFoe(type,v.x+(crew.length===1?0:[-1,1.4,2.7,-2.6][k%4])+(this.holding?(i%2?5:-5):0),v.y,v.z,i);
   if(e.boss)this.boss=e;
   if(type==='Conductor')Object.assign(e,{beat:2.2,bar:0,cast:0,phase:0});
   if(type==='Echo')Object.assign(e,{mimic:true,kit:suits[4],hop:1.6,read:0});
   if(type==='shade')Object.assign(e,{mimic:true,kit:{coat:0x2d2358,scarf:0x7a5cff,trim:0xff8a1f}});
   this.enemies.push(e);
  });
  if(this.steps[this.part].cracked)for(const e of this.enemies)if(e.guard){e.guard=false;e.hp=min(e.hp,5)}
 }
 leap(e,dt){
  const l=e.leap,p=this.p;
  l.t=min(1,l.t+dt/.86);e.flash-=dt;e.stun-=dt;
  e.x=lerp(l.from.x,l.to.x,l.t);e.z=lerp(l.from.z,l.to.z,l.t);e.y=lerp(l.from.y,l.to.y,l.t)+sin(PI*l.t)*6.5;
  e.ground=false;e.speed=20;e.yaw=bear(l.from,l.to);
  if(l.t<1)return;
  if(l.retreat){
   // She breaks away from a combo, then comes straight back.
   Object.assign(e,{leap:null,ground:true,vy:0,y:l.to.y,speed:0,delay:.5,hop:e.enraged?.4:.65});this.spark(e,8,0xa06bff);return;
  }
  e.leap=null;e.ground=true;e.vy=0;e.y=l.to.y;e.speed=0;e.attack=.3;e.combo=2;e.span=.3;e.delay=e.enraged?.55:.95;
  this.rings.push({...point(e.x,e.y,e.z),age:0,size:4.4,color:0xa06bff});this.sway=.13;this.spark(e,14,0xa06bff);this.emit('slam',e);
  // At half health some leaps come in pairs.
  if(e.enraged&&!l.second&&this.random()<.5){e.hop=.34;e.second=true}
  if(dist(p,e)<3.4&&abs(p.y-e.y)<1.6)this.damage(2);
 }
 hit(slam=false){
  const e=this.boss,was=e?.hp,counter=this.p.charged,open=e?.stun>.4;
  super.hit(slam);
  if(e?.boss!=='Echo'||e.hp<=0||e.hp>=was||e.leap)return;
  if(counter||open){e.read=0;return}
  // Echo has studied the hero's combos. Only a counter keeps her in place.
  if(++e.read<(e.enraged?3:4)||e.wind>0)return;
  e.read=0;
  let to=null,best=-1;
  for(let i=0;i<8;i++){
   const q=at(e,i*PI/4,8),x=clip(q.x,this.site.x-7.5,this.site.x+7.5),z=clip(q.z,this.site.z-7.5,this.site.z+7.5),d=dist({x,z},this.p);
   if(d>best){best=d;to=point(x,this.site.y,z)}
  }
  e.leap={from:point(e.x,e.y,e.z),to,t:.25,retreat:true};e.knock=0;this.emit('read',e);
 }
 // The Conductor plays in bars: a ring to dodge through, lightning to step out of, then a fan of sparks.
 conduct(e,dt){
  const p=this.p,s=this.site,phase=e.hp<=e.maxHP*.34?2:e.hp<=e.maxHP*.68?1:0;
  if(phase>e.phase){
   e.phase=phase;e.enraged=true;e.beat=1.3;e.wind=0;e.stun=0;this.hazards=[];this.emit('phase');this.spark(e,24,0xc8ff3a);
   for(const k of [-1,1]){const f=drone(s.x+k*6,s.z+3*k,2.7,2+k,2);f.delay=1.6+k*.5;f.x=e.x;f.z=e.z;f.y=e.y+2;this.enemies.push(f)}
  }
  e.cast-=dt;
  if(this.started&&e.stun<=0&&e.wind<=0&&e.attack<=0&&dist(p,s)<16&&abs(p.y-s.y)<9&&(e.beat-=dt)<=0){
   const bar=e.bar++%3,box=(x,z)=>[clip(x,s.x-8,s.x+8),clip(z,s.z-8,s.z+8)];
   e.cast=.75;e.delay=max(e.delay,.9);e.beat=[3.1,2.8,3][bar]-.45*phase;this.emit('baton',e);
   if(bar===0)for(let i=0;i<=phase;i++)this.hazards.push({kind:'ring',owner:e,x:e.x,y:s.y,z:e.z,r:-3-i*8.5,speed:(12+phase)*(this.past.sideband==='a'?.8:1),max:17,power:1});
   if(bar===1)for(let i=0;i<4+phase*2;i++){
    const a=i*2.4+this.time,[x,z]=box(i?p.x+sin(a)*(2.6+i*.7):p.x,i?p.z+cos(a)*(2.6+i*.7):p.z);
    this.hazards.push({kind:'bolt',owner:e,x,y:s.y,z,t:0,life:1+i*.13,r:2.1,power:1});
   }
   if(bar===2){const aim=bear(e,p),n=5+phase*2;for(let i=0;i<n;i++){const a=aim+(i-(n-1)/2)*.27;this.shots.push({x:e.x,y:e.y+1.25,z:e.z,owner:e,dx:sin(a)*.8,dz:cos(a)*.8,life:1.7,color:0xc8ff3a})}this.emit('shot',e)}
  }
  super.enemy(e,dt);e.speed=e.walk;
 }
 enemy(e,dt){
  if(e.leap)return this.leap(e,dt);
  if(e.boss==='Conductor')return this.conduct(e,dt);
  if(e.boss&&!e.enraged&&e.hp<=e.maxHP*.5){
   e.enraged=true;e.gunner=e.boss==='Sideband'||e.boss==='Crown';e.delay=0;e.stun=0;e.knock=0;e.attack=0;
   e.wind=e.gunner?1.1:.88;e.aim=e.yaw=bear(e,this.p);e.shield=true;
   this.emit('phase');this.spark(e,20,0xca66ff);
   if(e.boss==='Echo')for(const s of [-1,1]){
    // Two flickering copies join in, so the crowd matters as much as the boss.
    const q=at(e,e.yaw+PI/2*s,2.6),f=fighter(q.x,e.y,q.z,e.yaw,5);
    Object.assign(f,{id:2+s,hand:s,delay:1.2+s*.4,mimic:true,kit:{coat:0x2d2358,scarf:0x7a5cff,trim:0xff8a1f}});
    this.enemies.push(f);this.spark(f,12,0xa06bff);
   }
  }
  if(e.shield&&e.wind<=0)e.shield=false;
  if(e.boss==='Echo'&&this.started&&!this.dead){
   const p=this.p,d=dist(e,p);
   if((e.hop-=dt)<=0&&e.wind<=0&&e.stun<=0&&e.attack<=0&&d>3&&d<24&&abs(p.y-e.y)<9&&inside(p,{...this.site,w:9.6,d:9.6})){
    const to=point(clip(p.x,this.site.x-7.5,this.site.x+7.5),this.site.y,clip(p.z,this.site.z-7.5,this.site.z+7.5));
    e.leap={from:point(e.x,e.y,e.z),to,t:0,second:!!e.second};e.second=false;e.hop=e.enraged?1.9:2.8;this.emit('hook',e);return;
   }
  }
  const fire=e.wind>0&&e.wind<=dt;
  super.enemy(e,dt);
  e.speed=e.walk*2;
  if(!fire||!e.boss)return;
  e.shield=false;
  if(e.gunner){
   const bolt=this.shots[this.shots.length-1];
   for(const offset of e.boss==='Crown'?[-.42,-.21,.21,.42]:[-.24,.24]){
    this.shots.push({...bolt,dx:sin(e.aim+offset),dz:cos(e.aim+offset)});
   }
   e.delay=.8;
  }else{e.delay={Rivet:.97,Echo:.52}[e.boss]||.64;this.spark(e,10,0xff7722)}
  if(e.enraged&&e.boss==='Crown')e.gunner=!e.gunner;
 }
 step(dt){
  if(this.dead||this.finished||this.paused)return;
  super.step(dt);
  if(this.dead)return;
  const p=this.p,q=this.site,s=this.steps[this.part],d=dist(p,q),dy=abs(p.y-q.y);
  // The first time you come face to face, the camera takes a moment.
  if(this.boss&&!this.met&&d<12&&dy<2.5&&!this.done){this.met=true;this.p.queued=false;this.emit('meet',this.boss)}
  if(this.done){this.yaw+=dt*.32;if(this.next<(this.index===5?2.05:3.2)){this.finished=true;this.emit('debrief')}return}
  if(this.objective){
   if(d<4.5&&dy<(this.roof?7:24)){
    this.spark(p,20,0x17ffe9);this.checkpoint++;
    if(this.checkpoint<this.route.length){this.emit('relay',s);this.beacon()}else this.nextPart();
   }
  }else if(this.clues){
   const c=this.clues.find(c=>dist(p,c)<2.6&&abs(p.y-c.y)<3.4);
   if(c){this.clues=this.clues.filter(x=>x!==c);this.spark(p,14,0xfff0b0);this.emit('clue',c);if(!this.clues.length){this.nextPart();return}}
   this.site=[...this.clues].sort((a,b)=>dist(a,p)-dist(b,p))[0];
  }else if(this.holding){
   const h=this.holding;h.in=d<h.r&&dy<3.5;
   if(this.started&&h.in)h.t+=dt;
   if(this.started&&(h.rest-=dt)<=0&&this.enemies.length<3){this.muster(s.crews[h.n++%s.crews.length]);h.rest=this.enemies.length?8.5:3}
   if(h.t>=h.need){
    // The work is done, so whoever is left backs off.
    for(const e of this.enemies)if(e.drone)this.spark(e,14,0xff7a22);else this.defeated.push({...e,fall:.001,attack:0,wind:0,flash:0});
    this.enemies=[];this.shots=[];this.nextPart();
   }
  }else if(this.tail){
   const t=this.tail;t.gap=d;
   if(this.started){
    if(d>13&&d<52)t.t+=dt;
    t.heat=clip(t.heat+(d<13?.55:-.35)*dt,0,1);
    if(t.heat>=1){t.heat=0;t.t=max(0,t.t-t.need*.3);const e=q;e.speed=20;this.emit('spotted')}
   }
   if(t.t>=t.need){this.enemies=[];this.nextPart()}
  }else if(s.kind==='work'){
   if(!this.qte&&d<3.1&&dy<2.5&&!p.rope&&(!this.bench||this.bench.shy<=0))this.work(q,s.stages,()=>this.nextPart());
  }else if(s.kind==='choice'||s.kind==='scene'){
   if(!this.paused){this.paused=true;this.emit(s.kind,s)}
  }
 }
 // Called once a choice is made or a scene has played.
 go(){this.paused=false;this.nextPart()}
}
