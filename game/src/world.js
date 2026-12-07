// Soccer simulation only: possession, travel, support runs, keepers and scoring.
import { PITCH as F, MATCH_SECONDS, clamp, distance } from './config.js';

export function createWorld(random) {
  const state = { players: [], ball: {}, score: [0, 0], remaining: MATCH_SECONDS, elapsed: 0, controlled: 5, goalTeam: 0, goalTimer: 0, particles: [], shots: [0, 0], passes: 0, kickFlash: 0 };
  const formation = [[32,260],[220,132],[220,388],[390,115],[390,405],[490,260]];
  for (let team = 0; team < 2; team++) formation.forEach(([x,y], i) => {
    state.players.push({ team, keeper: i === 0, number: [1,3,4,7,8,9][i], x: 0, y: 0, homeX: team ? F.right-x : F.left+x, homeY: F.top+y, dx: team ? -1 : 1, dy: 0, stamina: 1, cooldown: 0 });
  });
  function kickoff(team = 0) {
    for (const p of state.players) { p.x = p.homeX; p.y = p.homeY; p.cooldown = 0.2; }
    Object.assign(state.ball, { x: 640, y: F.cy, vx: 0, vy: 0, z: 0, vz: 0, owner: -1, lock: 0.3, trail: [] });
    state.players[team * 6 + 5].x = team ? 664 : 616;
    state.controlled = 5;
  }
  function reset() {
    state.score = [0,0]; state.remaining = MATCH_SECONDS; state.elapsed = 0;
    state.shots = [0,0]; state.passes = 0; state.particles = []; state.goalTimer = 0;
    state.players.forEach(p => p.stamina = 1); kickoff();
  }
  function switchPlayer(action = {}) {
    const target = Number.isFinite(action.x) && action.y < 730 ? action : state.ball;
    state.controlled = state.players.reduce((best,p,i) => p.team === 0 && !p.keeper && distance(p,target) < distance(state.players[best],target) ? i : best, 1);
  }
  function kick(index, type, aim) {
    const b = state.ball, p = state.players[index];
    if (b.owner !== index) return false;
    let tx = p.team ? F.left-30 : F.right+30, ty = F.cy;
    let speed = 690;
    if (type === 'pass') {
      const mates = state.players.filter(q => q.team === p.team && q !== p && !q.keeper);
      mates.sort((a,c) => (distance(a,p) - (a.x-p.x)*(p.team ? -0.7 : 0.7)) - (distance(c,p) - (c.x-p.x)*(p.team ? -0.7 : 0.7)));
      const mate = mates[0]; tx = mate.x; ty = mate.y; speed = 420;
      if (p.team === 0) { state.passes++; state.controlled = state.players.indexOf(mate); }
    } else {
      if (aim && Math.abs(aim.y) > 0.1) ty += aim.y * 96;
      else ty += (p.y < F.cy ? 27 : -27);
      state.shots[p.team]++;
    }
    const d = Math.hypot(tx-b.x,ty-b.y) || 1;
    b.vx = (tx-b.x)/d*speed; b.vy = (ty-b.y)/d*speed;
    b.vz = type === 'pass' ? 38 : 170; b.owner = -1; b.lock = 0.18;
    p.cooldown = 0.35; state.kickFlash = 0.23;
    return true;
  }
  function move(p, tx, ty, speed, dt) {
    const d = Math.hypot(tx-p.x,ty-p.y);
    if (d > 2) { p.dx = (tx-p.x)/d; p.dy = (ty-p.y)/d; p.x += p.dx*Math.min(speed*dt,d); p.y += p.dy*Math.min(speed*dt,d); }
  }
  function celebrate(team) {
    state.score[team]++; state.goalTeam = team; state.goalTimer = 2;
    state.ball.owner = -1;
    for (let i = 0; i < 100; i++) state.particles.push({ x: team ? F.left : F.right, y: F.cy, vx: (random()-.5)*450, vy: (random()-.6)*420, life: 1.5+random(), team });
  }
  function step(dt, input, actions = []) {
    const b = state.ball;
    let event = '';
    state.elapsed += dt; state.kickFlash = Math.max(0,state.kickFlash-dt);
    for (const q of state.particles) { q.x += q.vx*dt; q.y += q.vy*dt; q.vy += 150*dt; q.life -= dt; }
    state.particles = state.particles.filter(q => q.life > 0);
    if (state.goalTimer > 0) {
      state.goalTimer -= dt;
      if (state.goalTimer <= 0) kickoff(1-state.goalTeam);
      return event;
    }
    state.remaining = Math.max(0,state.remaining-dt);
    if (!state.remaining) return 'over';
    for (const action of actions) {
      if (action.type === 'switch') switchPlayer(action);
      if ((action.type === 'pass' || action.type === 'shoot') && kick(state.controlled,action.type,input)) event = 'kick';
    }
    const chasers = [0,1].map(team => state.players.reduce((best,p,i) => p.team === team && !p.keeper && (best < 0 || distance(p,b)<distance(state.players[best],b)) ? i : best,-1));
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i]; p.cooldown = Math.max(0,p.cooldown-dt);
      if (p.keeper) {
        move(p,p.team ? F.right-17 : F.left+17,clamp(b.y,F.cy-57,F.cy+57),170,dt);
        if (b.owner === i) { kick(i,'pass'); event = 'kick'; }
      } else if (i === state.controlled) {
        const running = input.sprint && p.stamina > .08 && Math.hypot(input.x,input.y) > 0;
        p.stamina = clamp(p.stamina + dt*(running ? -.24 : .14),0,1);
        if (input.x || input.y) move(p,p.x+input.x*100,p.y+input.y*100,running ? 252 : 183,dt);
      } else if (b.owner === i) {
        move(p,p.team ? F.left : F.right,F.cy,157,dt);
        if (Math.abs(p.x-(p.team ? F.left : F.right)) < 290 && p.cooldown === 0) { kick(i,'shoot'); event = 'kick'; }
      } else if (chasers[p.team] === i && (b.owner < 0 || state.players[b.owner].team !== p.team)) {
        move(p,b.x + b.vx*.12,b.y+b.vy*.12,p.team ? 157 : 172,dt);
      } else {
        const push = (b.x-640)*.38;
        let tx = clamp(p.homeX+push,F.left+85,F.right-85);
        let ty = clamp(p.homeY+(b.y-F.cy)*.17,F.top+35,F.bottom-35);
        // Keep passing outlets wide of the carrier rather than converging on one lane.
        if (b.owner >= 0 && state.players[b.owner].team === p.team) {
          const carrier = state.players[b.owner];
          if (Math.abs(ty-carrier.y)<75) ty += p.homeY<F.cy ? -90 : 90;
          if (distance(p,carrier)<90) tx += p.team ? -65 : 65;
        }
        move(p,clamp(tx,F.left+35,F.right-35),clamp(ty,F.top+35,F.bottom-35),120,dt);
      }
      p.x = clamp(p.x,F.left+12,F.right-12); p.y = clamp(p.y,F.top+12,F.bottom-12);
    }
    // Resolve overlap symmetrically so players cannot form a single unreadable stack.
    for (let i = 0; i < state.players.length; i++) for (let j = i+1; j < state.players.length; j++) {
      const p = state.players[i], q = state.players[j], d = distance(p,q);
      if (d < 27 && d > .001) { const k = (27-d)/d*.5, x = (q.x-p.x)*k, y = (q.y-p.y)*k; p.x -= x; p.y -= y; q.x += x; q.y += y; }
    }
    b.lock = Math.max(0,b.lock-dt);
    if (b.owner >= 0) {
      const p = state.players[b.owner]; b.x = p.x+p.dx*19; b.y = p.y+p.dy*19; b.vx = 0; b.vy = 0; b.z = 0;
      const tackler = state.players.findIndex(q => q.team !== p.team && (distance(q,b)<24 || distance(q,p)<29) && q.cooldown === 0);
      if (tackler >= 0 && !b.lock) { b.owner = tackler; b.lock = .4; p.cooldown = .6; }
    } else {
      b.x += b.vx*dt; b.y += b.vy*dt;
      b.vx *= Math.exp(-.65*dt); b.vy *= Math.exp(-.65*dt);
      b.z = Math.max(0,b.z+b.vz*dt); b.vz -= 500*dt;
      if (!b.z && b.vz < 0) b.vz = Math.abs(b.vz) < 12 ? 0 : b.vz * -.3;
      if (!b.lock && b.z < 22) {
        const index = state.players.findIndex(p => distance(p,b) < (p.keeper ? 27 : 22) && p.cooldown === 0);
        if (index >= 0) { b.owner = index; b.lock = .25; }
      }
    }
    if (b.y < F.top+7 || b.y > F.bottom-7) { b.y = clamp(b.y,F.top+7,F.bottom-7); b.vy *= -.8; }
    if (b.x < F.left || b.x > F.right) {
      if (Math.abs(b.y-F.cy) < F.goalHalf-5 && b.z < 65) { celebrate(b.x > F.right ? 0 : 1); return 'goal'; }
      b.x = clamp(b.x,F.left+1,F.right-1); b.vx *= -.8;
    }
    b.trail.unshift({ x:b.x, y:b.y, z:b.z }); if (b.trail.length > 18) b.trail.pop();
    return event;
  }
  reset();
  return { state, reset, kickoff, step, kick, switchPlayer, celebrate };
}
