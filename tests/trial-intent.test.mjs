import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trialEntry} from '../app-ui/trial-intent.mjs';
function storage(){const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
test('trial intent survives the verification return but expires after a day',()=>{
 const s=storage();assert.equal(trialEntry('?intent=trial&plan=agency',s,100).plan,'agency');
 assert.equal(trialEntry('',s,101).plan,'agency');assert.equal(trialEntry('',s,86400101),null);
});
test('trial entry accepts only known plans and handles unavailable storage',()=>{
 assert.equal(trialEntry('?intent=trial&plan=https://evil.example',undefined,100).plan,'solo');
 assert.equal(trialEntry('?plan=agency',undefined,100),null);
 assert.equal(trialEntry('',{getItem:()=>'{broken'},100),null);
});
