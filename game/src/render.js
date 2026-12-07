// All artwork is painted here: a miniature night stadium with no image or font assets.
import { VIEW, PITCH as F, COLORS as C } from './config.js';
import { createRandom } from './random.js';

export function createRenderer(canvas) {
  const c = canvas.getContext('2d');
  const rand = createRandom(91);
  const crowd = Array.from({length: 390}, () => ({ x: 52+rand()*1176, y: 102+rand()*44, v: rand() }));
  function resize() { canvas.width = innerWidth*devicePixelRatio; canvas.height = innerHeight*devicePixelRatio; }
  resize(); window.addEventListener('resize',resize);
  function rect(x,y,w,h,fill,r=0) { c.fillStyle=fill; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill(); }
  function line(x,y,xx,yy,color,width=2) { c.strokeStyle=color; c.lineWidth=width; c.beginPath(); c.moveTo(x,y); c.lineTo(xx,yy); c.stroke(); }
  function circle(x,y,r,fill) { c.fillStyle=fill; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill(); }
  function text(s,x,y,size=16,color=C.cream,align='center',weight=700) { c.fillStyle=color; c.font=`${weight} ${size}px "Trebuchet MS", sans-serif`; c.textAlign=align; c.textBaseline='middle'; c.fillText(s,x,y); }
  function outline(x,y,w,h) { c.strokeStyle='#e8edcaac'; c.lineWidth=2; c.strokeRect(x,y,w,h); }
  function pitch(s) {
    const bg=c.createLinearGradient(0,0,0,800); bg.addColorStop(0,'#061c21'); bg.addColorStop(1,'#102c26'); rect(0,0,1280,800,bg);
    circle(1210,38,25,'#dce6cb'); circle(1220,31,24,'#061c21');
    text('M O O N L I G H T   D E R B Y',35,34,14,C.cream,'left');
    text('NIGHT LEAGUE  /  SIX-A-SIDE',35,57,10,C.muted,'left');
    for (const p of crowd) { const jump=s.goalTimer>0 ? Math.sin(s.elapsed*15+p.x)*4 : 0; rect(p.x,p.y+jump,3,5,p.v>.55 ? '#dfb85b' : '#48a69c',1); }
    rect(62,154,1156,568,'#071b19',18); rect(81,169,1118,550,'#36765a',6);
    for(let i=0;i<12;i++) rect(F.left+i*90,F.top,90,520,i%2 ? '#1a5944' : '#24694d');
    const light=c.createRadialGradient(640,390,50,640,440,660); light.addColorStop(0,'#73ae722b'); light.addColorStop(1,'#001a2080'); rect(F.left,F.top,1080,520,light);
    // A few grass dashes establish scale without noisy texture.
    c.fillStyle='#b3cc8a10'; for(let i=0;i<180;i++) { const x=112+(i*137)%1058,y=194+(i*79)%498; c.fillRect(x,y,4,1); }
    outline(100,184,1080,520); line(640,184,640,704,'#e8edcaac');
    c.strokeStyle='#e8edcaac'; c.lineWidth=2; c.beginPath(); c.arc(640,444,76,0,Math.PI*2); c.stroke(); circle(640,444,4,C.cream);
    for(const side of [0,1]) {
      const x=side ? 1018 : 100; outline(x,296,162,296); outline(side ? 1126 : 100,366,54,156);
      circle(side ? 1065 : 215,444,3,C.cream);
      c.beginPath(); c.arc(side ? 1065 : 215,444,74,side ? Math.PI*.7 : -Math.PI*.3,side ? Math.PI*1.3 : Math.PI*.3); c.stroke();
      // Recessed nets extend beyond the touchlines; cream front posts remain crisp.
      const gx=side ? 1180 : 60; rect(gx,378,40,132,'#91d7c223');
      for(let xx=gx;xx<=gx+40;xx+=8) line(xx,378,xx,510,'#d8ecd04a',1);
      for(let yy=378;yy<=510;yy+=11) line(gx,yy,gx+40,yy,'#d8ecd04a',1);
      line(gx,378,gx+40,378,C.cream,4); line(gx,510,gx+40,510,C.cream,4);
      line(side ? 1220 : 60,378,side ? 1220 : 60,510,'#c4ddbc',3);
      circle(side ? 1180 : 100,378,4,C.cream); circle(side ? 1180 : 100,510,4,C.cream);
    }
    // Corner quadrants and little flags.
    for(const x of [100,1180]) for(const y of [184,704]) {
      c.save(); c.beginPath(); c.rect(100,184,1080,520); c.clip(); c.beginPath(); c.arc(x,y,15,0,Math.PI*2); c.stroke(); c.restore();
      line(x,y,x,y-16,C.cream,2); c.fillStyle=C.amber; c.beginPath(); c.moveTo(x,y-16); c.lineTo(x+12,y-11); c.lineTo(x,y-7); c.fill();
    }
    for(const x of [69,1211]) {
      const glow=c.createRadialGradient(x,170,2,x,170,220); glow.addColorStop(0,'#ffffcc35'); glow.addColorStop(1,'#ffffcc00'); rect(x-220,0,440,400,glow);
      rect(x-24,151,48,9,'#e6edcf',3); for(let j=0;j<5;j++) circle(x-18+j*9,155,2,'#fffde9');
    }
    text('AMBER  →',190,687,10,'#eec66a80'); text('←  TEAL',1090,687,10,'#69d5c380');
  }
  function player(p,index,s) {
    const selected=index===s.controlled;
    c.save(); c.translate(p.x,p.y);
    c.fillStyle='#031e1a80'; c.beginPath(); c.ellipse(4,10,15,7,0,0,Math.PI*2); c.fill();
    if(selected) { c.strokeStyle=C.amber; c.lineWidth=2; c.beginPath(); c.ellipse(0,5,21,13,0,0,Math.PI*2); c.stroke();
      c.fillStyle=C.amber; c.beginPath(); c.moveTo(0,-32); c.lineTo(-6,-41); c.lineTo(6,-41); c.fill();
      rect(-17,23,34,4,'#071e1c',2); rect(-17,23,34*p.stamina,4,C.amber,2);
    }
    const stride=Math.sin(s.elapsed*11+index)*3;
    line(-5,8,-7+stride,18,'#071b22',5); line(5,8,7-stride,17,'#071b22',5);
    line(-10,-6,-15,-1,p.team ? '#48cbbb' : '#eaa740',5); line(10,-6,15,0,p.team ? '#48cbbb' : '#eaa740',5);
    rect(-11,-13,22,24,'#061f24',6); rect(-10,-13,20,19,p.keeper ? '#e9edcf' : p.team ? C.teal : C.amber,5);
    rect(-10,-4,20,3,p.team ? '#126d68' : '#bb7b30');
    circle(0,-19,7,'#dfae80'); c.beginPath(); c.fillStyle='#163029'; c.arc(0,-21,7,Math.PI,Math.PI*2); c.fill();
    text(String(p.number),0,-3,10,p.keeper ? '#193b31' : '#08312c');
    c.restore();
  }
  function ball(s) {
    const b=s.ball;
    // A connected taper reads as movement even in a small contact-sheet thumbnail.
    for(let i=b.trail.length-1;i>0;i--) {
      const p=b.trail[i], q=b.trail[i-1], alpha=(1-i/b.trail.length)*.48;
      line(p.x,p.y-p.z,q.x,q.y-q.z,`rgba(255,234,158,${alpha})`,Math.max(1,13-i*.65));
    }
    c.fillStyle='#001e1c88'; c.beginPath(); c.ellipse(b.x+4,b.y+6,10,5,0,0,Math.PI*2); c.fill();
    const y=b.y-b.z;
    circle(b.x,y,12,'#082d2a'); circle(b.x,y,9,C.cream); circle(b.x,y,3,'#173c37');
    for(let i=0;i<5;i++) { const a=i*Math.PI*2/5+s.elapsed; circle(b.x+Math.cos(a)*6,y+Math.sin(a)*6,1.8,'#173c37'); }
    if(s.kickFlash>0) for(let i=0;i<7;i++) { const a=i*Math.PI*2/7; line(b.x+Math.cos(a)*16,y+Math.sin(a)*16,b.x+Math.cos(a)*27,y+Math.sin(a)*27,'#ffe5a7',2); }
  }
  function hud(s,screen) {
    rect(364,17,552,76,'#051916',14); rect(367,20,5,70,C.amber,2); rect(908,20,5,70,C.teal,2);
    text('AMBER',447,45,20,C.amber); text(`${s.score[0]}  –  ${s.score[1]}`,640,43,34); text('TEAL',835,45,20,C.teal);
    const time=Math.ceil(s.remaining); const clock=`${Math.floor(time/60).toString().padStart(2,'0')}:${(time%60).toString().padStart(2,'0')}`;
    rect(563,62,154,25,'#24473b',6);
    text(`${screen==='over' ? 'FT' : 'MATCH'}  ·  ${clock}`,640,75,17,C.cream);
    text('YOU',447,74,10,C.muted); text('CPU',835,74,10,C.muted);
    text('MOVE  WASD / ↑↓←→     SPRINT  SHIFT     SWITCH  SPACE / CLICK',65,756,13,C.muted,'left');
    rect(945,735,137,44,'#234940',9); text('X  PASS',1013,757,14,C.cream);
    rect(1094,735,137,44,C.amber,9); text('Z  SHOOT',1162,757,14,C.ink);
  }
  function title() {
    // The center ball and both goals remain unobscured by the title lettering.
    const shade=c.createRadialGradient(640,315,20,640,320,350); shade.addColorStop(0,'#05201ceb'); shade.addColorStop(1,'#05201c00'); rect(100,184,1080,520,shade);
    text('A TINY ARCADE SOCCER MATCH',640,230,12,C.amber);
    c.save(); c.shadowColor='#031511'; c.shadowBlur=18; c.shadowOffsetY=5;
    text('MOONLIGHT',640,291,65,C.cream); text('D E R B Y',640,354,61,C.amber); c.restore();
    text('Two teams. Two minutes. Own the night.',640,403,16,C.cream, 'center',400);
    rect(458,604,364,54,C.amber,27); text('ENTER / CLICK TO KICK OFF',640,631,16,C.ink);
    text('PASS INTO SPACE.  MAKE YOUR MOMENT.',640,577,11,C.cream);
  }
  function result(s) {
    rect(386,248,508,342,'#071f1ded',20);
    text('THE NIGHT IS YOURS',640,283,12,C.amber);
    text('FULL TIME',640,329,43);
    text(`${s.score[0]}  –  ${s.score[1]}`,640,395,70,C.cream);
    text(s.score[0]===s.score[1] ? 'HONOURS EVEN' : s.score[0]>s.score[1] ? 'AMBER WINS' : 'TEAL WINS',640,455,27,s.score[0]>=s.score[1] ? C.amber : C.teal);
    text(`SHOTS  ${s.shots[0]} : ${s.shots[1]}     •     PASSES  ${s.passes}`,640,499,13,C.muted);
    line(425,522,855,522,'#497062',1); text('PRESS R  /  ANOTHER NIGHT, ANOTHER DERBY',640,554,13,C.cream);
  }
  function draw(s,screen) {
    c.setTransform(1,0,0,1,0,0); c.fillStyle='#061b1b'; c.fillRect(0,0,canvas.width,canvas.height);
    const scale=Math.min(canvas.width/VIEW.w,canvas.height/VIEW.h); c.setTransform(scale,0,0,scale,(canvas.width-1280*scale)/2,(canvas.height-800*scale)/2);
    pitch(s);
    [...s.players.keys()].sort((a,b)=>s.players[a].y-s.players[b].y).forEach(i=>player(s.players[i],i,s)); ball(s);
    for(const p of s.particles) { c.save(); c.translate(p.x,p.y); c.rotate(p.life*4); rect(-3,-2,6,4,p.team ? C.teal : C.amber); c.restore(); }
    hud(s,screen);
    if(screen==='title') { title(); ball(s); }
    if(screen==='goal') {
      rect(367,236,546,160,'#072622ed',18); text('GOAL!',640,294,70,C.amber); text(`${s.goalTeam===0 ? 'AMBER' : 'TEAL'}  /  LIGHT UP THE NIGHT`,640,362,19,C.cream);
    }
    if(screen==='over') result(s);
    if(screen==='paused') { rect(438,290,404,150,'#071f1df5',18); text('TIME OUT',640,337,40); text('P / ESC TO RESUME',640,397,15,C.amber); }
  }
  return { draw };
}
