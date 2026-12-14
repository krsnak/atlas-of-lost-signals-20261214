// Pure game rules. Coordinates [x,y], no UI or browser dependencies.
export const SIZE=7, HOME=[0,3], TARGETS=[[1,0],[5,1],[5,5],[2,6]], LIMIT=28;
const stormPaths=[[[3,0],[3,1],[3,2],[3,3],[3,4],[3,5],[3,6],[3,5],[3,4],[3,3],[3,2],[3,1]],[[6,2],[5,2],[4,2],[4,3],[4,4],[5,4],[6,4],[6,3]]];
export const key=([x,y])=>x+','+y;
export const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
export const storms=turn=>stormPaths.map(p=>p[turn%p.length]);
export function initial(){return {phase:'ready',pos:[...HOME],energy:LIMIT,shield:2,turn:0,found:[],event:'ready',score:0};}
export function start(){return {...initial(),phase:'playing',event:'started'};}
const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export function move(s,d){
 if(s.phase!=='playing'||!Object.hasOwn(directions,d))return s;
 const [dx,dy]=directions[d],pos=[s.pos[0]+dx,s.pos[1]+dy];
 if(pos.some(n=>n<0||n>=SIZE))return {...s,event:'edge'};
 const turn=s.turn+1,energy=s.energy-1,hit=storms(turn).some(p=>same(p,pos)),shield=s.shield-Number(hit);
 const found=TARGETS.some(p=>same(p,pos))&&!s.found.includes(key(pos))?[...s.found,key(pos)]:s.found;
 let phase='playing',event=hit?'hit':found.length>s.found.length?'collected':'moved';
 if(shield<=0){phase='lost';event='lostShield';}
 else if(found.length===TARGETS.length&&same(pos,HOME)){phase='won';event='won';}
 else if(energy<=0){phase='lost';event='lostEnergy';}
 return {phase,pos,energy,shield,turn,found,event,score:found.length*100+(phase==='won'?energy*10+shield*50:0)};
}