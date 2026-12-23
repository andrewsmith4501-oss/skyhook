'use strict';
const el=id=>document.getElementById(id),world=el('world');
let game,render,mode='roam',modal='home',last=0,lookId,stickId,px,pz,wins=0,endMessage=0,keyboard={},tipTime=0,looping=false;
try{muted=localStorage.skyhookMuted==='1';wins=Number(localStorage.skyhook3D)||0}catch{}
// Prompts name the key you are using: touch, keyboard or controller.
let device='touch';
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
 const up=profile.earn(n);saveStory();
 tell(up?'Rank up! '+ranks[profile.rank][0]+' • +1 skill point':label+' • +'+Math.round(n)+' rep',up?3:2.1);
 if(up){note(440,880,.2);setTimeout(()=>note(660,1320,.35),130)}
}
function fx(name,data){
 if(!game)return;
 switch(name){
  case 'shot':note(870,116,.23);break;
  case 'perfect':tell('Perfect dodge',.65);note(335,1120,.31);buzz(20);break;
  case 'counter':tell('Counter!',.62);note(730,85,.24);break;
  case 'burst':tell('Shockwave!',.72);note(215,37,.4,.3);hiss(.4,900,120,.4);buzz(40);break;
  case 'cache':try{localStorage.skyhookCaches=JSON.stringify([...game.found])}catch{}tell('Roof gem • +1 max health');note(560,1300,.34);break;
  case 'spawn':tell({getaway:'Getaway car on the move',drones:'Drone swarm overhead'}[game.kind]||'New crime reported',2.2);note(720,455);break;
  case 'escaped':tell('They got away',2);note(300,90,.5);break;
  case 'relay':note(450,1190,.3);tell(game.objective?(game.index===6?'She was just here':'Signal linked'):game.index===6?'It’s a trap!':'Stop the couriers',1);break;
  case 'phase':note(97,270,.4,.3);hiss(.5,300,1800,.25);tell(game.boss.boss+(game.boss.boss==='Echo'?' • Now there are three':' • Shield up'),1);break;
  case 'board':note(150,60,.25,.35);hiss(.3,2200,300,.3);buzz(40);break;
  case 'ask':note(data.key==='dodge'?660:data.key==='fight'?520:780,data.key==='dodge'?660:data.key==='fight'?520:780,.12,.16,'square');showPrompt(data);break;
  case 'nice':el('qte').className='good';text('qteSay',data.perfect?'Perfect!':'Nice!');note(560,1500,.24,.18);buzz(data.perfect?30:15);
   if(data.key==='fight'){note(150,36,.2,.35);hiss(.16,1300,240,.6)}else if(data.key==='dodge')hiss(.2,2400,700,.35);else{note(233,690,.16,.12);hiss(.3,900,2600,.2)}break;
  case 'thrown':tell('Shaken off! Grab on again',1.8);note(300,70,.4,.25);break;
  case 'read':tell(data.told?'Too slow!':'Echo knows that combo',data.told?.6:1.5);data.told=true;note(760,300,.2,.12);hiss(.18,700,2400,.14);break;
  case 'debrief':hub('Result');break;
  case 'safe':
   note(330,1080,.55);
   if(game.isStory){award=profile.finish(game.index);saveStory();tell(game.index===5?'Power restored':'Mission clear',1);break}
   wins=game.wins;try{localStorage.skyhook3D=wins}catch{}
   earn(game.reward,{getaway:game.perfects>=(game.site.stages?.length||9)?'Flawless getaway':'Getaway stopped',drones:'Skies clear'}[game.kind]||'Civilian safe');break;
  case 'hit':note(179,41,.16,.2);hiss(.09,1500,500,.35);buzz(8);break;
  case 'ko':note(179,41,.2,.25);hiss(.16,1200,240,.5);buzz(18);break;
  case 'boom':note(120,26,.6,.4,'sine');hiss(.7,1100,70,.8);buzz(70);break;
  case 'hurt':note(123,28,.28,.3);buzz(50);break;
  case 'attack':hiss(.1,700,1900,.13);break;
  case 'hook':note(233,690,.14,.1);hiss(.2,900,2600,.1);break;
  case 'flow':note(520+game.flow*40,1040+game.flow*80,.2,.13);buzz(12);break;
  case 'trick':note(400,900,.26,.09);hiss(.3,500,2200,.14);break;
  case 'bank':if(data>2)earn(data*data*2,'Chain ×'+data);break;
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
let quality=1,late=0;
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
 const p=game.p,q=game.qte,foe=game.nearest(),target=foe||game.site,d=dist(target,p);
 if(hp!==p.hp){
  hp=p.hp;el('hp').innerHTML='<i></i>'.repeat(hp)+'<i class="lost"></i>'.repeat(max(0,p.maxHP-hp));
  el('hp').setAttribute('aria-label',hp+' health');
 }
 text('area',zones[zone(p)]);const boss=game.boss;
 el('bossHP').hidden=!boss||boss.hp<=0;
 if(boss)el('bossHP').firstChild.style.width=max(0,boss.hp/boss.maxHP*100)+'%';
 text('totalSaved',game.isStory?'Mission 0'+(game.index+1)+' / 0'+episodes.length:game.isRush?'Best '+(profile.race?clockText(profile.race):'not set'):ranks[profile.rank][0]+' • '+profile.rep);
 text('report',game.done?'Area clear':game.isRush?'Ring '+(game.gate+1)+' / '+gates.length:game.title);
 text('meters',q?(q.car.stage+(q.phase==='ask'?1:0))+' / '+q.car.stages.length:game.done?(game.isStory?'✓':'Patrolling'):Math.round(hypot(d,target.y-p.y))+' m');
 el('message').hidden=!!q||game.time>endMessage;
 const timer=game.isRush?clockText(game.split):game.clock>0&&!game.done?'0:'+String(Math.ceil(min(game.clock,59))).padStart(2,'0'):'';
 el('timer').hidden=!timer||(!game.isRush&&game.clock>30);if(timer)text('timer',timer);
 const dive=game.canDive(foe);
 const label=el('fight').querySelector('span');const charged=p.counter>0&&p.rival?.hp>0&&dist(p,p.rival)<16;
 const prime=game.enemies.some(e=>game.danger(e))||game.shots.some(s=>game.incoming(s));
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
 else if(game.objective)tip=game.roof&&target.y-p.y>4&&d<14?'Push into the wall to climb':'Reach the blue ring • Tap the alert to aim';
 else if(q)tip='';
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
 text('tip',tip);el('tip').hidden=!tip;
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
  n.style.left=100*clip(loc.x,.061,.939)+'%';n.style.top=100*clip(loc.y,i?.11:.27,.8)+'%';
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
 el('options').hidden=!pause;el('again').hidden=mode!=='rush';el('locker').hidden=mode==='story';
 text('continue3',down?(mode==='story'?'Retry mission':mode==='rush'?'Race again':'Retry crime'):race?'Race again':isMap?'Back to city':'Resume');el('continue3').hidden=which==='error';
 text('volume3',muted?'Sound off':'Sound on');
 if(isMap){text('legend',mode==='rush'?'Teal • You   /   Gold • Next ring':'Teal • You   /   Red • Target   /   Gold • Gems '+game.found.size+'/3');map(el('atlas'),true);el('stations').hidden=mode!=='roam';el('warp').hidden=mode!=='roam'||game.done}
 if(down)text('outcome','Dodge on gold, then press Fight to counter.');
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
 const e=game.nearest()||game.site;
 game.yaw=bear(p,e);game.pitch=clip(atan2(p.y-e.y,dist(p,e))+.22,-.41,.91);p.yaw=game.yaw;
}
function goHome(){
 modal='home';if(game)reset();blow(0);heatGoal=.3;
 el('hq').hidden=true;el('dialog3').hidden=true;el('display').hidden=true;el('display').inert=false;el('home').hidden=false;
 text('best',ranks[profile.rank][0]+' • '+profile.rep+' rep');
}
el('dispatch').onclick=center;
el('pause3').onclick=()=>panel('pause');
el('radar').onclick=el('showMap').onclick=()=>panel('map');
el('again').onclick=()=>start3D();
el('locker').onclick=()=>{el('display').inert=false;hub('Suits')};
el('exit3').onclick=()=>{if(mode==='story'&&modal!=='error'){el('display').inert=false;selected=min(profile.cleared,finalMission);hub()}else goHome()};
el('warp').onclick=()=>resume('crime');
el('continue3').onclick=()=>modal==='race'||modal==='down'&&mode!=='roam'?start3D():resume(modal==='down'?'crime':null);
el('volume3').onclick=()=>{setMuted(!muted);text('volume3',muted?'Sound off':'Sound on');soundIcon();note(440,680)};
[...el('stations').children].forEach((b,i)=>b.onclick=()=>resume(point((i-1)*90,0,0)));
function soundIcon(){el('sound').classList.toggle('muted',muted);el('sound').setAttribute('aria-label',muted?'Turn sound on':'Mute sound')}
el('sound').onclick=()=>{setMuted(!muted);soundIcon();note(440,680)};
el('storyBtn').onclick=()=>{audio();selected=min(profile.cleared,finalMission);hub()};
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
for(const k of ['fight','dodge','swing']){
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
const actions={KeyJ:'fight',KeyK:'dodge',ShiftLeft:'dodge',Space:'swing'};
window.onkeydown=e=>{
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
 if(edgeOf('menu',press(9))&&press(9)){if(modal==='pause'||modal==='map')resume();else if(!modal)panel('pause')}
 if(modal)return;
 for(const [k,on] of [['swing',press(0)||press(7)],['fight',press(2)],['dodge',press(1)]])if(edgeOf(k,on)){device='pad';el(k).classList.toggle('held',on);game.action(k,on)}
 if(edgeOf('aim',press(3))&&press(3))center();
 const dead=v=>abs(v||0)<.16?0:v,x=dead(pad.axes[0]),z=-dead(pad.axes[1]);
 if(stickId==null&&(x||z||padMoving)){game.input.x=x;game.input.z=z;padMoving=!!(x||z)}
 const lx=dead(pad.axes[2]),ly=dead(pad.axes[3]);if(lx||ly)game.look(lx*dt*2.7,ly*dt*1.7);
}
function advance(dt){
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
 if(!modal){
  const k=keyboard;
  if(stickId==null&&!padMoving){
   game.input.x=Number(!!(k.KeyD||k.ArrowRight))-Number(!!(k.KeyA||k.ArrowLeft));
   game.input.z=Number(!!(k.KeyW||k.ArrowUp))-Number(!!(k.KeyS||k.ArrowDown));
  }
  if(k.KeyQ||k.KeyE)game.look((k.KeyE?1:-1)*dt*2.4,0);
  if(dt>.05)late++;else late=max(0,late-1);
  if(late>14&&quality>.61){quality*=.77;size();late=0}
  advance(dt);
  // The soundtrack follows the action.
  const p=game.p,near=game.nearest(),fight=near&&game.started&&dist(near,p)<28;
  heatGoal=clip((game.boss?.hp>0?.35:0)+(fight?.55:0)+(!p.ground?.28:.12)+min(game.flow,6)*.07+(game.isRush?.4:0)+min(game.streak,8)*.04,.12,1);
  if(!modal||modal==='race'||modal==='down')hud(render(game));
  blow(p.ground||modal?0:p.dive?30:p.speed);
 }
 last=time;requestAnimationFrame(tick);
}
function begin(next){mode=next;start3D()}
function start3D(){
 try{
  el('home').hidden=true;el('hq').hidden=true;el('display').hidden=false;
  if(!render){size();render=renderer(world)}
  if(!looping){looping=true;requestAnimationFrame(tick)}
  game=mode==='story'?new Blackout(selected,fx):mode==='rush'?new Rush(fx):new Metro(wins,fx);
  profile.apply(game);game.closeCamera=0;
  try{game.found=new Set(JSON.parse(localStorage.skyhookCaches||'[]').filter(i=>caches[i]))}catch{}
  game.p.hp=game.p.maxHP=8+game.found.size;tipTime=6;endMessage=-1;hp=-1;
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
if('serviceWorker' in navigator&&document.querySelector('link[rel=manifest]')&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
soundIcon();goHome();
