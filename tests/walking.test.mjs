import test from 'node:test';
import assert from 'node:assert/strict';
import {nodes,edges,routes,floorPosition} from '../src/walking.js';
test('walking graph has 17 reachable indoor stops and valid bidirectional links',()=>{
 assert.equal(Object.keys(nodes).length,17);
 const seen=new Set();const visit=id=>{if(seen.has(id))return;seen.add(id);for(const edge of edges[id]){assert.ok(nodes[edge.to]);assert.ok(edges[edge.to].some(back=>back.to===id));visit(edge.to)}};visit('E1');assert.equal(seen.size,17);
});
test('main hall routes approach shelves only after their showcase rows',()=>{
 for(const prefix of ['G','J']){const route=routes[prefix==='G'?'gems':'jewellery'];assert.deepEqual(route,[1,2,3,4,5].map(n=>prefix+n));for(let i=0;i<4;i++)assert.ok(edges[route[i]].some(e=>e.to===route[i+1]));assert.equal(nodes[prefix+'4'].shelf,undefined);assert.equal(nodes[prefix+'5'].shelf,true)}
});
test('floor anchors use finite normalized image coordinates',()=>{
 for(const [id,list] of Object.entries(edges))for(const edge of list){const {u,v}=floorPosition(id,edge);assert.ok(u>0&&u<1);assert.ok(v>.5&&v<1)}
});
