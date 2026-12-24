'use strict';
const el=id=>document.getElementById(id),world=el('world');
let game,render,mode='roam',modal='home',last=0,lookId,stickId,px,pz,endMessage=0,keyboard={},tipTime=0,looping=false;
try{muted=localStorage.skyhookMuted==='1'}catch{}
// Prompts name the key you are using: touch, keyboard or controller.
let device='touch';
// Radio: short lines in the voice of whoever is on the channel. One at a time, in order.
const voices={Inez:['#17cfb9','I'],Echo:['#7a5cff','E'],Conductor:['#b8ff2e','C'],Rivet:['#f35616','R'],Sideband:['#24c4c0','S'],Crown:['#8b45e0','K'],Sam:['#ff8a4a','S'],'Mrs. Okafor':['#f2b632','O'],Dario:['#6fb0ff','D'],Skyhook:['#ffc523','★'],'Nana Jo':['#ff8f9c','J'],'Mr. Bell':['#ff9a4a','B'],'Vera Pike':['#d9d2c0','V']};
let lines=[],lineEnd=0;
function speak(list){
 if(!list)return;
 // A line can depend on an earlier choice. Old chatter is dropped if a new step starts talking.
 lines=[...lines.slice(0,1),...list.filter(l=>l.length<4||flag(l[2])===l[3])];
}
function radioTick(dt){
 const box=el('radio');
 if(lineEnd>0&&(lineEnd-=dt)>0)return;
 const next=lines.shift();box.hidden=!next;if(!next)return;
 const [who,what]=next,[color,mark]=voices[who];box.style.setProperty('--v',color);text('radioMark',mark);text('radioWho',who);text('radioText',what);
 lineEnd=clip(1.5+what.length*.052,2.4,5.6);note(who==='Conductor'?300:900,who==='Conductor'?300:1300,.07,.05,'square');
}
function call(moment){
 if(!game.isStory||game.spoke[moment])return;game.spoke[moment]=true;speak(radio[game.index]?.[moment]);
}
// Contracts tick up from the same events that make the sounds.
function job(key,n=1){
 if(mode!=='roam')return;
 const c=profile.progress(key,n);if(!c)return;
 const up=profile.earn(c[4]);saveStory();
 setTimeout(()=>{if(game){tell('Contract done: '+c[1]+' • +'+c[4]+' rep'+(up?' • Rank up!':''),2.8);note(660,1320,.3);note(880,1760,.4)}},1500);
}
const jobKeys={perfect:'perfect',counter:'counter',ko:'ko',flow:'flow',trick:'trick',finisher:'finisher',crack:'crack'};
const keyNames={keyboard:{fight:'J',dodge:'K',swing:'Space'},pad:{fight:'X',dodge:'B',swing:'A'}};
function showPrompt(q){
 const box=el('qte');box.className=q.key;
 el('qteIcon').innerHTML=el(q.key).querySelector('svg').outerHTML;
 text('qteKey',keyNames[device]?.[q.key]||{fight:'Fight',dodge:'Dodge',swing:'Swing'}[q.key]);text('qteSay',q.say);
}
const buzz=n=>{try{navigator.vibrate?.(n)}catch{}};
const clockText=s=>floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0');
function tell(msg,duration=1.65){
 endMessage=game.time+duration;el('message').textContent=msg;
}
function earn(n,label){
 if(mode!=='roam')return;
 if(profile.helped('pike'))n*=1.25;
 const up=profile.earn(n);saveStory();
 tell(up?'Rank up! '+ranks[profile.rank][0]+' • +1 skill point':label+' • +'+Math.round(n)+' rep',up?3:2.1);
 if(up){note(440,880,.2);setTimeout(()=>note(660,1320,.35),130)}
}
// Sound effects you can read. Words burst out where the blow landed.
let camera=null,wordTime=0,wordTurn=0;
const bursts=Array.from({length:7},()=>{const b=document.createElement('b');b.className='burst';b.innerHTML='<i></i><span></span>';b.hidden=true;el('signals').after(b);return b});
const sounds={hit:['WHAP!','THOK!','BIFF!','SMEK!','WHUD!'],ko:['KRAKK!','KRUNCH!','BLAMM!','WHAMM!'],crack:['KRANNG!'],counter:['KA-THOK!'],boom:['BWOOM!'],finisher:['KRAKA-DOOM!'],burst:['FWOOM!'],board:['WHUMP!'],blast:['BOOMF!'],zap:['BZZAKT!'],thrown:['WHOAH!'],nice:['KLANG!','KRUNK!','SNAP!']};
function burst(name,q,big=0){
 const set=sounds[name];if(!set||!camera||!comicLook)return;
 const now=performance.now();if(name==='hit'&&now-wordTime<230)return;
 const at=camera(q||game.p,name==='nice'?2.6:1.9);if(!(at.depth>1)||at.x<0||at.x>1||at.y<0||at.y>1)return;
 wordTime=now;const b=bursts[wordTurn++%bursts.length],k=wordTurn%2?1:-1;
 b.className='burst '+(big?'big':'');b.lastChild.textContent=set[floor(Math.random()*set.length)];b.hidden=false;
 b.style.left=100*clip(at.x+k*(.09+Math.random()*.07),big?.31:.2,big?.69:.8)+'%';b.style.top=100*clip(at.y-.03-Math.random()*.06,.2,.66)+'%';
 b.style.setProperty('--turn',(k*(5+Math.random()*9)).toFixed(1)+'deg');void b.offsetWidth;b.classList.add('in');
}
// Free roam has company too: a quip going in, and a word from Sam's other life on the way out.
let chatter=0;
function banter(done){
 if(mode!=='roam'||lines.length||lineEnd>0||(chatter++%3===2))return;
 speak([done?aftermath[floor(chatter/3)%aftermath.length]:['Skyhook',quips[floor(chatter/3)%quips.length]]]);
}
const loud={ko:1,crack:1,counter:1,boom:1,finisher:1,burst:1,board:1,blast:1};
function fx(name,data){
 if(!game)return;
 if(sounds[name]&&(name!=='nice'||data?.key!=='dodge'))burst(name,Number.isFinite(data?.x)&&name!=='nice'?data:null,loud[name]);
 if(jobKeys[name])job(jobKeys[name]);
 switch(name){
  case 'shot':note(870,116,.23);break;
  case 'perfect':tell('Perfect dodge',.65);note(335,1120,.31);buzz(20);break;
  case 'counter':tell('Counter!',.62);note(730,85,.24);break;
  case 'burst':tell('Shockwave!',.72);note(215,37,.4,.3);hiss(.4,900,120,.4);buzz(40);break;
  case 'cache':gems=[...game.found];saveStory();tell('Roof gem • +1 max health');note(560,1300,.34);break;
  case 'spawn':tell({getaway:'Getaway car on the move',drones:'Drone swarm overhead',bombs:'Three charges, one clock'}[game.kind]||'New crime reported',2.2);banter();note(720,455);break;
  case 'meet':meet(data);break;
  case 'noreel':tell('No reel, no swinging. Just walk',1.5);break;
  case 'escaped':tell(game.kind==='bombs'?'Too late. No one was hurt':'They got away',2);note(300,90,.5);break;
  case 'relay':note(450,1190,.3);tell(!game.isStory?'Charge cut':data.people?'Safe!':'Keep going',.9);break;
  case 'part':
   // A new step: name it, let people talk, and remember it as a checkpoint.
   goal(data);speak(data.say);
   if(!data.keep){profile.mark=game.part?{m:game.index,s:game.part}:null;saveStory()}break;
  case 'partdone':note(520,1040,.16,.14);setTimeout(()=>note(780,1560,.3,.14),110);buzz(25);break;
  case 'clue':note(700,1400,.3);tell('Found something',1);speak([[data.who,data.line]]);break;
  case 'spotted':note(300,80,.5,.25);tell('Spotted! Drop back',1.6);buzz(50);break;
  case 'slip':tell('Slipped! Step back in',1.4);note(300,70,.4,.25);break;
  case 'choice':choose(data);break;
  case 'scene':{const g=game;play(data.name,()=>{if(game!==g)return;el('display').hidden=false;resume();g.go()});break}
  case 'focus':note(520,1560,.35,.16);tell('Focus full • Finisher ready',1.3);buzz(25);break;
  case 'special':note(180,1400,.4,.2);hiss(.5,300,3200,.4);tell(game.finale.team?'Team finisher!':'Finisher!',1);buzz(40);break;
  case 'finisher':note(140,28,.6,.45,'sine');hiss(.6,1800,90,.8);buzz(90);break;
  case 'heal':note(440,1320,.5,.16);tell('Caught your breath • +4 health',1.2);break;
  case 'block':note(1500,700,.09,.12,'square');hiss(.08,4200,2600,.35);if(!game.told){game.told=true;tell('Shields block the front • Dive or counter',2.4)}break;
  case 'crack':note(900,120,.3,.25);hiss(.3,3800,500,.6);tell('Shield broken!',.8);buzz(30);break;
  case 'assist':note(210,70,.12,.12);hiss(.07,1500,600,.2);break;
  case 'lob':note(300,620,.3,.08);break;
  case 'blast':note(110,30,.4,.35,'sine');hiss(.45,1200,80,.6);break;
  case 'baton':note(392,392,.1,.12,'square');setTimeout(()=>note(587,587,.16,.12,'square'),130);break;
  case 'zap':note(1800,90,.22,.2,'sawtooth');hiss(.25,5200,600,.5);break;
  case 'phase':note(97,270,.4,.3);hiss(.5,300,1800,.25);tell({Echo:'Echo • Now there are three',Conductor:game.boss.phase===2?'Last movement!':'Second movement'}[game.boss.boss]||game.boss.boss+' • Shield up',1.2);call('phase');break;
  case 'board':note(150,60,.25,.35);hiss(.3,2200,300,.3);buzz(40);break;
  case 'ask':note(data.key==='dodge'?660:data.key==='fight'?520:780,data.key==='dodge'?660:data.key==='fight'?520:780,.12,.16,'square');showPrompt(data);break;
  case 'nice':el('qte').className='good';text('qteSay',data.perfect?'Perfect!':'Nice!');note(560,1500,.24,.18);buzz(data.perfect?30:15);
   if(data.key==='fight'){note(150,36,.2,.35);hiss(.16,1300,240,.6)}else if(data.key==='dodge')hiss(.2,2400,700,.35);else{note(233,690,.16,.12);hiss(.3,900,2600,.2)}break;
  case 'thrown':tell('Shaken off! Grab on again',1.8);note(300,70,.4,.25);break;
  case 'read':tell(data.told?'Too slow!':'Echo knows that combo',data.told?.6:1.5);data.told=true;note(760,300,.2,.12);hiss(.18,700,2400,.14);break;
  case 'debrief':if(game.index===finalMission&&!profile.seen.includes('ending')){play('ending',()=>hub('Result'));break}hub('Result');break;
  case 'safe':
   note(330,1080,.55);
   call('clear');if(game.isStory){award=profile.finish(game.index);profile.mark=null;if(game.isTale&&award)profile.earn(150);saveStory();tell(game.index===5?'Power restored':game.index===finalMission?'The city holds':'Mission clear',1);break}
   if(game.kind==='getaway')job('getaway');if(game.kind==='bombs')job('bombs');
   wins=game.wins;saveStory();
   {const t=waiting()[0];if(t&&game.wins%3===0)speak([[people[t.who].name,'Could you stop by? “'+t.title+'” is waiting for you under People.']]);else banter(true)}
   earn(game.reward,{getaway:game.perfects>=(game.site.stages?.length||9)?'Flawless getaway':'Getaway stopped',drones:'Skies clear',bombs:'All charges cut'}[game.kind]||'Civilian safe');break;
  case 'hit':note(179,41,.16,.2);hiss(.09,1500,500,.35);buzz(8);break;
  case 'ko':note(179,41,.2,.25);hiss(.16,1200,240,.5);buzz(18);break;
  case 'boom':if(data.drone)job('drones');note(120,26,.6,.4,'sine');hiss(.7,1100,70,.8);buzz(70);break;
  case 'hurt':note(123,28,.28,.3);buzz(50);break;
  case 'attack':hiss(.1,700,1900,.13);break;
  case 'hook':note(233,690,.14,.1);hiss(.2,900,2600,.1);break;
  case 'flow':note(520+game.flow*40,1040+game.flow*80,.2,.13);buzz(12);break;
  case 'trick':note(400,900,.26,.09);hiss(.3,500,2200,.14);break;
  case 'bank':if(data>=8)job('chain');if(data>2)earn(data*data*2,'Chain ×'+data);break;
  case 'dodge':hiss(.16,1800,500,.13);break;
  case 'dive':note(620,122,.29);break;
  case 'slam':note(120,36,.31,.35);hiss(.25,800,90,.5);if(data===game.p&&game.kind!=='drones')tell('Dive strike!',.75);break;
  case 'thunder':setTimeout(()=>{note(70,24,1.6,.3,'sine');hiss(1.9,340,45,.55)},300+Math.random()*900);break;
  case 'gate':note(620,1240,.18);buzz(12);break;
  case 'leg':{
   const t=game.splits[data],was=profile.tour?.[data],gap=was?t-was:0;
   tell(legs[data][0]+' done • '+clockText(t)+(was?' • '+(gap>0?'+':'−')+Math.abs(gap).toFixed(1):''),2.6);
   note(520,1040,.2);setTimeout(()=>note(780,1560,.3),120);buzz(30);break;
  }
  case 'finish':finishRace();break;
  case 'down':panel('down');break;
 }
}
// Shown on the main menu. Matches the number in sw.js.
const version=12;let updated=false;
let quality=1,late=0,pace=.016;
// Rich light means traced shadows, street reflections and sun rays. Phones that struggle lose these before they lose sharpness.
let rich=true;try{rich=localStorage.skyhookLight!=='fast'}catch{}
function ease(dt){
 pace=lerp(pace,dt,.012);if(late<=14&&pace<=.036)return;
 if(rich)rich=false;else if(quality>.61){quality*=.77;size()}
 late=0;pace=.016;
}
function size(){
 const w=world.clientWidth||innerWidth,h=world.clientHeight||innerHeight,dpr=min(devicePixelRatio,1.65,1370/max(w,h))*quality;
 world.width=Math.round(w*dpr);world.height=Math.round(h*dpr);
}
function map(canvas,full){
 const c=canvas.getContext('2d'),w=canvas.width,p=game.p,t=game.site;
 const z=full?w/258:w/101;
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#292443';c.fillRect(0,0,w,w);
 c.translate(w/2,w/2);c.scale(z,-z);
 if(!full){c.rotate(game.yaw);c.translate(-p.x,-p.z)}
 c.fillStyle='#524867';c.fillRect(-122,-122,244,244);
 for(const b of blocks){
  c.fillStyle=b.park?'#329e8f':'#221f38';c.fillRect(b.x-b.w,b.z-b.d,2*b.w,2*b.d);
 }
 if(full){
  c.save();c.scale(1,-1);c.textAlign='center';c.font='bold 7px sans-serif';c.fillStyle='#ffeac8';
  ['WEST HARBOR','MIDTOWN','EAST HEIGHTS'].forEach((s,i)=>c.fillText(s,i*81-81,-109));c.restore();
 }
 if(!game.isRush)for(const q of caches)if(!game.found.has(q.id)){
  c.fillStyle='#ffdb1d';c.save();c.translate(q.x,q.z);c.rotate(PI/4);c.fillRect(-3,-3,6,6);c.restore();
 }
 if(game.pages)for(const q of game.pages)if(dist(q,p)<48||full&&profile.pages.length>7){c.fillStyle='#fff6dc';c.fillRect(q.x-2,q.z-2.7,4,5.4);c.fillStyle='#ff5a4a';c.fillRect(q.x-1.4,q.z,2.8,2)}
 if(game.ally){c.fillStyle='#8f7bff';c.beginPath();c.arc(game.ally.x,game.ally.z,2.6,0,TAU);c.fill()}
 if(game.isRush){
  c.strokeStyle='#8a7bd8';c.lineWidth=1.6;c.beginPath();
  for(let i=game.gate;i<min(gates.length,game.gate+(full?99:4));i++)c.lineTo(gates[i].x,gates[i].z);c.stroke();
 }
 if(!game.done){
  const k=full?1:min(1,41/(dist(t,p)||1)),x=lerp(p.x,t.x,k),y=lerp(p.z,t.z,k);
  c.beginPath();c.moveTo(p.x,p.z);c.lineTo(x,y);c.strokeStyle='#fff6ce';c.lineWidth=1;c.setLineDash([2,2]);c.stroke();c.setLineDash([]);
  c.beginPath();c.arc(x,y,full?5:4,0,TAU);c.fillStyle=game.isRush?'#ffcb25':'#ff3442';c.fill();c.strokeStyle='#fff7be';c.stroke();
 }
 c.translate(p.x,p.z);c.rotate(-game.yaw);
 c.beginPath();c.moveTo(0,7);c.lineTo(-4.6,-4.5);c.lineTo(0,-2.5);c.lineTo(4.6,-4.5);c.closePath();
 c.lineWidth=1.1;c.strokeStyle='#0b1526';c.stroke();c.fillStyle='#3affdc';c.fill();
}
function text(id,txt){const item=el(id);if(item.textContent!==String(txt))item.textContent=txt}
const signals=Array.from({length:5},(_,i)=>{
 const m=document.createElement('div');m.className=i?'enemy':'pin';m.innerHTML=i?'<i></i>':'!';el('signals').append(m);return m;
});
let hp=-1;
function hud(project){
 const p=game.p,q=game.qte,foe=game.nearest(),target=game.holding&&!game.holding.in||game.tail?game.site:foe||game.site,d=dist(target,p);
 if(hp!==p.hp){
  hp=p.hp;el('hp').innerHTML='<i></i>'.repeat(hp)+'<i class="lost"></i>'.repeat(max(0,p.maxHP-hp));
  el('hp').setAttribute('aria-label',hp+' health');
 }
 text('area',zones[zone(p)]);const boss=game.boss;
 el('bossHP').hidden=!boss||boss.hp<=0;
 if(boss)el('bossHP').firstChild.style.width=max(0,boss.hp/boss.maxHP*100)+'%';
 text('totalSaved',game.isTale?people[game.chapter.who].name:game.isStory?'Mission '+(game.index+1)+' / '+episodes.length:game.isRush?'Best '+(profile.race?clockText(profile.race):'not set'):ranks[profile.rank][0]+' • '+profile.rep);
 text('report',game.done?'Area clear':game.isRush?'Ring '+(game.gate+1)+' / '+gates.length:game.title);
 const sp=el('special');sp.style.setProperty('--fill',game.focus+'%');sp.classList.toggle('ready',game.focus>=100);sp.hidden=game.isRush||!!q;
 el('display').classList.toggle('finale',!!game.finale);
 text('meters',q?(q.car.stage+(q.phase==='ask'?1:0))+' / '+q.car.stages.length:game.done?(game.isStory?'✓':'Patrolling'):game.holding?floor(game.holding.t/game.holding.need*100)+'%':game.tail?floor(game.tail.t/game.tail.need*100)+'%':Math.round(hypot(d,target.y-p.y))+' m');
 const bar=game.holding||game.tail;el('meter').hidden=!bar;
 if(bar){el('meter').firstChild.style.width=bar.t/bar.need*100+'%';el('meter').classList.toggle('warn',game.tail?game.tail.heat>.25:!bar.in)}
 el('message').hidden=!!q||game.time>endMessage;radioTick(0);
 const timer=game.isRush?clockText(game.split):game.clock>0&&!game.done?floor(Math.ceil(game.clock)/60)+':'+String(Math.ceil(game.clock)%60).padStart(2,'0'):'';
 el('timer').hidden=!timer||(!game.isRush&&game.kind!=='bombs'&&!game.timed&&game.clock>30);if(timer)text('timer',timer);
 const dive=game.canDive(foe);
 const label=el('fight').querySelector('span');const charged=p.counter>0&&p.rival?.hp>0&&dist(p,p.rival)<16;
 const prime=game.enemies.some(e=>game.danger(e))||game.shots.some(s=>game.incoming(s))||game.hazards.some(h=>game.imminent(h));
 const chain=game.streak>1?game.streak+' HITS':game.flow>1?'CHAIN ×'+game.flow:'',count=el('chain');count.hidden=!chain;
 if(chain){text('chain',chain);count.classList.toggle('air',game.streak<2)}
 el('fight').classList.toggle('counter',!!charged);
 el('dodge').classList.toggle('prime',prime&&p.cooldown<=0);
 el('swing').classList.toggle('prime',sweet(p.rope)||game.qte?.phase==='ask'&&game.qte.key==='swing');
 let v=q?'Fight':charged?'Counter':dive?(foe.vehicle?'Grab':foe.drone?'Zip':'Dive'):'Fight';if(label.textContent!==v)label.textContent=v;
 const trick=!q&&!prime&&!p.ground&&!p.wall&&!p.tricked,word=trick?'Trick':'Dodge',dl=el('dodge').querySelector('span');if(dl.textContent!==word)dl.textContent=word;
 el('dodge').classList.toggle('spent',p.cooldown>0&&!q);
 if(q?.phase==='ask'){el('dodge').classList.toggle('prime',q.key==='dodge');el('fight').classList.toggle('prime',q.key==='fight')}else el('fight').classList.remove('prime');
 el('display').classList.toggle('riding',!!q);el('qte').hidden=!q||q.phase==='ready'||q.phase==='end'&&q.t>.5;
 if(q){for(const k of ['fight','dodge','swing'])el(k).classList.toggle('off',q.phase!=='ask'||q.key!==k);if(q.phase==='ask')el('qteRing').style.transform='scale('+(1.75-.75*clip(q.t/(q.limit*.8),0,1)).toFixed(3)+')',el('qte').classList.toggle('gold',q.t>q.limit*.55)}
 else for(const k of ['fight','dodge','swing'])el(k).classList.remove('off');
 el('display').style.boxShadow=p.flash>0?'inset 0 0 90px #ff2328':'none';
 let tip='';
 if(game.isRush)tip=!game.started?'Hold Swing to start the clock':game.gate<3?'Let go when the line turns gold for a boost':game.gate<7&&device==='touch'?'Slide your thumb on Swing to turn the camera':game.p.ground&&game.split>4?'Tap the alert to face the next ring':'';
 else if(game.finale)tip='';
 else if(game.focus>=100&&foe&&d<12&&!prime)tip='Tap Finisher!';
 else if(game.hazards.some(h=>h.kind==='ring'))tip=prime?'Dodge now!':'Dodge through the ring as it turns gold';
 else if(game.hazards.length)tip=prime?'Dodge now!':'Get out of the circles';
 else if(foe?.guard&&d<6&&foe.stun<=.3)tip=prime?'Dodge now!':'Shield up • Counter, dive or finish him';
 else if(game.kind==='bombs'&&game.objective)tip=d>30?'Race to the blue ring • Let go on gold for speed':'Drop into the ring';
 else if(game.plain)tip='Walk to the blue ring';
 else if(game.objective)tip=game.roof&&target.y-p.y>4&&d<14?'Push into the wall to climb':'Reach the blue ring • Tap the alert to aim';
 else if(q)tip='';
 else if(game.clues)tip=d<12&&abs(target.y-p.y)<5?'Walk into the glowing clue':d<14?'The clue is '+(target.y>p.y?'above':'below')+' you':'Clues left: '+game.clues.length+' • Tap the alert to aim';
 else if(game.tail){const t=game.tail;tip=t.heat>.25?'Too close! Drop back':t.gap>=52?'You’re losing them. Get closer':t.gap<20?'Careful, not too close':'Good distance. Stay with them'}
 else if(game.holding&&!game.holding.in)tip=d>30?'Get to the blue circle':'Get back in the circle';
 else if(game.device&&!game.holding)tip=d<9&&p.rope?'Let go and drop in':'Step into the ring to start work';
 else if(foe?.vehicle&&d<60)tip=dive?'Tap Grab to jump on!':'Swing to catch up with the car';
 else if(foe?.drone&&d<40)tip=prime?'Dodge now!':dive?'Tap Zip to strike and bounce':'Get closer to the swarm';
 else if(game.isStory&&!game.started&&d>30)tip='Hold Swing to approach • Tap the alert to aim';
 else if(!game.started)tip='Move with the stick • Drag to look';
 else if(game.boss?.leap)tip=game.boss.leap.retreat?'Dodge on gold, then counter':prime?'Dodge now!':'Watch her landing ring';
 else if(game.boss?.shield&&!prime)tip=game.boss.gunner?'Dodge the volley':'Dodge when the warning turns gold';
 else if(charged)tip='Fight now for a counter';
 else if(prime)tip='Dodge now!';
 else if(p.wall)tip='Keep pushing to climb';
 else if(dive)tip='Tap Dive for an aerial strike';
 else if(game.enemies.some(e=>e.wind>0&&e.gunner))tip='Move out of the line of fire';
 else if(game.enemies.some(e=>e.wind>0))tip='Dodge when the warning turns gold';
 else if(!game.done&&d<9&&abs(target.y-p.y)<3)tip='Hold Fight for a combo';
 else if(game.done&&game.isStory)tip='';
 else if(sweet(p.rope)&&wins<8)tip='Let go now!';
 else if(p.rope&&wins<8)tip='Let go on gold • Trick in the air • Keep the chain';
 else if(game.time<tipTime||game.done)tip='Hold Swing to travel';
 else if(!game.done&&Math.abs(target.y-p.y)>4&&d<12)tip=target.y>p.y?'Push into the wall to climb':'Release Swing to drop';
 else if(caches.some(c=>!game.found.has(c.id)&&dist(c,p)<13))tip='Gold gem on the roof • +1 health';
 else if(!game.done&&d>30)tip='Tap the alert to face the target';
 text('tip',tip);el('tip').hidden=!tip||!el('radio').hidden;
 map(el('scope'),false);
 for(let i=0;i<signals.length;i++){
  const n=signals[i],e=i?game.enemies[i-1]:target;
  if(!e||game.done||(i&&dist(e,p)>(e.drone||e.vehicle?44:26))||q||(!i&&!game.isRush&&d<16&&abs(e.y-p.y)<5)){n.hidden=true;continue}
  const loc=project(e,i?(e.drone?.9:e.vehicle?2.3:e.heavy?3.11:2.64):game.isRush?0:3.55);
  if(!i&&game.isRush&&loc.depth>1&&loc.x>.05&&loc.x<.95&&loc.y>.15&&loc.y<.85&&d<60&&!hidden({x:p.x,y:p.y+1,z:p.z},game.site)){n.hidden=true;continue}
  if(i&&(loc.depth<1||loc.x<0||loc.x>1||loc.y<.06||loc.y>.95)){n.hidden=true;continue}
  n.hidden=false;
  if(i){
   n.style.width=clip(290/loc.depth,21,61)+'px';n.firstChild.style.width=100*e.hp/e.maxHP+'%';n.classList.toggle('danger',e.wind>0||!!e.leap);n.classList.toggle('gold',game.danger(e));
  }else if(loc.depth<1){loc.x=sin(bear(p,e)-game.yaw)>0?1:0;loc.y=.55}
  // The target marker stays out from under the stick, the buttons and the radio.
  n.style.left=100*clip(loc.x,.061,.939)+'%';n.style.top=100*clip(loc.y,i?.11:.27,i?.8:loc.x<.3||loc.x>.7?.5:.66)+'%';
 }
}
function reset(){
 keyboard={};stickId=lookId=null;
 el('thumb').style.transform='';
 if(game){game.input={x:0,z:0};game.p.queued=false;game.release()}
 for(const a of document.querySelectorAll('.ability'))a.classList.remove('held');
}
const modeName=()=>mode==='story'?'Mission':mode==='rush'?'Race':'Patrol';
function panel(which){
 modal=which;reset();blow(0);const isMap=which==='map',pause=which==='pause',down=which==='down',race=which==='race';
 heatGoal=.18;el('dialog3').hidden=false;el('display').inert=true;
 text('exit3',mode==='story'&&which!=='error'?'Mission select':'Main menu');
 text('title3',isMap?'City map':pause?modeName()+' paused':down?'Knocked out':race?'Finish!':'3D unavailable');
 el('map3').hidden=!isMap;el('instructions').hidden=!pause;el('outcome').hidden=pause||isMap;
 el('options').hidden=!pause;text('ink3',comicLook?'Comic ink on':'Comic ink off');text('light3',rich?'Lighting: rich':'Lighting: fast');el('duo').hidden=mode!=='roam'||profile.cleared<8;text('duo','Echo '+(profile.solo?'off':'on'));el('again').hidden=mode==='roam';text('again',mode==='story'?'Start over':'Restart');el('locker').hidden=mode==='story';
 text('continue3',down?(mode==='story'?'Retry from checkpoint':mode==='rush'?'Race again':'Retry crime'):race?'Race again':isMap?'Back to city':'Resume');el('continue3').hidden=which==='error';
 text('volume3',muted?'Sound off':'Sound on');
 if(isMap){text('legend',mode==='rush'?'Teal • You   /   Gold • Next ring':'Teal • You   /   Red • Target   /   Gold • Gems '+game.found.size+'/3');map(el('atlas'),true);el('stations').hidden=mode!=='roam';el('warp').hidden=mode!=='roam'||game.done}
 if(down)text('outcome',game.late?'Out of time. Let go on gold to swing faster. You’ll restart from the last checkpoint.':game.boss?.boss==='Conductor'?'Dodge through his rings, then counter while he is stunned.':'Dodge on gold, then press Fight to counter.');
}
function finishRace(){
 const t=game.split,best=!profile.race||t<profile.race,medal=medals.find(m=>t<=m[1])?.[0];
 if(best){profile.tour=[...game.splits];saveStory()}
 note(440,1320,.6);panel('race');
 const next=[...medals].reverse().find(m=>t>m[1]);
 text('outcome',[clockText(t),medal&&medal+' medal',best?'New best':'Best '+clockText(profile.race),next&&next[0]+' at '+clockText(next[1])].filter(Boolean).join(' • '));
}
function resume(dest){
 if(dest){game.travel(dest);tipTime=game.time+6;endMessage=0}
 el('dialog3').hidden=true;el('display').inert=false;modal='';last=performance.now();
}
function center(){
 const p=game.p;if(game.done)return;
 const e=game.holding&&!game.holding.in?game.site:game.nearest()||game.site;
 game.yaw=bear(p,e);game.pitch=clip(atan2(p.y-e.y,dist(p,e))+.22,-.41,.91);p.yaw=game.yaw;
}
// Open on the mission you left halfway, or else the next one.
const resting=()=>profile.mark&&profile.mark.m<100?profile.mark.m:min(profile.cleared,finalMission);
function goHome(){
 if(updated){location.reload();return}
 modal='home';if(game)reset();blow(0);heatGoal=.3;
 el('hq').hidden=true;el('dialog3').hidden=true;el('display').hidden=true;el('display').inert=false;el('home').hidden=false;
 text('best',ranks[profile.rank][0]+' • '+profile.rep+' rep');text('version','Version '+version);
}
el('dispatch').onclick=center;
el('pause3').onclick=()=>panel('pause');
el('radar').onclick=el('showMap').onclick=()=>panel('map');
el('duo').onclick=()=>{profile.solo=!profile.solo;saveStory();text('duo','Echo '+(profile.solo?'off':'on'));if(profile.solo)game.ally=null;else game.join(suits[4])};
el('again').onclick=()=>{if(mode==='story'){profile.mark=null;saveStory()}start3D()};
el('locker').onclick=()=>{el('display').inert=false;hub('Suits')};
el('exit3').onclick=()=>{if(mode==='story'&&modal!=='error'){el('display').inert=false;{const tale=game?.isTale;selected=resting();hub(tale?'People':'Story')}}else goHome()};
el('warp').onclick=()=>resume('crime');
el('continue3').onclick=()=>modal==='race'||modal==='down'&&mode!=='roam'?start3D():resume(modal==='down'?'crime':null);
el('ink3').onclick=()=>{comicLook=!comicLook;try{localStorage.skyhookLook=comicLook?'comic':'plain'}catch{}text('ink3',comicLook?'Comic ink on':'Comic ink off');if(game&&render)render(game)};
el('light3').onclick=()=>{rich=!rich;late=0;pace=.016;try{localStorage.skyhookLight=rich?'rich':'fast'}catch{}text('light3',rich?'Lighting: rich':'Lighting: fast');if(game&&render)render(game)};
el('volume3').onclick=()=>{setMuted(!muted);text('volume3',muted?'Sound off':'Sound on');soundIcon();note(440,680)};
[...el('stations').children].forEach((b,i)=>b.onclick=()=>resume(point((i-1)*90,0,0)));
function soundIcon(){el('sound').classList.toggle('muted',muted);el('sound').setAttribute('aria-label',muted?'Turn sound on':'Mute sound')}
el('sound').onclick=()=>{setMuted(!muted);soundIcon();note(440,680)};
// The save screen: load, start over in an empty slot, or delete after a second look.
let doomed=0;
const ago=t=>{const d=(Date.now()-t)/864e5;return !t?'':d<1&&new Date(t).getDate()===new Date().getDate()?'Today':d<2?'Yesterday':floor(d)+' days ago'};
function saves(){
 modal='saves';el('home').hidden=true;el('saves').hidden=false;
 const list=Array.from({length:slotCount},(_,i)=>readSlot(i+1)),full=list.every(Boolean);
 el('slots').innerHTML=list.map((s,i)=>{
  const n=i+1;
  if(!s)return `<div class="slot empty"><h3>Slot ${n}</h3><p>${n===slot&&!list.some(Boolean)?'Nothing saved yet':'Empty'}</p><footer><button class="minor go" data-new="${n}">New game</button></footer></div>`;
  if(doomed===n)return `<div class="slot doomed"><h3>Delete save ${n}?</h3><p>${s.broken?'This save can’t be read.':'You will lose '+(s.profile.cleared?s.profile.cleared+' cleared mission'+(s.profile.cleared>1?'s':'')+' and ':'')+s.profile.rep+' rep.'} This can’t be undone.</p><footer><button class="minor" data-keep="1">Keep it</button><button class="minor bad" data-erase="${n}">Delete</button></footer></div>`;
  if(s.broken)return `<div class="slot"><h3>Slot ${n}</h3><p>This save can’t be read.</p><footer><button class="minor" data-ask="${n}">Delete</button></footer></div>`;
  const p=s.profile,k=suits[p.suit],now=n===slot;
  return `<div class="slot ${now?'now':''}"><i style="background:linear-gradient(120deg,${colorHex(k.coat)} 62%,${colorHex(k.scarf)} 63%)"></i><h3>Save ${n}${now?' <small>Playing</small>':''}</h3>
   <p>${p.cleared>finalMission?'Story complete':'Mission '+(p.cleared+1)+' of '+episodes.length}<br>${ranks[p.rank][0]} • ${p.rep} rep • ${p.pages.length} page${p.pages.length===1?'':'s'}${p.race?' • Race '+clockText(p.race):''}<br><em>${ago(s.at)}</em></p>
   <footer><button class="minor" data-ask="${n}">Delete</button><button class="minor go" data-load="${n}">${now?'Continue':'Load'}</button></footer></div>`;
 }).join('');
 text('savesNote',!storageOK?'This browser is blocking saves, so progress lasts until you close the page.':full?'All three slots are full. Delete one to start a new game.':'Starting a new game never touches your other saves.');
 const on=(key,fn)=>{for(const b of el('slots').querySelectorAll('[data-'+key+']'))b.onclick=()=>fn(+b.dataset[key])};
 const enter=n=>{doomed=0;useSlot(n);game=null;selected=min(profile.cleared,finalMission);viewSuit=profile.suit;el('saves').hidden=true;hub()};
 on('load',n=>{audio();enter(n)});
 on('new',n=>{audio();enter(n);saveStory()});
 on('ask',n=>{doomed=n;saves()});on('keep',()=>{doomed=0;saves()});
 on('erase',n=>{doomed=0;eraseSlot(n);game=null;selected=min(profile.cleared,finalMission);viewSuit=profile.suit;note(300,90,.3);saves()});
}
el('savesBtn').onclick=()=>{audio();doomed=0;saves()};
el('savesBack').onclick=()=>{doomed=0;el('saves').hidden=true;goHome()};
el('storyBtn').onclick=()=>{audio();selected=resting();hub()};
el('roamBtn').onclick=()=>{audio();begin('roam')};
el('rushBtn').onclick=()=>{audio();begin('rush')};
function pointer(obj,start,move,end){
 const ids=new Set();
 obj.onpointerdown=e=>{
  if(modal||e.button!==0)return;e.preventDefault();audio();device='touch';try{obj.setPointerCapture(e.pointerId)}catch{}ids.add(e.pointerId);start(e);
 };
 obj.onpointermove=e=>{if(!modal&&ids.has(e.pointerId))move(e)};
 obj.onlostpointercapture=obj.onpointerup=obj.onpointercancel=e=>{if(ids.delete(e.pointerId)&&!modal)end(e)};
 obj.oncontextmenu=e=>e.preventDefault();
}
const stick=el('joystick');
function steer(e){
 if(e.pointerId!==stickId)return;
 const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=r.top+r.height/2-e.clientY;
 const reach=r.width*.34,k=max(reach,hypot(x,z));
 game.input.x=x/k;game.input.z=z/k;el('thumb').style.transform='translate('+x/k*reach+'px,'+(-z/k*reach)+'px)';
}
pointer(stick,e=>{stickId=e.pointerId;steer(e)},steer,e=>{
 if(e.pointerId===stickId){game.input.x=game.input.z=0;el('thumb').style.transform='';stickId=null}
});
pointer(world,e=>{lookId=e.pointerId;px=e.clientX;pz=e.clientY},e=>{
 if(lookId!==e.pointerId)return;
 const s=3.45/max(440,min(innerWidth,innerHeight));
 game.look((e.clientX-px)*s,(e.clientY-pz)*s*.72);px=e.clientX;pz=e.clientY;
},e=>{if(lookId===e.pointerId)lookId=null});
for(const k of ['fight','dodge','swing','special']){
 const button=el(k);
 // Slide the same thumb to look around while a button is held. Small wobbles are ignored.
 let sx,sy,sliding;
 pointer(button,e=>{sx=e.clientX;sy=e.clientY;sliding=false;button.classList.add('held');game.action(k,true)},e=>{
  if(!sliding&&hypot(e.clientX-sx,e.clientY-sy)<9)return;
  if(sliding){const s=4.2/max(440,min(innerWidth,innerHeight));game.look((e.clientX-sx)*s,(e.clientY-sy)*s*.6)}
  sliding=true;sx=e.clientX;sy=e.clientY;
 },()=>{button.classList.remove('held');game.action(k,false)});
}
// The big prompt can be tapped as well as the button it names.
pointer(el('qte'),()=>{if(game.qte?.phase==='ask')game.action(game.qte.key,true)},()=>{},()=>{for(const k of ['fight','dodge','swing'])game.input[k]=false});
const actions={KeyJ:'fight',KeyL:'special',KeyK:'dodge',ShiftLeft:'dodge',Space:'swing'};
window.onkeydown=e=>{
 if(modal==='comic'){if(!e.repeat&&(e.code==='Space'||e.code==='Enter'))turnPage();return}
 if(modal==='choice')return;
 if(modal==='saves'){if(e.code==='Escape')el('savesBack').click();return}
 if(e.repeat||!game||modal==='home'||modal==='hub')return;
 if(e.code==='Escape'||e.code==='KeyP'||e.code==='KeyM'){
  if(modal==='pause'||modal==='map')resume();else if(!modal)panel(e.code==='KeyM'?'map':'pause');return;
 }
 if(modal)return;
 device='keyboard';keyboard[e.code]=true;
 if(e.code==='KeyF')center();
 if(actions[e.code]){e.preventDefault();audio();game.action(actions[e.code],true)}
};
window.onkeyup=e=>{keyboard[e.code]=false;if(!modal&&actions[e.code])game.action(actions[e.code],false)};
window.onblur=()=>{if(!modal&&game)panel('pause')};
document.onvisibilitychange=()=>{if(document.hidden){window.onblur();ac?.suspend()}else if(!muted)ac?.resume()};
window.onresize=size;
world.addEventListener('webglcontextlost',e=>{e.preventDefault();panel('pause')});
world.addEventListener('webglcontextrestored',()=>{render=renderer(world);size()});
// Game controllers: left stick moves, right stick looks, A swing, X fight, B dodge, Y aim, Start pause.
let padHeld={},padMoving=false;
function gamepad(dt){
 let pad;try{pad=[...navigator.getGamepads()].find(g=>g?.connected)}catch{}
 if(!pad)return;
 const press=i=>!!pad.buttons[i]?.pressed,edgeOf=(k,on)=>{const was=!!padHeld[k];padHeld[k]=on;return on!==was};
 if(edgeOf('page',press(0))&&press(0)&&modal==='comic')turnPage();
 if(edgeOf('menu',press(9))&&press(9)){if(modal==='pause'||modal==='map')resume();else if(!modal)panel('pause')}
 if(modal)return;
 for(const [k,on] of [['swing',press(0)||press(7)],['fight',press(2)],['dodge',press(1)],['special',press(5)]])if(edgeOf(k,on)){device='pad';el(k).classList.toggle('held',on);game.action(k,on)}
 if(edgeOf('aim',press(3))&&press(3))center();
 const dead=v=>abs(v||0)<.16?0:v,x=dead(pad.axes[0]),z=-dead(pad.axes[1]);
 if(stickId==null&&(x||z||padMoving)){game.input.x=x;game.input.z=z;padMoving=!!(x||z)}
 const lx=dead(pad.axes[2]),ly=dead(pad.axes[3]);if(lx||ly)game.look(lx*dt*2.7,ly*dt*1.7);
}
function advance(dt){
 if(game.flashFrame>0)game.flashFrame-=dt;
 const free=max(0,dt-game.freeze);
 game.freeze=max(0,game.freeze-dt);
 const sim=free-min(game.slow,free)*.66;
 game.slow=max(0,game.slow-free);
 const steps=Math.ceil(sim*90);
 for(let i=0;i<steps;i++)game.step(sim/steps);
 const closest=game.nearest();
 game.closeCamera=lerp(game.closeCamera,closest&&!closest.vehicle&&!closest.drone?clip((7-dist(game.p,closest))*.3,0,1):0,min(1,dt*6));
}
function tick(time){
 const dt=clip((time-last)*.001,0,.11);
 if(render)gamepad(dt);
 if(modal==='comic'&&reel)try{const real=clip((time-last)*.001,0,.5);if(reel.t>1.5&&!document.hidden)ease(dt);runReel(real)}catch(err){console.error(err);closeComic()}
 if(!modal){
  const k=keyboard;
  if(stickId==null&&!padMoving){
   game.input.x=Number(!!(k.KeyD||k.ArrowRight))-Number(!!(k.KeyA||k.ArrowLeft));
   game.input.z=Number(!!(k.KeyW||k.ArrowUp))-Number(!!(k.KeyS||k.ArrowDown));
  }
  if(k.KeyQ||k.KeyE)game.look((k.KeyE?1:-1)*dt*2.4,0);
  if(dt>.05)late++;else late=max(0,late-1);
  // Slow frames for a few seconds: simpler light, then fewer pixels, then no print effects.
  if(game.time<4){late=0;pace=.016} // loading hitches don't count
  ease(dt);
  advance(dt);radioTick(dt);
  if(game.pages)for(const q of game.pages)if(dist(q,game.p)<2.8&&abs(q.y-game.p.y)<3.4){
   game.pages=game.pages.filter(x=>x!==q);profile.pages.push(q.id);game.spark(game.p,20,0xfff0b0);job('page');earn(40,'Comic page '+profile.pages.length+' / '+pages.length);note(700,1400,.3);
  }
  // The soundtrack follows the action.
  const p=game.p,near=game.nearest(),fight=near&&game.started&&dist(near,p)<28;
  heatGoal=clip((game.boss?.hp>0?.35:0)+(fight?.55:0)+(!p.ground?.28:.12)+min(game.flow,6)*.07+(game.isRush?.4:0)+min(game.streak,8)*.04,.12,1);
  if(!modal||modal==='race'||modal==='down')hud(camera=render(game));
  blow(p.ground||modal?0:p.dive?30:p.speed);
 }
 last=time;requestAnimationFrame(tick);
}
// The goal banner: which step this is, and what it asks for.
let goalTimer=0;
function goal(s){
 text('goalStep','Step '+(game.part+1)+' of '+game.steps.length);text('goalName',s.title||'');
 const g=el('goal');g.hidden=!s.title;g.classList.remove('in');void g.offsetWidth;g.classList.add('in');clearTimeout(goalTimer);goalTimer=setTimeout(()=>g.hidden=true,2600);
}
// Two ways to go. The story remembers.
function choose(s){
 modal='choice';reset();blow(0);const g=game;el('choice').hidden=false;el('display').inert=true;
 el('choice').style.setProperty('--v',voices[s.who][0]);text('choiceWho',s.who);text('choiceAsk',s.ask);
 for(const k of ['a','b']){
  const b=el('pick'+k.toUpperCase());b.textContent=s[k][0];
  b.onclick=()=>{
   if(game!==g||modal!=='choice')return;
   profile.choices[s.id]=k;g.past[s.id]=k;saveStory();el('choice').hidden=true;note(440,880,.25);resume();lines=[];lineEnd=0;speak([[s.who,s[k][1]]]);g.go();
  };
 }
}
// Cutscenes. They play by themselves; a tap finishes the line, then moves on.
let reel=null,stageGame=null;
const stillness=matchMedia('(prefers-reduced-motion: reduce)').matches;
function ready(){
 if(!render){size();render=renderer(world)}
 if(!looping){looping=true;requestAnimationFrame(tick)}
}
const passes=o=>!o?.if||flag(o.if[0])===o.if[1];
function play(name,then){
 const strip=comics[name]?.filter(l=>passes(l[3]));if(!strip?.length){then();return}
 let ok=true;try{ready()}catch{ok=false}
 // A quiet city of its own, so the one being played in stays exactly as it was.
 stageGame=new Metro(0);Object.assign(stageGame,{enemies:[],done:true,hideVictim:true,objective:false,site:point(0,-99,0)});
 for(let i=0;i<40;i++)stageGame.street.update(stageGame,.1);
 reel={strip,i:-1,then,name,ok,key:''};openReel();turnPage();
}
function openReel(){
 modal='comic';reset();blow(0);el('hq').hidden=true;el('home').hidden=true;el('display').hidden=true;el('comic').hidden=false;el('comic').classList.toggle('live',!!reel.live);
}
// A short look at whoever you are about to fight, in the middle of the real scene.
const billing={Rivet:'The man who built the harbor',Sideband:'Every station at once',Crown:'King of the grid',Echo:'She knows your next move',Conductor:'Tomás Vale. Dead three years'};
function meet(e){
 if(!e?.boss||reel)return;
 const g=game;reel={live:g,foe:e,i:0,t:0,then:()=>{g.film=null;if(game!==g)return;el('display').hidden=false;resume()},name:null,ok:true,strip:[0]};
 openReel();S.t=0;el('panel').hidden=true;el('caption').hidden=true;titleCard(e.boss,billing[e.boss],.55);score('dread');foley('boom');setTimeout(()=>foley('riser'),60);text('comicCount','');
}
let titleTimer=0;
function titleCard(big,small='',wait=0){
 const n=el('filmTitle');clearTimeout(titleTimer);n.hidden=true;if(!big)return;
 titleTimer=setTimeout(()=>{text('filmBig',big);text('filmSmall',small);n.hidden=false;n.classList.remove('in');void n.offsetWidth;n.classList.add('in')},wait*1000);
}
function turnPage(){
 if(!reel)return;
 if(reel.live){if(reel.t>.7)closeComic();return}
 // First tap finishes the words, the next one cuts.
 if(reel.i>=0&&reel.shown<reel.line.length){reel.shown=reel.line.length;return}
 if(++reel.i>=reel.strip.length){closeComic();return}
 const [where,who='',line='',o={}]=reel.strip[reel.i],news=where.startsWith('ledger|'),[set,ver,cam]=news?reel.at||['black','','card']:where.split('/');
 const key=set+'/'+ver;
 if(!news){
  // A new place fades up from black. The same place is a straight cut, and its clock keeps running.
  if(key!==reel.key){S.t=0;const f=el('fade');f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}
  reel.key=key;reel.at=[set,ver,cam];const m=sets[set]?.score;if(m)score(m);
 }
 Object.assign(S,{who,talk:0,ver,cam,k:0});
 Object.assign(reel,{t:0,line,shown:0,who,o,hold:o.t||(line?1.7+line.length*.062:2.6),set:sets[set],cam});
 const pic=el('panel');pic.hidden=!news;
 if(news){const [,head,sub,photo]=where.split('|');pic.innerHTML=frontPage(head,sub,photo);pic.classList.remove('in');void pic.offsetWidth;pic.classList.add('in');foley('press')}
 const cap=el('caption');cap.hidden=!line;cap.className=who?'talk':'';cap.style.setProperty('--v',voices[who]?.[0]||'#ffe9a8');
 cap.innerHTML='';const b=document.createElement('b'),s=document.createElement('span'),u=document.createElement('u');b.textContent=who;if(who)cap.append(b);s.textContent=line;cap.append(s,u);
 cap.setAttribute('aria-label',(who?who+': ':'')+line);
 titleCard(...(o.title||['']),o.title?.[2]??.35);if(o.snd)for(const n of [].concat(o.snd))foley(n);
 text('comicCount',(reel.i+1)+' / '+reel.strip.length);
}
function runReel(dt){
 const r=reel;S.t+=dt;r.t+=dt;
 if(r.live){
  // Circle in from below and settle on the boss.
  const g=r.live,e=r.foe,k=stillness?1:soften(clip(r.t/2.7,0,1)),a=e.yaw+.75-.95*k,d=5.4-1.5*k,x=e.x+sin(a)*d,z=e.z+cos(a)*d,y=e.y+.55+.75*k,lx=e.x-x,ly=e.y+(e.heavy?1.85:1.6)-y,lz=e.z-z;
  g.time+=dt*.5;e.cast=e.boss==='Conductor'?.5:e.cast;
  g.film={eye:[x,y,z],yaw:atan2(lx,lz)+(innerWidth>innerHeight?.16:0),pitch:-atan2(ly,hypot(lx,lz)),roll:.05*(1-k),zoom:2.1+.35*k,focus:hypot(lx,ly,lz)};
  render(g);if(r.t>3.3)closeComic();return;
 }
 const g=stageGame,set=r.set;g.time+=dt;g.street.update(g,dt);
 // Reveal the words at reading pace, with a small voice for each speaker.
 if(r.shown<r.line.length){
  const was=floor(r.shown);r.shown=min(r.line.length,r.shown+dt*44);
  if(floor(was/3)!==floor(r.shown/3)&&/\w/.test(r.line[floor(r.shown)]||''))babble(r.who);
  S.talk=lerp(S.talk,/[ ,.!?…]/.test(r.line[floor(r.shown)]||' ')?.12:.45+.55*abs(sin(S.t*17)),min(1,dt*22));
 }else S.talk=lerp(S.talk,0,min(1,dt*9));
 const cap=el('caption').querySelector('span'),rest=el('caption').querySelector('u');
 if(cap){const n=floor(r.shown),a=r.line.slice(0,n);if(cap.textContent!==a){cap.textContent=a;rest.textContent=r.line.slice(n)}}
 if(r.ok&&set){
  g.night=()=>set.night??0;g.power=()=>set.power??1;g.storm=()=>set.storm??0;
  if(set.storm&&(g.next=(g.next||2)-dt)<0){g.bolt=1;g.next=3+Math.random()*4;foley('thunder')}g.bolt=max(0,(g.bolt||0)-dt*2.4);
  const f=aimLens(set,r.cam,clip(r.t/(r.hold+.8),0,1),stillness);
  Object.assign(f,{city:set.city,lamp:set.lamp,tint:set.tint,ambient:set.ambient,draw:h=>{h.inkFrom=0;set.draw(h);h.inkTo=used/7}});
  g.film=f;g.p.x=f.eye[0]+sin(f.yaw)*6;g.p.z=f.eye[2]+cos(f.yaw)*6;g.p.y=max(0,f.eye[1]-1.5);g.yaw=f.yaw;render(g);
 }
 if(r.t>r.hold&&r.shown>=r.line.length)turnPage();
}
function closeComic(){
 if(!reel)return;const r=reel;reel=null;el('comic').hidden=true;titleCard('');score(null);
 if(r.name&&!profile.seen.includes(r.name)){profile.seen.push(r.name);saveStory()}r.then();
}
el('comic').onclick=e=>{if(e.target.id!=='comicSkip')turnPage()};el('comicSkip').onclick=closeComic;
function begin(next){
 mode=next;
 if(next==='story'){const name=selected>99?tales[selected-100].id:'before'+(selected+1);if(comics[name]&&!profile.seen.includes(name)&&profile.mark?.m!==selected){play(name,start3D);return}}
 start3D();
}
function start3D(){
 try{
  el('home').hidden=true;el('hq').hidden=true;el('display').hidden=false;
  ready();
  game=mode==='story'?new Blackout(selected,fx,profile.mark?.m===selected?profile.mark.s:0,{...profile.choices,...Object.fromEntries(Object.keys(people).map(k=>['t_'+k,flag('t_'+k)]))}):mode==='rush'?new Rush(fx):new Metro(wins,fx);
  profile.apply(game);game.closeCamera=0;lines=[];lineEnd=0;el('radio').hidden=true;
  if(mode==='roam'){game.pages=pages.filter(q=>!profile.pages.includes(q.id));if(profile.cleared>=8&&!profile.solo)game.join(suits[4])}
  if(mode==='story'){const s=game.steps[game.part];goal(s);speak(s.say);if(!game.part&&profile.mark?.m===selected)profile.mark=null;if(game.index===11&&profile.choices.sideband==='b'&&!game.part)game.focus=100}
  game.found=new Set(gems);
  game.extra=(game.bonus||0)+(game.perks.has('bell')?1:0);game.p.hp=game.p.maxHP=8+game.found.size+game.extra;tipTime=6;endMessage=-1;hp=-1;
  el('dispatch').setAttribute('aria-label',mode==='story'?'Face mission target':mode==='rush'?'Face the next ring':'Locate active crime');
  resume();
 }catch(err){panel('error');text('outcome',err.message);console.error(err)}
}
// Installing: a home screen app where the browser offers it, a desktop app inside Claude.
let installPrompt=null;
const installBtn=el('install'),standalone=matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;installBtn.hidden=false});
window.addEventListener('appinstalled',()=>installBtn.hidden=true);
installBtn.onclick=async()=>{
 try{if(installPrompt){await installPrompt.prompt();installPrompt=null;installBtn.hidden=true}else await deskApp?.install.request()}catch{}
};
let deskApp=null;
if(!standalone)(async()=>{
 try{deskApp=await window.claude?.use?.('desktop');if(await deskApp?.install?.state()==='available')installBtn.hidden=false}catch{}
})();
if('serviceWorker' in navigator&&document.querySelector('link[rel=manifest]')&&/^https?:$/.test(location.protocol)){
 // When a new version has been saved, switch to it at the main menu, never mid-game.
 const had=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.register('sw.js').then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){updated=true;if(modal==='home')location.reload()}});
}
soundIcon();goHome();
