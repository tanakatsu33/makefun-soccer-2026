// Development-only checks and unmodified browser screenshots; not loaded by the game.
import { createRequire } from 'node:module';
import { readFileSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createWorld } from '../game/src/world.js';
import { createRandom } from '../game/src/random.js';
const require = createRequire('/home/hatch/workspace/tools/playwright-local/package.json');
const { chromium } = require('playwright');
const idle={x:0,y:0,sprint:false};
const w=createWorld(createRandom(1));
w.state.ball.owner=5;
assert(w.kick(5,'pass')); assert.equal(w.state.passes,1); assert.notEqual(w.state.controlled,5);
w.reset();
Object.assign(w.state.ball,{x:1178,y:470,vx:600,owner:-1,lock:1});
assert.equal(w.step(1/120,idle),'goal'); assert.equal(w.state.score[0],1);
for(let i=0;i<242;i++) w.step(1/120,idle);
assert(w.state.goalTimer<=0); assert(w.state.ball.x>100 && w.state.ball.x<1180);
w.reset(); Object.assign(w.state.ball,{x:700,y:186,vy:-300,lock:1});
w.step(.02,idle); assert(w.state.ball.vy>0);
w.state.remaining=.001; assert.equal(w.step(1/120,idle),'over');
w.reset();
let ended=false;
for(let i=0;i<40000;i++) {
  if(w.step(1/120,idle)==='over') { ended=true; break; }
  assert(Number.isFinite(w.state.ball.x));
}
assert(ended,'A full match must end');
console.log('Physics: passes, goals, reset, edge bounce, final whistle and full match passed.');
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
const errors=[]; const external=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('request',r=>{ if(!r.url().startsWith('http://localhost:8080/') && !r.url().startsWith('data:')) external.push(r.url()); });
for(const shot of JSON.parse(readFileSync(new URL('../shots.json',import.meta.url)))) {
  await page.goto('http://localhost:8080/'+shot.query);
  await page.waitForFunction(()=>window.__shotReady===true);
  const file=new URL('../screenshots/'+shot.name,import.meta.url).pathname;
  await page.screenshot({path:file,type:'jpeg',quality:88});
  assert(statSync(file).size<=262144);
  console.log(shot.name,statSync(file).size,'bytes');
}
await page.goto('http://localhost:8080/');
await page.keyboard.press('Enter');
await page.waitForTimeout(250);
assert((await page.locator('#status').textContent()).includes('Kickoff'));
await page.keyboard.down('ArrowRight'); await page.keyboard.down('Shift');
await page.waitForTimeout(800); await page.keyboard.up('ArrowRight'); await page.keyboard.up('Shift');
await page.keyboard.press('KeyX'); await page.keyboard.press('Space'); await page.keyboard.press('KeyZ');
await page.mouse.click(1000,755); await page.mouse.click(1150,755);
await page.keyboard.press('KeyP'); await page.keyboard.press('KeyP');
await page.keyboard.press('KeyR');
assert.equal(errors.length,0,errors.join('\n')); assert.equal(external.length,0,external.join('\n'));
console.log('Browser: boot, keyboard, mouse, restart; zero JS errors and zero external requests.');
await browser.close();
