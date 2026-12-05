export const WIDTH=640, HEIGHT=360, LENGTH=4300;
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export function createWorld(){
  const platforms=[{x:0,y:330,w:1020,h:60},{x:1120,y:330,w:1090,h:60},{x:2320,y:330,w:880,h:60},{x:3300,y:330,w:1000,h:60},
    {x:360,y:254,w:96,h:20,kind:'brick'},{x:520,y:216,w:96,h:20,kind:'brick'},{x:700,y:282,w:48,h:48,kind:'stump'},
    {x:1350,y:260,w:128,h:20,kind:'brick'},{x:1560,y:210,w:96,h:20,kind:'brick'},{x:1780,y:282,w:48,h:48,kind:'stump'},
    {x:2490,y:268,w:96,h:20,kind:'brick'},{x:2690,y:220,w:96,h:20,kind:'brick'},{x:2890,y:270,w:96,h:20,kind:'brick'},
    {x:3510,y:282,w:64,h:48,kind:'stump'},{x:3574,y:250,w:64,h:80,kind:'stump'},{x:3638,y:218,w:64,h:112,kind:'stump'}];
  const coins=[];for(const [x,y,n] of [[240,286,3],[370,217,3],[530,180,3],[940,250,5],[1360,223,4],[1570,173,3],[2070,248,6],[2500,231,3],[2700,183,3],[2900,233,3],[3110,250,5],[3770,275,4]])for(let i=0;i<n;i++)coins.push({x:x+i*27,y,w:12,h:16,taken:false});
  return {player:{x:60,y:306,w:16,h:24,vx:0,vy:0,grounded:true,face:1},platforms,coins,enemies:[{x:820,y:312,w:22,h:18,min:780,max:940,dir:-1,alive:true},{x:1910,y:312,w:22,h:18,min:1850,max:2050,dir:1,alive:true},{x:3000,y:312,w:22,h:18,min:3000,max:3130,dir:1,alive:true}],flower:{x:4110,y:282,w:30,h:48},score:0,deaths:0,won:false,time:0,checkpoint:60,invulnerable:0,jumpHeld:false,coyote:.1,jumpBuffer:0,events:[]};
}
export function resetWorld(w){Object.assign(w,createWorld());}
function respawn(w){Object.assign(w.player,{x:w.checkpoint,y:275,vx:0,vy:0,grounded:false});w.deaths++;w.invulnerable=1.5;w.events.push('hurt');}
export function step(w,input,dt){
  if(w.won)return;dt=Math.min(dt,.035);w.time+=dt;w.invulnerable=Math.max(0,w.invulnerable-dt);const p=w.player;
  if(p.grounded)w.coyote=.1;else w.coyote=Math.max(0,w.coyote-dt);
  if(input.jump&&!w.jumpHeld)w.jumpBuffer=.12;else w.jumpBuffer=Math.max(0,w.jumpBuffer-dt);w.jumpHeld=!!input.jump;
  p.vx=((input.right?1:0)-(input.left?1:0))*178;if(p.vx)p.face=Math.sign(p.vx);
  if(w.jumpBuffer>0&&w.coyote>0){p.vy=-440;p.grounded=false;w.coyote=0;w.jumpBuffer=0;w.events.push('jump');}
  if(!input.jump&&p.vy< -180)p.vy+=1000*dt;
  p.vy=Math.min(650,p.vy+1080*dt);
  p.x=Math.max(0,Math.min(LENGTH-p.w,p.x+p.vx*dt));
  for(const b of w.platforms)if(overlap(p,b)){if(p.vx>0)p.x=b.x-p.w;else if(p.vx<0)p.x=b.x+b.w;}
  p.y+=p.vy*dt;p.grounded=false;
  for(const b of w.platforms)if(overlap(p,b)){if(p.vy>=0){p.y=b.y-p.h;p.grounded=true;p.vy=0;}else{p.y=b.y+b.h;p.vy=0;w.events.push('bump');}}
  for(const c of w.coins)if(!c.taken&&overlap(p,c)){c.taken=true;w.score++;w.events.push('coin');}
  for(const e of w.enemies){if(!e.alive)continue;e.x+=e.dir*37*dt;if(e.x<e.min||e.x>e.max)e.dir*=-1;if(overlap(p,e)){if(p.vy>0&&p.y+p.h<e.y+12){e.alive=false;p.vy=-290;w.events.push('stomp');}else if(!w.invulnerable){respawn(w);break;}}}
  if(p.grounded&&p.x>2330&&p.x<2450)w.checkpoint=2350;
  if(p.y>430)respawn(w);
  if(overlap(p,w.flower)){w.won=true;w.events.push('win');}
}
