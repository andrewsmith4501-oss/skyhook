'use strict';
const episodes=[
 {title:'Last light',district:'West Harbor',target:'Save the engineer',brief:'The harbor goes dark. Two of Rivet’s crew have cornered Inez, the engineer who holds the grid keys.',hint:'Move in and hold Fight to chain punches and kicks.',end:'Inez is safe, but Rivet has the keys. She points to a flash of orange across the docks.',site:[-60,0],waves:[['scout','scout'],['scout','shooter','scout']],crew:['scout']},
 {title:'Iron tide',district:'West Harbor',target:'Beat Rivet',brief:'Rivet is loading the grid keys onto a barge. His welded armor can take a punch. His knees are another story.',hint:'Dodge when the warning turns gold. Hit Fight to counter.',end:'Rivet drops a transmitter. A voice cuts through the static. “Keys copied. Cut the relays.”',approach:[-90,-45],site:[-90,60],crew:['Rivet']},
 {title:'Ghost signal',district:'Midtown',target:'Relay',brief:'Sideband is jamming the emergency channel. Bring three rooftop relays back online so Inez can trace her.',hint:'Follow the blue rings. Swing or push into walls to climb. Tap the alert to aim.',start:[15,-60],route:[[15,-45],[15,-15],[15,15]],end:'Three green lights. Inez traces the broadcast to a nearby rooftop. Sideband is still on the air.'},
 {title:'Dead air',district:'Midtown',target:'Beat Sideband',brief:'Sideband has locked the city out of its own power grid. Take down her guard and break the jammer.',hint:'Dodge her three-shot volleys. Hold Fight to close the gap.',end:'The radio crackles back to life. “It’s Crown. He’s draining the whole grid into his tower.”',approach:[-15,-15],site:[-15,45],crew:['Sideband','scout']},
 {title:'Hot pursuit',district:'East Heights',target:'Trace',brief:'Crown’s couriers are carrying a backup battery through East Heights. Track their signal and intercept the handoff.',hint:'Cross both rings, then clear the intersection. Tap Fight in the air to dive.',start:[60,-84],route:[[60,-60],[60,0]],site:[60,30],fight:'Stop the crew',waves:[['guard','scout','shooter'],['bomber','scout','guard']],crew:['guard'],end:'You plug the battery into a service lift. One ride left. Inez takes the controls and sends you up.'},
 {title:'Power trip',district:'East Heights',target:'Beat Crown',brief:'One tower is still lit. Crown stands between you and the master switch. Get past him and give the city back its lights.',hint:'Dodge his swings and counter. At half health, watch for a five-shot volley.',approach:[45,15],site:[45,75],crew:['Crown'],end:'Inez flips the switch. Lights sweep from the harbor to the hills. Over the radio, a thousand voices cheer. Then she goes quiet. “If you’re up here… who is that on the bridge?”'},
 {title:'Copycat',district:'Midtown',target:'Trail',brief:'A storm rolls in, and someone in your silhouette is swinging between substations. Every roof she touches goes dark. Inez calls her Echo.',hint:'Follow her trail across the roofs. Tap Fight near a drone to zip straight to it.',start:[0,-66],route:[[15,-45],[15,-15],[45,15],[15,45]],site:[30,60],crew:['drone','drone','drone','drone'],end:'The drones were a distraction. A line snaps tight overhead, and a violet scarf vanishes toward the tallest roof on the west side.'},
 {title:'Last line',district:'West Harbor',target:'Beat Echo',brief:'She trained on your footage. Every swing, every dive, every dodge. But she has only ever watched you win. She has never seen you get back up.',hint:'She slips out of long combos. Dodge on gold, then counter: that is when she can’t get away.',approach:[-15,-15],site:[-45,-45],crew:['Echo'],end:'Echo sits on the ledge, visor cracked, rain running off her hood. You hold out a hand. She looks at the city for a while before she takes it.',finale:'Two lines'}
,
 {title:'Common ground',district:'West Harbor',target:'Hold the pier',brief:'Echo talks. The man who trained her calls himself the Conductor, and Rivet, Sideband and Crown were only ever his rehearsal. His people have come to the harbor to make sure she never says his name again.',hint:'Shields stop everything from the front. Dodge and counter, or dive on them, to break through.',approach:[-45,-15],site:[-60,-30],waves:[['scout','bulwark','scout'],['bomber','shooter','bulwark'],['guard','bomber','bulwark','scout']],crew:['scout'],ally:true,end:'The last one runs. Echo picks up a dropped earpiece and goes still. A calm voice is counting backward, in time.'},
 {title:'Countdown',district:'Midtown',target:'Charge',brief:'Five charges sit on the main lines, set to fire together. If they do, every hospital in the city loses power in the same second. Echo knows where he put them. She helped him choose.',hint:'Beat the clock. Let go on gold to keep your speed between rings.',start:[-60,-84],route:[[-60,-30],[-30,30],[0,-30],[30,60],[90,30]],timer:52,ally:true,end:'Five green lights, four seconds to spare. Inez has gone very quiet. “I know this wiring,” she says. “It’s mine.”'},
 {title:'Runaway',district:'East Heights',target:'Stop the truck',brief:'Tomás Vale built the city’s grid beside Inez for eleven years. Everyone thought he died in the substation fire. Now he is driving its beating heart across East Heights in the back of a truck.',hint:'Swing in close and tap Grab. Then finish off his escort. A full Focus meter pays for a finishing move.',chase:[60,-30],approach:[45,-45],crew:['bulwark','bomber','guard'],ally:true,end:'The truck is empty. There is a music stand in the back, and a note in Vale’s handwriting. “Tallest roof. Bring the girl. Bring Inez, if she still has the nerve.”'},
 {title:'Final movement',district:'East Heights',target:'Beat the Conductor',brief:'Crown’s old tower hums like a struck string. Vale has wired himself into the grid, and he means to play the whole city as one instrument. When the piece ends, so does the power. For good.',hint:'Dodge through his rings as they turn gold. That is the opening he never rehearsed for.',approach:[45,15],site:[45,75],crew:['Conductor'],ally:true,finale:'Encore',end:'The lights hold. Inez climbs the last stairs herself and sits down beside her old friend until the ambulance comes. Down in the street, someone starts to clap. Echo looks at you. “Do they always do that?” You tell her to wait until they learn her name.'}
];
// Voices over the radio. start: as a mission opens, mid: at the first ring or wave, phase: when a boss turns, clear: at the end.
const radio=[
 {start:[['Inez','Whoever you are in the yellow coat, I could use a hand down here.'],['Inez','They want the grid keys. Do not let them near my bag!']],clear:[['Inez','You hit like a freight train. I’m Inez. I fix things.']]},
 {start:[['Rivet','You’re the one bouncing off my rooftops? Come here. I’ll keep you still.']],phase:[['Inez','He’s overheating! Watch that second swing.']],clear:[['Rivet','Heh. You think I’m the one giving orders?']]},
 {start:[['Inez','Three relays, three rooftops. I’ll walk you through it.']],mid:[['Inez','That’s one. The signal is clearing up.'],['Sideband','Cute. I can hear you both, you know.']],clear:[['Inez','Got her! She’s two blocks away and she’s laughing.']]},
 {start:[['Sideband','Welcome to my show. You’re tonight’s special guest.']],phase:[['Sideband','Okay. Okay! Turning up the volume.']],clear:[['Sideband','I just play what I’m sent. Ask Crown who writes it.']]},
 {start:[['Inez','That battery could run a hospital for a week. Get it back.']],mid:[['Inez','They split up. Stay on the next ring.']],clear:[['Inez','I can work with this. Get in the lift.']]},
 {start:[['Crown','A city is a kingdom that forgot it had a king.'],['Inez','Do not let him monologue. Hit him.']],phase:[['Crown','Enough! Every light in this city is mine!']],clear:[['Inez','Throwing the switch. Look up.']]},
 {start:[['Inez','I have you on two cameras. In two different places.'],['Inez','So who is that?']],mid:[['Echo','You drop your left shoulder before you let go.'],['Inez','She’s on our channel!']],clear:[['Inez','She wasn’t running from you. She was measuring you.']]},
 {start:[['Echo','Four hundred hours of footage. I know what you do next.'],['Inez','Then do something new.']],phase:[['Echo','You were supposed to stay down. Why don’t you stay down?']],clear:[['Echo','...He never told me what to do if I lost.']]},
 {start:[['Echo','I count three by the crane. Shields up front. He drills them that way.'],['Inez','Go around, go over, or make them miss.']],mid:[['Echo','More coming. Left side. I’ve got your back.'],['Echo','That is what people say, right?']],clear:[['Inez','That is exactly what people say.']]},
 {start:[['Conductor','Ladies and gentlemen. Please hold your applause until the end.'],['Echo','Harbor first. Move!']],mid:[['Inez','One down. These splices are beautiful work. That worries me.']],clear:[['Inez','All five. I need a minute. I need to look something up.']]},
 {start:[['Inez','Tomás taught me how to solder. I spoke at his funeral.'],['Echo','He talks about you. Every day.']],mid:[['Echo','Escort’s here. Together this time.']],clear:[['Conductor','Splendid tempo, all of you. Do come up.']]},
 {start:[['Conductor','You swing, she follows, Inez worries. Rhythm. It was always rhythm.'],['Inez','Tomás. Please. Come down.']],phase:[['Conductor','Faster now! From the top!'],['Echo','He pauses after every ring. Hit him there!']],clear:[['Inez','It’s over. Every light is still on. Every single one.']]}
];
// Comic pages hidden around the city, in reading order.
const pages=[
 [[-75,-45],'Inez, first week','My new boss solders with his eyes closed. Says you can hear a bad joint. I laughed. Then he found one from across the room.'],
 [[-15,-45],'Rooftop note','If you can read this, you climbed up here for no reason. Me too. Nice view. The one in yellow'],
 [[45,45],'Vale, notebook','People move like current. Push here, they pour out there. Nobody notices they are being conducted.'],
 [[-45,75],'Rivet, harbor log','New client pays in advance and never gives a name. He tapped the table the whole time. One two three. One two three.'],
 [[75,45],'Inez, year eleven','Tomás wants to test the grid by turning it all off at once. He was joking. I am almost sure he was joking.'],
 [[-75,75],'Fire report','Substation 9. One engineer unaccounted for. Coat found on the rail, folded.'],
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
const finalMission=episodes.length-1;
const suits=[
 {name:'Daybreak',coat:0xffc523,scarf:0xff3537,trim:0x30ffe5},
 {name:'Foundry',coat:0xff5520,scarf:0xffd13c,trim:0xfff2bc},
 {name:'Ghostwave',coat:0x99f6ff,scarf:0x663aff,trim:0x19fff1},
 {name:'Night reign',coat:0x8344df,scarf:0x13f9df,trim:0xffcb36},
 {name:'Echo',coat:0x5a25d6,scarf:0x2456ff,trim:0xffb21f},
 {name:'Live wire',coat:0x2b3040,scarf:0xb8ff2e,trim:0xd8ff6a},
 {name:'Encore',coat:0xfff0d8,scarf:0xff2f74,trim:0xffc523}
];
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
  this.solo=data?.solo===true;this.jobsDone=Number.isInteger(data?.jobsDone)?max(0,data.jobsDone):0;
  this.jobs=Array.isArray(data?.jobs)?data.jobs.filter(j=>contracts[j?.id]&&Number.isFinite(j.n)).slice(0,3).map(({id,n})=>({id,n})):[];this.fill();
  if(Number.isInteger(data?.suit)&&data.suit>=0&&data.suit<suits.length&&data.suit*2<=this.cleared)this.suit=data.suit;
  if(Array.isArray(data?.skills))talents.forEach((_,i)=>{if(data.skills.includes(i))this.buy(i)});
 }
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
 finish(i){if(i!==this.cleared||!episodes[i])return false;this.cleared++;return true}
 apply(g){g.kit=suits[this.suit];g.p.kit=g.kit;g.skills=new Set(this.skills)}
}
function missionPoint([x,z]){return point(x,level({x,z}),z)}
class Blackout extends Metro{
 constructor(index,emit=()=>{}){
  super();this.emit=emit;this.index=index;this.chapter=episodes[index];this.hideVictim=index!==0;this.wave=0;this.spoke={};
  this.enemies=[];this.checkpoint=0;this.isStory=true;
  if(this.chapter.chase){this.getaway([point(this.chapter.chase[0],0,this.chapter.chase[1])]);this.kind='getaway';this.clock=0;this.title=this.chapter.target;
   this.site.stages=[['dodge','Hang on!'],['fight','Smash the roof!'],['dodge','Shots! Duck!'],['swing','Swing around!'],['fight','Kick the driver!'],['swing','Rope the wheels!']];this.travel(missionPoint(this.chapter.approach))}
  else if(this.chapter.route){this.beacon();this.clock=this.chapter.timer||0;this.travel(missionPoint(this.chapter.start))}
  else{this.encounter();this.travel(this.chapter.approach?missionPoint(this.chapter.approach):'crime')}
  if(this.chapter.timer)this.clock=this.chapter.timer;
  if(this.chapter.ally)this.join(suits[4]);
 }
 timeout(){this.dead=true;this.late=true;this.emit('down')}
 // Another wave, or the escort after a chase.
 more(){
  const c=this.chapter;
  if(c.waves&&this.wave<c.waves.length-1){this.wave++;this.encounter();this.emit('wave');return true}
  if(c.chase&&!this.wave){
   const w=this.wreck||this.p;this.wave=1;this.kind='crew';
   this.escort=[...roads].sort((a,b)=>dist(a,w)-dist(b,w))[0];this.encounter();this.emit('wave');return true;
  }
  return false;
 }
 night(){return [.46,.72,.79,.86,.93,1,.95,1,.34,.08,.62,1][this.index]}
 power(){return this.index>5?1:this.index===5&&this.done?clip((4.5-this.next)/1.45,0,1):0}
 storm(){return [0,0,0,0,0,0,.85,1,0,0,0,1][this.index]}
 beacon(){
  this.objective=true;this.site=missionPoint(this.chapter.route[this.checkpoint]);this.roof=this.site.y>0;
  this.title=this.chapter.target+' '+(this.checkpoint+1)+' / '+this.chapter.route.length;
 }
 encounter(){
  const c=this.chapter;this.objective=false;this.title=c.waves?(c.fight||c.target)+' '+(this.wave+1)+' / '+c.waves.length:c.chase?'Clear the escort':c.route?c.crew.includes('drone')?'Clear the swarm':'Stop the crew':c.target;
  this.site=this.escort?point(this.escort.x,0,this.escort.z):missionPoint(c.site);this.roof=this.site.y>0;this.victim=at(this.site,0,3.9);
  const crew=c.waves?c.waves[this.wave]:c.crew;
  this.enemies=crew.map((type,i)=>{
   if(type==='drone')return drone(this.site.x+sin(i*2.1)*6,this.site.z+cos(i*2.1)*6,8+i*2.1,i);
   const v=at(this.site,0,[0,1,2,3.2][i]),e=makeFoe(type,v.x+(crew.length===1?0:[-1,1.4,2.7,-2.6][i]),v.y,v.z,i);
   if(e.boss)this.boss=e;
   if(type==='Conductor')Object.assign(e,{beat:2.2,bar:0,cast:0,phase:0});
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
   if(bar===0)for(let i=0;i<=phase;i++)this.hazards.push({kind:'ring',owner:e,x:e.x,y:s.y,z:e.z,r:-3-i*8.5,speed:12+phase,max:17,power:1});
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
