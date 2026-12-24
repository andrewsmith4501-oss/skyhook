'use strict';
// Three save slots, each its own entry, so one damaged save can never take the others with it.
const slotCount=3,slotKey=n=>'skyhookSlot'+n;
let slot=1,storageOK=true,profile=new Profile(),wins=0,gems=[],award=false;
// What the story knows about you: choices made, and side stories finished (t_ and a name).
const flag=k=>k.startsWith('t_')?(profile.helped?.(k.slice(2))?'a':undefined):profile.choices[k];
function readSlot(n){
 let raw=null;try{raw=localStorage.getItem(slotKey(n))}catch{storageOK=false}
 if(!raw)return null;
 try{
  const d=JSON.parse(raw);if(!d||typeof d!=='object')throw 0;
  return {n,profile:new Profile(d.profile),wins:Number.isInteger(d.wins)&&d.wins>0?d.wins:0,gems:Array.isArray(d.gems)?[...new Set(d.gems.filter(i=>caches[i]))]:[],at:Number(d.at)||0};
 }catch{return {n,broken:true}}
}
function saveStory(){
 const {cleared,suit,skills,rep,tour,pages,seen,solo,jobs,jobsDone,mark,choices}=profile,done=profile.tales;
 try{
  localStorage.setItem(slotKey(slot),JSON.stringify({profile:{cleared,suit,skills,rep,tour,pages,seen,solo,jobs,jobsDone,mark,choices,tales:done,tale:3},wins,gems,at:Date.now()}));
  localStorage.setItem('skyhookSlot',slot);storageOK=true;
 }catch{storageOK=false}
}
// Make a slot the one being played. An empty slot starts a new game.
function useSlot(n){
 const s=readSlot(n);
 slot=n;profile=s&&!s.broken?s.profile:new Profile();wins=s?.wins||0;gems=s?.gems||[];award=false;
 try{localStorage.setItem('skyhookSlot',n)}catch{storageOK=false}
}
function eraseSlot(n){
 try{
  localStorage.removeItem(slotKey(n));
  // Slot 1 may have come from the old single save, so its backup goes too.
  if(n===1)for(const k of ['skyhookBlackout1','skyhook3D','skyhookCaches'])localStorage.removeItem(k);
 }catch{storageOK=false;return}
 if(n!==slot)return;
 // The game being played was deleted: move to the most recent one left, or start fresh here.
 const rest=[];for(let i=1;i<=slotCount;i++){const s=readSlot(i);if(s&&!s.broken)rest.push(s)}
 useSlot(rest.length?rest.sort((a,b)=>b.at-a.at)[0].n:n);
}
(()=>{
 try{
  // Progress from before there were slots moves into the first one. The old entry stays as a backup.
  if(!localStorage.getItem('skyhookSlot')&&!localStorage.getItem(slotKey(1))){
   const old=localStorage.skyhookBlackout1,crimes=Number(localStorage.skyhook3D)||0;
   if(old||crimes){
    let found=[];try{found=JSON.parse(localStorage.skyhookCaches||'[]')}catch{}
    let was={};try{was=JSON.parse(old||'{}')}catch{}
    localStorage.setItem(slotKey(1),JSON.stringify({profile:was,wins:crimes,gems:found,at:Date.now()}));
   }
  }
  const n=Number(localStorage.getItem('skyhookSlot'));useSlot(n>=1&&n<=slotCount?n:1);
 }catch{storageOK=false}
})();
