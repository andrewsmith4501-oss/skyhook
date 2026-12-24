'use strict';
// Everything you hear is synthesized here: a layered synthwave loop that follows the action, plus effects.
let ac,wind,master,musicBus,noiseBuffer,muted=false,beat=0,nextBeat=0,heat=0,heatGoal=.25,musicTimer=0;
function audio(){
 if(muted)return;
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)();
   const squash=ac.createDynamicsCompressor();squash.connect(ac.destination);
   master=ac.createGain();master.gain.value=.9;master.connect(squash);
   musicBus=ac.createGain();musicBus.gain.value=.34;musicBus.connect(master);
   noiseBuffer=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
   const d=noiseBuffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   // Wind that rises with your speed.
   const gust=ac.createBufferSource(),band=ac.createBiquadFilter();wind=ac.createGain();
   gust.buffer=noiseBuffer;gust.loop=true;band.type='bandpass';band.Q.value=.7;band.frequency.value=500;wind.gain.value=0;wind.tone=band;
   gust.connect(band);band.connect(wind);wind.connect(master);gust.start();
   nextBeat=ac.currentTime+.08;musicTimer=setInterval(compose,70);
  }
  if(ac.state==='suspended')ac.resume();
 }catch{}
}
function blow(speed){
 if(!wind)return;
 const k=clip((speed-13)/22,0,1),t=ac.currentTime;
 wind.gain.setTargetAtTime(k*k*.3,t,.09);wind.tone.frequency.setTargetAtTime(380+1300*k,t,.12);
}
function setMuted(v){
 muted=v;try{localStorage.skyhookMuted=v?'1':'0'}catch{}
 if(v)ac?.suspend();else audio();
}
function note(start,end,seconds=.16,volume=.15,type='triangle'){
 if(!ac||muted)return;
 const o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime;
 o.type=type;o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+seconds);
 gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.001,t+seconds);
 o.connect(gain);gain.connect(master);o.start();o.stop(t+seconds);
}
function hiss(seconds,from,to,volume,t=ac?.currentTime,out=master,kind='bandpass'){
 if(!ac||muted)return;
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
 s.buffer=noiseBuffer;s.loop=true;f.type=kind;f.Q.value=.8;
 f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+seconds);
 g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+seconds);
 s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+seconds);
}
const pitchOf=n=>440*2**((n-69)/12);
function tone(n,t,length,volume,type,cutoff,detune=0){
 const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();
 o.type=type;o.frequency.value=pitchOf(n);o.detune.value=detune;
 f.type='lowpass';f.Q.value=5;f.frequency.setValueAtTime(cutoff,t);f.frequency.exponentialRampToValueAtTime(max(90,cutoff*.35),t+length);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+min(.02,length*.2));g.gain.exponentialRampToValueAtTime(.001,t+length);
 o.connect(f);f.connect(g);g.connect(musicBus);o.start(t);o.stop(t+length+.02);
}
// Four bars of A minor, F, C, G, with a small melody that only appears once things heat up.
const chords=[[45,[57,60,64,69]],[41,[53,57,60,65]],[48,[55,60,64,67]],[43,[55,59,62,67]]];
const bassLine=[1,0,1,1,0,1,1,0,1,0,1,1,0,1,1,1];
const melody=[76,0,0,74,0,72,0,0,69,0,0,72,0,74,0,0, 72,0,0,69,0,0,65,0,67,0,69,0,0,0,0,0, 76,0,0,79,0,76,0,0,74,0,0,72,0,67,0,0, 71,0,74,0,0,71,0,0,67,0,0,69,0,71,0,0];
function compose(){
 if(!ac||muted||ac.state!=='running')return;
 if(filmMood){scoring();return}
 const sixteenth=60/108/4;
 if(nextBeat<ac.currentTime-.3)nextBeat=ac.currentTime+.05;
 while(nextBeat<ac.currentTime+.2){
  heat+=(heatGoal-heat)*.09;
  const t=nextBeat,k=beat%16,bar=floor(beat/16)%4,[root,notes]=chords[bar],open=500+2600*heat;
  if(k===0)for(const n of notes.slice(0,3))for(const d of [-8,8])tone(n,t,sixteenth*17,.028,'sawtooth',500+900*heat,d);
  if(bassLine[k])tone(root-(k%8===6?0:12),t,sixteenth*1.5,.2,'sawtooth',320+700*heat);
  if(heat>.2&&k%2===0||heat>.62)tone(notes[(k*3+bar)%4]+12,t,sixteenth*1.3,.045+.03*heat,'square',open);
  if(heat>.34&&k%4===0){
   const o=ac.createOscillator(),g=ac.createGain();
   o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);
   g.gain.setValueAtTime(.6,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g);g.connect(musicBus);o.start(t);o.stop(t+.21);
  }
  if(heat>.42&&k%8===4)hiss(.17,1900,900,.34,t,musicBus);
  if(heat>.5&&k%2===1)hiss(.045,8000,7000,.1,t,musicBus,'highpass');
  const m=melody[(beat%64)];
  if(heat>.7&&m){tone(m,t,sixteenth*3,.075,'sawtooth',2600,-6);tone(m,t,sixteenth*3,.055,'square',2100,7)}
  beat++;nextBeat+=sixteenth;
 }
}

