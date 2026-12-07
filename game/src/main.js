// Boot, fixed-step timing, match screens and original synthesized sound.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params=new URLSearchParams(location.search);
const canvas=document.getElementById('game');
const status=document.getElementById('status');
const world=createWorld(createRandom(Number(params.get('seed') || 1)));
const renderer=createRenderer(canvas);
let audio;
function sound(event) {
  if(!audio) return;
  const now=audio.currentTime;
  const notes=event==='kick' ? [[95,0,.1]] : event==='goal' ? [[1100,0,.14],[1400,.15,.2],[330,.3,.2],[440,.4,.2],[554,.5,.3],[660,.6,.4]] : [[1500,0,.18],[1500,.25,.18],[1300,.5,.55]];
  for(const [hz,delay,duration] of notes) {
    const o=audio.createOscillator(),g=audio.createGain(); o.type=event==='kick' ? 'sine' : 'triangle';
    o.frequency.setValueAtTime(hz,now+delay); o.frequency.exponentialRampToValueAtTime(hz*(event==='kick' ? .3 : .95),now+delay+duration);
    g.gain.setValueAtTime(.0001,now+delay); g.gain.exponentialRampToValueAtTime(.12,now+delay+.008); g.gain.exponentialRampToValueAtTime(.0001,now+delay+duration);
    o.connect(g).connect(audio.destination); o.start(now+delay); o.stop(now+delay+duration+.02);
  }
}
function unlockAudio() {
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { /* Silent play remains available. */ }
}
if(params.has('shot')) {
  const screen=stageShot(params.get('shot'),world);
  requestAnimationFrame(()=>{ renderer.draw(world.state,screen); window.__shotReady=true; });
} else {
  const input=createInput(canvas);
  let screen='title',last=performance.now(),accumulator=0,pending=[];
  function announce(message) { status.textContent=message; }
  function start() { unlockAudio(); world.reset(); screen='play'; accumulator=0; announce('Kickoff. Amber attacks right.'); }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden && screen==='play') screen='paused'; });
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator+=Math.min((now-last)/1000,.1); last=now;
    let actions=pending.concat(input.take()); pending=[];
    for(const a of actions) {
      if(a.type==='restart') { start(); actions=[]; break; }
      if(screen==='title') { start(); actions=[]; break; }
      if(a.type==='pause' && (screen==='play' || screen==='paused')) { screen=screen==='play' ? 'paused' : 'play'; actions=[]; break; }
    }
    if(screen==='play' || screen==='goal') {
      while(accumulator>=STEP) {
        const event=world.step(STEP,input.movement(),actions); actions=[]; accumulator-=STEP;
        if(event) sound(event);
        if(event==='goal') { screen='goal'; announce(`${world.state.goalTeam===0 ? 'Amber' : 'Teal'} scores!`); }
        if(screen==='goal' && world.state.goalTimer<=0) screen='play';
        if(event==='over') { screen='over'; announce(`Full time. Amber ${world.state.score[0]}, Teal ${world.state.score[1]}. Press R to restart.`); break; }
      }
      if(actions.length) pending=actions;
    } else accumulator=0;
    renderer.draw(world.state,screen);
  }
  announce('Moonlight Derby. Enter or click to kick off.'); requestAnimationFrame(frame);
}
