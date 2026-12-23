'use strict';
const episodes=[
 {title:'Last light',district:'West Harbor',target:'Save the engineer',brief:'The harbor goes dark. Two of Rivet’s crew have cornered Inez, the engineer who holds the grid keys.',hint:'Move in and hold Fight to chain punches and kicks.',end:'Inez is safe, but Rivet has the keys. She points to a flash of orange across the docks.',site:[-60,0],crew:['scout','scout']},
 {title:'Iron tide',district:'West Harbor',target:'Beat Rivet',brief:'Rivet is loading the grid keys onto a barge. His welded armor can take a punch. His knees are another story.',hint:'Dodge when the warning turns gold. Hit Fight to counter.',end:'Rivet drops a transmitter. A voice cuts through the static. “Keys copied. Cut the relays.”',approach:[-90,-45],site:[-90,60],crew:['Rivet']},
 {title:'Ghost signal',district:'Midtown',target:'Relay',brief:'Sideband is jamming the emergency channel. Bring three rooftop relays back online so Inez can trace her.',hint:'Follow the blue rings. Swing or push into walls to climb. Tap the alert to aim.',start:[15,-60],route:[[15,-45],[15,-15],[15,15]],end:'Three green lights. Inez traces the broadcast to a nearby rooftop. Sideband is still on the air.'},
 {title:'Dead air',district:'Midtown',target:'Beat Sideband',brief:'Sideband has locked the city out of its own power grid. Take down her guard and break the jammer.',hint:'Dodge her three-shot volleys. Hold Fight to close the gap.',end:'The radio crackles back to life. “It’s Crown. He’s draining the whole grid into his tower.”',approach:[-15,-15],site:[-15,45],crew:['Sideband','scout']},
 {title:'Hot pursuit',district:'East Heights',target:'Trace',brief:'Crown’s couriers are carrying a backup battery through East Heights. Track their signal and intercept the handoff.',hint:'Cross both rings, then clear the intersection. Tap Fight in the air to dive.',start:[60,-84],route:[[60,-60],[60,0]],site:[60,30],crew:['guard','scout','shooter'],end:'You plug the battery into a service lift. One ride left. Inez takes the controls and sends you up.'},
 {title:'Power trip',district:'East Heights',target:'Beat Crown',brief:'One tower is still lit. Crown stands between you and the master switch. Get past him and give the city back its lights.',hint:'Dodge his swings and counter. At half health, watch for a five-shot volley.',approach:[45,15],site:[45,75],crew:['Crown'],end:'Inez flips the switch. Lights sweep from the harbor to the hills. Over the radio, a thousand voices cheer. Then she goes quiet. “If you’re up here… who is that on the bridge?”'},
 {title:'Copycat',district:'Midtown',target:'Trail',brief:'A storm rolls in, and someone in your silhouette is swinging between substations. Every roof she touches goes dark. Inez calls her Echo.',hint:'Follow her trail across the roofs. Tap Fight near a drone to zip straight to it.',start:[0,-66],route:[[15,-45],[15,-15],[45,15],[15,45]],site:[30,60],crew:['drone','drone','drone','drone'],end:'The drones were a distraction. A line snaps tight overhead, and a violet scarf vanishes toward the tallest roof on the west side.'},
 {title:'Last line',district:'West Harbor',target:'Beat Echo',brief:'She trained on your footage. Every swing, every dive, every dodge. But she has only ever watched you win. She has never seen you get back up.',hint:'She slips out of long combos. Dodge on gold, then counter: that is when she can’t get away.',approach:[-15,-15],site:[-45,-45],crew:['Echo'],end:'Echo sits on the ledge, visor cracked, rain running off her hood. You hold out a hand. She looks at the city for a while before she takes it.',finale:'Two lines'}
];
const finalMission=episodes.length-1;
const suits=[
 {name:'Daybreak',coat:0xffc523,scarf:0xff3537,trim:0x30ffe5},
 {name:'Foundry',coat:0xff5520,scarf:0xffd13c,trim:0xfff2bc},
 {name:'Ghostwave',coat:0x99f6ff,scarf:0x663aff,trim:0x19fff1},
 {name:'Night reign',coat:0x8344df,scarf:0x13f9df,trim:0xffcb36},
 {name:'Echo',coat:0x5a25d6,scarf:0x2456ff,trim:0xffb21f}
];
// Three branches of three. The third row was added with Act 4, so saved numbers 0 to 5 keep their meaning.
const talents=[
 ['Heavy heel','Combo kicks deal 3 damage instead of 2.'],['Overload','Shockwaves trigger every 4 hits instead of 6.'],
 ['Quick step','Dodge again after 0.5 seconds.'],['Sixth gear','The gold dodge window lasts 50% longer in melee.'],
 ['Slingshot','Raise top swing speed from 26 to 33 m/s.'],['Meteor','Dive strikes hit for 5 damage in an 8 m radius.'],
 ['Static field','Perfect dodges release a shockwave around you.'],['Second wind','Perfect dodges restore 1 health.'],['Tailwind','Perfect releases throw you higher and faster.']
];
const needs=j=>j>5?j*2-11:j%2?j-1:-1;
const ranks=[['Rookie',0],['Rooftop regular',300],['Night runner',800],['Line walker',1500],['Skybreaker',2500],['City legend',4000]];
class Profile{
 constructor(data={}){
  this.cleared=Number.isInteger(data?.cleared)?clip(data.cleared,0,episodes.length):0;
  this.rep=Number.isFinite(data?.rep)?max(0,floor(data.rep)):0;
  // Splits at the end of each leg. Saved as tour: times from the shorter course don't compare.
  this.tour=Array.isArray(data?.tour)&&data.tour.length===legs.length&&data.tour.every((v,i,a)=>Number.isFinite(v)&&v>(a[i-1]||20))?data.tour:null;
  this.suit=0;this.skills=[];
  if(Number.isInteger(data?.suit)&&data.suit>=0&&data.suit<suits.length&&data.suit*2<=this.cleared)this.suit=data.suit;
  if(Array.isArray(data?.skills))talents.forEach((_,i)=>{if(data.skills.includes(i))this.buy(i)});
 }
 get race(){return this.tour?this.tour[this.tour.length-1]:0}
 get rank(){let r=0;ranks.forEach((v,i)=>{if(this.rep>=v[1])r=i});return r}
 get points(){return this.cleared+this.rank-this.skills.length}
 earn(n){const was=this.rank;this.rep+=Math.round(n);return this.rank>was}
 buy(i){
  if(!talents[i]||this.points<1||this.skills.includes(i)||(needs(i)>=0&&!this.skills.includes(needs(i))))return false;
  this.skills.push(i);return true;
 }
 finish(i){if(i!==this.cleared||!episodes[i])return false;this.cleared++;return true}
 apply(g){g.kit=suits[this.suit];g.p.kit=g.kit;g.skills=new Set(this.skills)}
}
function missionPoint([x,z]){return point(x,level({x,z}),z)}
class Blackout extends Metro{
 constructor(index,emit=()=>{}){
  super();this.emit=emit;this.index=index;this.chapter=episodes[index];this.hideVictim=index!==0;
  this.enemies=[];this.checkpoint=0;this.isStory=true;
  if(this.chapter.route){this.beacon();this.travel(missionPoint(this.chapter.start))}
  else{this.encounter();this.travel(this.chapter.approach?missionPoint(this.chapter.approach):'crime')}
 }
 night(){return [.46,.72,.79,.86,.93,1,.95,1][this.index]}
 power(){return this.index>5?1:this.index===5&&this.done?clip((4.5-this.next)/1.45,0,1):0}
 storm(){return this.index===6?.85:this.index===7?1:0}
 beacon(){
  this.objective=true;this.site=missionPoint(this.chapter.route[this.checkpoint]);this.roof=this.site.y>0;
  this.title=this.chapter.target+' '+(this.checkpoint+1)+' / '+this.chapter.route.length;
 }
 encounter(){
  const c=this.chapter;this.objective=false;this.title=c.route?c.crew.includes('drone')?'Clear the swarm':'Stop the crew':c.target;
  this.site=missionPoint(c.site);this.roof=this.site.y>0;this.victim=at(this.site,0,3.9);
  this.enemies=c.crew.map((type,i)=>{
   if(type==='drone')return drone(this.site.x+sin(i*2.1)*6,this.site.z+cos(i*2.1)*6,8+i*2.1,i);
   const hp={scout:4,guard:8,shooter:5,Rivet:25,Sideband:27,Crown:48,Echo:58}[type];
   const v=at(this.site,0,[0,1,2][i]),e=fighter(v.x+(c.crew.length===1?0:[-1,1.4,2.7][i]),v.y,v.z,PI,hp);
   e.id=i;e.hand=i%2?1:-1;e.delay=.8+i*.36;e.gunner=type==='shooter'||type==='Sideband';
   e.heavy=hp>=8;
   if(hp>8){e.boss=type;this.boss=e}
   if(type==='Echo'){e.mimic=true;e.kit=suits[4];e.hop=1.6;e.read=0}
   return e;
  });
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
 enemy(e,dt){
  if(e.leap)return this.leap(e,dt);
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
  if(this.dead||this.finished)return;
  super.step(dt);
  if(this.objective&&dist(this.p,this.site)<4.5&&abs(this.p.y-this.site.y)<(this.roof?7:24)){
   this.spark(this.p,20,0x17ffe9);this.checkpoint++;
   if(this.checkpoint<this.chapter.route.length)this.beacon();
   else if(this.chapter.crew)this.encounter();
   else{this.objective=false;this.done=true;this.next=4.5;this.emit('safe');return}
   this.emit('relay');
  }
  if(this.done&&this.next<(this.index===5?2.05:3.6)){this.finished=true;this.emit('debrief')}
 }
}
