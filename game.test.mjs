import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,start,move,storms,HOME,TARGETS,key,LIMIT} from './game.mjs';
const dirs=['up','down','left','right'];
const walk=(s,path)=>path.reduce((a,d)=>move(a,d),s);
function search(goal,max=200000){
 const stack=[{s:start(),path:[]}],seen=new Set();let i=0;
 while(i<stack.length&&i<max){const {s,path}=stack[i++];if(goal(s))return {s,path};
 if(s.phase!=='playing')continue;
 for(const d of dirs){const n=move(s,d);if(n.turn===s.turn)continue;const sig=[key(n.pos),n.turn,n.shield,n.found.slice().sort().join(';')].join('|');if(seen.has(sig))continue;seen.add(sig);stack.push({s:n,path:[...path,d]});}
 }
 throw Error('route not found');
}
test('initial state and game start',()=>{assert.equal(initial().phase,'ready');assert.deepEqual(start().pos,HOME);assert.equal(start().energy,LIMIT);assert.equal(start().shield,2);});
test('inactive state does not consume movement',()=>{const s=initial();assert.equal(move(s,'right'),s);});
test('edge and invalid direction do not consume energy or turn',()=>{const s=start();assert.equal(move(s,'left').event,'edge');assert.equal(move(s,'left').energy,LIMIT);assert.equal(move(s,'left').turn,0);assert.equal(move(s,'bogus'),s);});
test('valid move consumes one energy and changes position',()=>{const n=move(start(),'right');assert.deepEqual(n.pos,[1,3]);assert.equal(n.turn,1);assert.equal(n.energy,27);});
test('storm movement is deterministic and bounded',()=>{for(let turn=0;turn<100;turn++)for(const p of storms(turn))assert.ok(p.every(v=>v>=0&&v<7));assert.notDeepEqual(storms(0),storms(1));});
test('signal gives points once',()=>{const s=walk(start(),['up','up','up','right']);assert.equal(s.found.length,1);assert.equal(s.score,100);const n=walk(s,['left','right']);assert.equal(n.found.length,1);assert.equal(n.score,100);});
test('complete mission is reachable within resource limit',()=>{const {s,path}=search(n=>n.phase==='won');assert.deepEqual(s.pos,HOME);assert.equal(s.found.length,4);assert.ok(path.length<=LIMIT);assert.ok(s.shield>0);assert.ok(s.score>=450);assert.equal(move(s,'up'),s);console.log('WIN_ROUTE',path.join(','),'score',s.score);});
test('shield loss reachable and terminal',()=>{const {s,path}=search(n=>n.event==='lostShield');assert.equal(s.shield,0);assert.equal(s.phase,'lost');assert.equal(move(s,'right'),s);console.log('LOSS_ROUTE',path.join(','));});
test('energy loss reachable and terminal',()=>{const route=Array.from({length:28},(_,i)=>i%2===0?'right':'left');const s=walk(start(),route);assert.equal(s.energy,0);assert.equal(s.event,'lostEnergy');assert.equal(s.phase,'lost');});
test('restart resets all resources and discoveries',()=>{const n=walk(start(),['up','up','up','right']);assert.equal(n.found.length,1);assert.deepEqual(start(),{...initial(),phase:'playing',event:'started'});assert.equal(TARGETS.length,4);});