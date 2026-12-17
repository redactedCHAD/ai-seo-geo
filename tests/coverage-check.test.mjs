import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkCoverage} from '../tool/coverage-check.mjs';

test('a missing promised source is disclosed instead of counting as a complete audit',()=>{
 const calls=[{key:'moz',step:4,source:'moz',endpoint:'moz.web.url.metrics',label:'Authority'},{key:'chatgpt',step:5,source:'cloro',endpoint:'cloro.ai-search.chatgpt.scrape',label:'ChatGPT answer'}];
 const result=checkCoverage(calls,[{key:'moz',status:'complete'}]);
 assert.equal(result.planned,2);assert.equal(result.accounted,1);
 assert.deepEqual(result.missing,[{...calls[1],status:'missing',error:'The planned source did not produce a recorded result.'}]);
});
