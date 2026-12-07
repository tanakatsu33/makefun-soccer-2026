// Authored deterministic snapshots use the same state, pitch and renderer as live play.
export function stageShot(name, world) {
  world.reset();
  const s=world.state;
  if(name==='start') return 'title';
  const positions=[[120,444],[405,303],[387,580],[728,256],[695,610],[972,420],[1162,457],[1045,346],[1017,535],[838,314],[851,583],[910,486]];
  s.players.forEach((p,i)=>{ p.x=positions[i][0]; p.y=positions[i][1]; });
  s.controlled=5; s.elapsed=53.2; s.remaining=67; s.score=[1,0]; s.shots=[5,2]; s.passes=8;
  const b=s.ball;
  Object.assign(b,{x:1004,y:427,vx:660,vy:40,z:9,vz:120,owner:-1});
  b.trail=Array.from({length:18},(_,i)=>({x:1004-i*5,y:427-i*.35,z:9-i*.4}));
  s.players[5].dx=1; s.players[5].dy=.06; s.players[5].stamina=.68; s.kickFlash=.15;
  if(name==='goal') {
    world.celebrate(0); s.elapsed=70; s.remaining=50;
    Object.assign(b,{x:1197,y:465,z:0,vx:0,vy:0,trail:[]});
    s.players[5].x=1105; s.players[5].y=493;
    for(let i=0;i<42;i++) world.step(1/120,{x:0,y:0,sprint:false});
    return 'goal';
  }
  if(name==='over') {
    s.score=[3,1]; s.remaining=0; s.shots=[11,6]; s.passes=19; s.kickFlash=0;
    Object.assign(b,{x:984,y:620,z:0,vx:0,vy:0,vz:0,trail:[]});
    return 'over';
  }
  return 'play';
}
