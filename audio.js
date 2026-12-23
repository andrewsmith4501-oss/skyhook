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
