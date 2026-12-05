import {createWorld,step,resetWorld,LENGTH} from './world.js';
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d');
const world=createWorld(),input={left:false,right:false,jump:false};
let mode='start',last=0,acc=0,camera=0,sound=false,audio,frame=0;
const C={ink:'#254c42',sky:'#91cfdc',cloud:'#f6f5de',grass:'#6ba35d',edge:'#365f43',earth:'#cb9d68',earthDark:'#b28251',yellow:'#f7d360',white:'#fff9e7'};
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
function cloud(x,y,s=1){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);for(const [a,b,w,h]of [[0,12,62,14],[9,3,19,22],[27,0,21,24],[46,9,23,17]])rect(a,b,w,h,C.cloud);rect(8,26,52,3,'#c1e2d9');ctx.restore();}
function hill(x,y,w,h,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-h*.24);ctx.lineTo(x+w*.13,y-h*.24);ctx.lineTo(x+w*.13,y-h*.65);ctx.lineTo(x+w*.29,y-h*.65);ctx.lineTo(x+w*.29,y-h*.88);ctx.lineTo(x+w*.42,y-h*.88);ctx.lineTo(x+w*.42,y-h);ctx.lineTo(x+w*.62,y-h);ctx.lineTo(x+w*.62,y-h*.88);ctx.lineTo(x+w*.76,y-h*.88);ctx.lineTo(x+w*.76,y-h*.58);ctx.lineTo(x+w*.9,y-h*.58);ctx.lineTo(x+w*.9,y-h*.25);ctx.lineTo(x+w,y-h*.25);ctx.lineTo(x+w,y);ctx.fill();}
function bush(x,y){rect(x+5,y-12,44,12,'#5f9561');rect(x+12,y-20,14,15,'#5f9561');rect(x+26,y-25,15,18,'#5f9561');rect(x+15,y-12,3,5,'#355c44');rect(x+32,y-12,3,5,'#355c44');}
function daisy(context,x,y,scale=1){context.save();context.translate(Math.round(x),Math.round(y));context.scale(scale,scale);context.fillStyle='#3f794a';context.fillRect(-1,0,3,26);context.fillRect(2,14,8,4);context.fillRect(7,10,5,5);context.fillRect(-9,9,8,4);context.fillRect(-12,6,5,5);for(let i=0;i<8;i++){context.save();context.rotate(i*Math.PI/4);context.fillStyle='#d2dfc6';context.fillRect(-4,-18,9,12);context.fillStyle='#fffdf0';context.fillRect(-4,-20,8,12);context.fillRect(-2,-22,4,3);context.restore();}context.fillStyle='#c68b34';context.fillRect(-6,-6,13,13);context.fillStyle='#f8d65f';context.fillRect(-6,-7,12,12);context.fillStyle='#ffe898';context.fillRect(-3,-5,4,3);context.restore();}
function player(p){if(world.invulnerable>0&&Math.floor(frame/6)%2)return;ctx.save();ctx.translate(Math.round(p.x-camera+8),Math.round(p.y));ctx.scale(p.face,1);const walk=p.grounded&&p.vx?Math.sin(world.time*18)*2:0;rect(-7,0,14,5,'#d76b4a');rect(-9,4,19,4,'#b9573d');rect(-6,8,12,8,'#f3cc98');rect(-8,8,4,7,'#76513d');rect(3,9,2,3,C.ink);rect(5,12,4,3,'#f3cc98');rect(-6,16,12,6,'#3d7163');rect(-3,15,3,5,'#f2c75a');rect(-8,17,3,5,'#f3cc98');rect(-6,21,5,3+walk,'#294c47');rect(2,21,6,3-walk,'#294c47');ctx.restore();}
function draw(){
  const W=canvas.width,H=canvas.height;ctx.imageSmoothingEnabled=false;rect(0,0,W,H,C.sky);
  rect(0,210,W,120,'#abd4c7');
  for(let i=-1;i<12;i++){const x=i*240-camera*.15;hill(x,276,180,88+(i%3)*19,'#82b6a0');hill(x+125,290,140,60,'#93bda3');}
  for(let i=-1;i<22;i++)cloud(i*195-camera*.25,40+(i%3)*24,.7+(i%2)*.25);
  for(let i=-1;i<28;i++){const x=i*174-camera*.48;hill(x,330,124,52,'#79a97a');}
  for(let i=0;i<26;i++)bush(i*177+110-camera,330);
  for(const b of world.platforms){const x=b.x-camera;if(x+b.w<0||x>W)continue;
    if(!b.kind){rect(x,b.y,b.w,b.h,C.earth);rect(x,b.y,b.w,5,C.edge);rect(x,b.y,b.w,3,'#c0d57b');rect(x,b.y+5,b.w,7,C.grass);for(let a=0;a<b.w;a+=16){rect(x+a,b.y+10,5,4,C.grass);rect(x+a+3,b.y+22,3,3,C.earthDark);rect(x+a+11,b.y+43,4,3,C.earthDark);}}
    else if(b.kind==='brick'){rect(x,b.y,b.w,b.h,'#8d6745');for(let a=0;a<b.w;a+=32){rect(x+a+1,b.y+1,30,17,'#d6aa72');rect(x+a+3,b.y+2,26,2,'#eed095');rect(x+a+2,b.y+10,28,1,'#b98755');rect(x+a+15,b.y+1,1,9,'#b98755');}if(b.x===520||b.x===1560||b.x===2690){rect(x+33,b.y+1,30,18,'#e9c663');ctx.font='bold 13px monospace';ctx.fillStyle='#92723f';ctx.fillText('✦',Math.round(x+42),b.y+14);}}
    else{rect(x,b.y,b.w,b.h,C.edge);rect(x+3,b.y+3,b.w-6,b.h-3,'#719867');rect(x+5,b.y+4,b.w-10,4,'#a4bd7b');rect(x+b.w-8,b.y+6,4,b.h-6,'#56794e');for(let a=12;a<b.h;a+=17)rect(x+8,b.y+a,3,5,'#94ad70');}
  }
  // A small trail sign and a midway flag, both part of the landscape.
  rect(177-camera,287,4,43,'#8c704d');rect(163-camera,280,44,19,'#e7c88d');ctx.font='11px monospace';ctx.fillStyle='#42614a';ctx.fillText('→',175-camera,294);
  rect(2375-camera,271,3,59,'#5e7851');rect(2378-camera,272,25,16,world.checkpoint>60?'#f3cf65':'#edeee0');
  for(const c of world.coins){if(c.taken)continue;const x=c.x-camera,y=c.y+Math.sin(world.time*3+c.x)*2;rect(x+3,y,7,16,'#b88c37');rect(x+1,y+2,10,12,'#ffe179');rect(x+4,y+3,3,10,'#e5b54a');rect(x+2,y+3,2,5,'#fff2bd');}
  for(const e of world.enemies){if(!e.alive)continue;const x=e.x-camera,y=e.y;rect(x+3,y,16,5,'#b56e56');rect(x,y+5,22,10,'#cb8464');rect(x+3,y+9,16,8,'#f1d0a0');rect(x+5,y+8,3,4,C.ink);rect(x+14,y+8,3,4,C.ink);rect(x+2,y+16,7,3,C.ink);rect(x+14,y+16,7,3,C.ink);}
  for(let i=0;i<35;i++){const x=i*127+44;const ground=world.platforms.find(b=>!b.kind&&x>b.x&&x<b.x+b.w);if(ground){rect(x-camera,324,2,6,'#3c7750');rect(x-camera-2,321,6,4,i%3===0?'#f6e3ac':'#c1d779');}}
  const fx=world.flower.x-camera+15;rect(fx-29,327,60,3,'#5b9558');daisy(ctx,fx,294+Math.sin(world.time*2)*1.5,1);
  for(let i=0;i<4;i++){const a=world.time*.8+i*Math.PI/2;rect(fx+Math.cos(a)*28,288+Math.sin(a)*25,2,2,'#fff7c3');}
  player(world.player);
  if(mode==='won'){for(let i=0;i<30;i++){const x=(i*83+world.time*13)%W,y=(i*41+world.time*24)%360;rect(x,y,3,4,['#f9e8a0','#faf8de','#b9ce93'][i%3]);}}
}
function tone(freq,duration=.09,type='sine',delay=0){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+duration);}catch{sound=false;}}
function effects(){for(const event of world.events){if(event==='coin'){tone(880);tone(1320,.12,'sine',.06);}if(event==='jump')tone(390,.08,'triangle');if(event==='hurt')tone(150,.2,'triangle');if(event==='stomp')tone(230,.08,'square');if(event==='win')[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',i*.15));}world.events.length=0;}
function clearInput(){input.left=input.right=input.jump=false;}
function panels(){ $('start-panel').hidden=mode!=='start';$('pause-panel').hidden=mode!=='paused';$('win-panel').hidden=mode!=='won';$('hint').hidden=mode!=='playing'||world.player.x>300;$('pause').textContent=mode==='paused'?'▶':'Ⅱ';$('pause').setAttribute('aria-label',mode==='paused'?'Continuar juego':'Pausar juego');}
function start(){resetWorld(world);mode='playing';clearInput();camera=0;acc=0;panels();$('status').textContent='Encuentra la margarita';if(audio)audio.resume();}
function pause(){if(mode==='playing'){mode='paused';clearInput();panels();$('resume').focus();}else if(mode==='paused'){mode='playing';acc=0;panels();}}
$('start').onclick=start;$('replay').onclick=start;$('restart').onclick=start;$('resume').onclick=pause;$('pause').onclick=pause;
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=`Sonido: ${sound?'sí':'no'}`;$('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',sound?'Desactivar sonido':'Activar sonido');if(sound){tone(659);audio?.resume();}};
const keyMap={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'jump',w:'jump',W:'jump',' ':'jump'};
const heldKeys=new Set(),heldPointers=new Map();
function syncInput(){for(const control of ['left','right','jump'])input[control]=[...heldKeys].some(k=>keyMap[k]===control)||[...heldPointers.values()].includes(control);}
window.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='p'||e.key==='P'){if(!e.repeat)pause();return;}if(!keyMap[e.key])return;if(e.target instanceof HTMLButtonElement&&(mode!=='playing'||e.key===' '))return;e.preventDefault();heldKeys.add(e.key);syncInput();});
window.addEventListener('keyup',e=>{heldKeys.delete(e.key);syncInput();});
for(const b of document.querySelectorAll('[data-control]')){b.addEventListener('pointerdown',e=>{e.preventDefault();if(mode!=='playing')return;b.setPointerCapture(e.pointerId);heldPointers.set(e.pointerId,b.dataset.control);syncInput();});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>{heldPointers.delete(e.pointerId);syncInput();});}
function blur(){heldKeys.clear();heldPointers.clear();clearInput();if(mode==='playing')pause();}
window.addEventListener('blur',blur);document.addEventListener('visibilitychange',()=>{if(document.hidden)blur();});
function resize(){const r=$('screen').getBoundingClientRect();canvas.width=Math.round(360*r.width/r.height);canvas.height=360;ctx.imageSmoothingEnabled=false;}
new ResizeObserver(resize).observe($('screen'));resize();
const rc=$('reward').getContext('2d');rc.imageSmoothingEnabled=false;daisy(rc,60,53,1.8);
function loop(t){const elapsed=Math.min((t-last)/1000||0,.1);last=t;frame++;
  if(mode==='playing'){acc+=elapsed;while(acc>=1/120){step(world,input,1/120);acc-=1/120;}effects();$('score').textContent=String(world.score).padStart(2,'0');if(world.won){mode='won';clearInput();panels();$('status').textContent='Llegaste a la margarita';$('replay').focus();}else{camera=Math.max(0,Math.min(LENGTH-canvas.width,world.player.x-canvas.width*.34));$('hint').hidden=world.player.x>300;$('status').textContent=world.checkpoint>60?'Punto de regreso guardado':world.deaths?'Otro intento, la flor te espera':'Encuentra la margarita';}}
  draw();requestAnimationFrame(loop);
}
panels();requestAnimationFrame(loop);
