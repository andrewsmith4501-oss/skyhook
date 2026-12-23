'use strict';
// Pedestrians use closed footpaths around each block. Traffic approaches
// the crossing along a separate lane and brakes before a red light.
const phaseAt=t=>(t+3.4)%13;
function lightState(t,cross){
 const age=(phaseAt(t)+(cross?6.5:0))%13;
 return age<4.7?'go':age<5.6?'amber':'stop';
}
class Street{
 constructor(){
  const r=seeded(5701);
  this.walkers=[];this.cars=[];
  for(const b of blocks){
   for(let n=0;n<3;n++){
    const u={b,route:(n*27.7+r()*23+6)%83.2,sign:r()>.46?1:-1,pace:1.1+r()*.68,phase:r()*TAU,
     skin:floor(r()*5),coat:floor(r()*7),height:.87+r()*.17,panic:0};
    this.locate(u);this.walkers.push(u);
   }
  }
  for(let axis=0;axis<2;axis++)for(let n=-3;n<=3;n++)for(let dir of [-1,1]){
   const car={axis,dir,lane:n*30,cruise:7+r()*3.6,v:0,pos:(r()-.5)*225,paint:floor(r()*6)};
   if(!axis&&n===0)car.pos=dir>0?-35:-39;
   if(axis&&n===0)car.pos=dir===1?-18:-46;
   this.position(car);this.cars.push(car);
  }
 }
 locate(u){
  const k=floor(u.route/20.8),d=u.route%20.8-10.4;
  u.x=u.b.x+[d,10.4,-d,-10.4][k];u.z=u.b.z+[-10.4,d,10.4,-d][k];
  u.y=.08;u.heading=PI/2-k*PI/2+(u.sign<0?PI:0);
 }
 position(c){
  const k=c.lane+(c.axis?-1:1)*1.56*c.dir;
  c.x=c.axis?c.dir*c.pos:k;c.z=c.axis?k:c.dir*c.pos;c.y=0;
  c.yaw=(c.axis?PI/2:0)+(c.dir===1?0:PI);
 }
 update(g,dt){
  const hero=g.p;
  for(const u of this.walkers){
   const near=!g.done&&!g.roof&&!g.isRush&&dist(u,g.site)<12;
   const alarm=near||hero.y<3&&dist(u,hero)<4.6&&(hero.attack>0||hero.dive);
   if(alarm&&u.panic<=0){
    const danger=near?g.site:hero;
    if(cos(bear(u,danger)-u.heading)>0)u.sign=-u.sign;
    u.panic=2.4;
   }
   u.panic-=dt;
   const ds=(u.panic>0?4.2:u.pace)*dt;
   u.route=(u.route+ds*u.sign+83.2)%83.2;u.phase+=ds*3.9;
   this.locate(u);
  }
  for(const c of this.cars){
   const lane=c.lane+(c.axis?-1:1)*1.56*c.dir;
   const stop=Math.ceil((c.pos+8.6)/30)*30-8.6;
   let gap=lightState(g.time,c.axis)==='go'?Infinity:stop-c.pos;
   // Leave the intersection free while a rescue or fight is underway.
   const test=(o,r)=>{
    const side=c.axis?o.z:o.x,forward=c.dir*(c.axis?o.x:o.z)-c.pos;
    if(o.y<2&&abs(lane-side)<r&&forward>0)gap=min(gap,forward-r-2.5);
   };
   test(hero,1.7);
   if(!g.done&&!g.roof&&!g.site.vehicle)test(g.site,6.5);
   for(const e of g.enemies)test(e,1.55);
   if(g.wreck)test(g.wreck,2.4);
   for(const other of this.cars){
    if(c.axis===other.axis)continue;
    const dx=(other.x-c.x)*c.dir,dz=(other.z-c.z)*c.dir;
    const ahead=c.axis?dx:dz,across=c.axis?dz:dx;
    if(ahead>2&&ahead<8&&abs(across)<3.7)gap=min(gap,ahead-4);
   }
   const want=min(c.cruise,sqrt(10*max(0,gap)));
   c.v+=clip(want-c.v,-13*dt,4*dt);
   c.braking=want<c.cruise*.6;
   c.pos+=min(max(0,gap),c.v*dt);
   if(c.pos>130)c.pos=-130;
   this.position(c);
  }
 }
}