// Under the cutscenes: slow chords and a soft piano, in a mood set by the scene.
let filmMood=null,filmBeat=0;
const filmScore={
 warm:{pace:.42,chords:[[53,60,65,69],[50,57,62,65],[46,53,58,62],[48,55,60,64]],tune:[77,0,76,72,0,69,0,0,74,0,72,69,0,65,0,0,70,0,72,74,0,70,0,0,72,0,71,72,0,0,0,0],bright:900},
 lonely:{pace:.5,chords:[[45,52,57,60],[41,48,57,60],[50,57,62,65],[40,47,56,59]],tune:[76,0,0,72,0,0,71,0,69,0,0,0,0,72,0,0,74,0,0,69,0,0,65,0,68,0,0,0,71,0,0,0],bright:650},
 dread:{pace:.55,chords:[[38,45,50,51],[38,44,50,53],[36,43,48,49],[38,45,50,51]],tune:[0,0,0,0,62,0,0,0,0,0,63,0,0,0,0,0,0,0,0,0,62,0,58,0,0,0,57,0,0,0,0,0],bright:420},
 neon:{pace:.36,chords:[[45,52,57,64],[43,50,55,62],[41,48,57,60],[43,50,55,59]],tune:[0,69,0,72,0,76,0,0,0,67,0,71,0,74,0,0,0,65,0,69,0,72,0,0,0,67,0,71,0,69,0,0],bright:1100},
 hope:{pace:.4,chords:[[48,55,60,64],[43,50,59,62],[45,52,60,64],[41,48,57,60]],tune:[72,0,76,79,0,76,0,0,74,0,79,83,0,79,0,0,76,0,81,84,0,81,79,0,77,0,76,74,0,72,0,0],bright:1500},
 storm:{pace:.32,chords:[[45,52,57,60],[44,52,56,59],[41,48,53,56],[40,47,52,56]],tune:[69,0,0,72,0,0,71,0,68,0,0,71,0,0,64,0,65,0,0,68,0,0,72,0,71,0,68,0,64,0,0,0],bright:900}
};
function score(m){
 if(m===filmMood)return;
 filmMood=m;filmBeat=0;if(ac){nextBeat=ac.currentTime+.12;if(!m)beat=0}
}
function scoring(){
 const m=filmScore[filmMood];if(!m)return;
 if(nextBeat<ac.currentTime-.3)nextBeat=ac.currentTime+.05;
 while(nextBeat<ac.currentTime+.25){
  const t=nextBeat,k=filmBeat%8,chord=m.chords[floor(filmBeat/8)%4],n=m.tune[filmBeat%32];
  if(k===0){for(const c of chord)for(const d of [-6,6])tone(c,t,m.pace*9,.034,'sawtooth',m.bright*.6,d);tone(chord[0]-12,t,m.pace*8,.16,'sine',300)}
  if(k%2===0)piano(chord[1+(k/2)%3]+12,t,.05);
  if(n)piano(n,t,.13);
  if(filmMood==='dread'&&k===0){hiss(1.2,180,60,.3,t,musicBus,'lowpass')}
  if(filmMood==='storm'&&k%4===0)tone(chord[0],t,m.pace*1.6,.16,'square',360);
  filmBeat++;nextBeat+=m.pace;
 }
}
function piano(n,t,volume){
 for(const [h,v,l] of [[1,1,1.9],[2,.35,1.1],[3,.12,.6]]){
  const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=pitchOf(n)*h*(1+(h-1)*.0008);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume*v*2,t+.008);g.gain.exponentialRampToValueAtTime(.0004,t+l);o.connect(g);g.connect(musicBus);o.start(t);o.stop(t+l+.02);
 }
}
function foley(n){
 if(!ac||muted)return;const t=ac.currentTime,later=(f,ms)=>setTimeout(f,ms);
 if(n==='knock')for(const i of [0,1,2])later(()=>{note(96,48,.17,.5,'sine');hiss(.09,420,140,.8)},i*330);
 if(n==='boom'){note(74,27,1.5,.55,'sine');hiss(1.1,500,50,.6)}
 if(n==='riser')hiss(1.5,200,3600,.22);
 if(n==='hum')for(const [f,v] of [[120,.16],[180,.09],[241,.06]]){note(f,f*1.012,1.7,v,'triangle')}
 if(n==='press'){hiss(.07,3000,900,.5);later(()=>{note(120,60,.12,.35,'sine');hiss(.1,1400,300,.6)},90)}
 if(n==='type')for(let i=0;i<9;i++)later(()=>hiss(.03,4200,2600,.35),i*95+Math.random()*50);
 if(n==='rain')hiss(4.5,2600,2100,.12,t,master,'highpass');
 if(n==='thunder')later(()=>{note(66,22,1.8,.35,'sine');hiss(2,300,45,.6)},260);
 if(n==='door'){hiss(.5,300,900,.3);later(()=>note(110,50,.25,.4,'sine'),380)}
 if(n==='bell'){note(1318,1310,.9,.12,'sine');later(()=>note(1046,1040,1.1,.12,'sine'),230)}
 if(n==='steps')for(let i=0;i<5;i++)later(()=>hiss(.06,900,300,.3),i*430);
 if(n==='crowd')hiss(3.6,700,1300,.34);
 if(n==='metal'){note(260,60,1.4,.3,'sawtooth');hiss(1.2,2400,300,.5)}
 if(n==='ring')for(const i of [0,1,3,4])later(()=>note(1500,1500,.11,.1,'square'),i*170);
}
const pitches={Inez:330,Echo:392,Conductor:150,Rivet:98,Sideband:440,Crown:122,Skyhook:262,Sam:262,'Nana Jo':294,'Mr. Bell':165,'Vera Pike':247,'Mrs. Okafor':233,Dario:523};
function babble(who){const f=pitches[who];if(f)note(f*(.92+Math.random()*.2),f*.9,.055,.035,'triangle')}
