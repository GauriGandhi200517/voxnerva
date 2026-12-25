import test from 'node:test';import assert from 'node:assert/strict';import {BANK,SAMPLE,analyze,guidance,compare,coachPayload} from './engine.js';
test('sample words and fillers',()=>{let a=analyze(SAMPLE.text,24);assert.equal(a.words,46);assert.equal(a.fillers,2);assert.equal(a.wpm,115)});
test('typed duration missing',()=>{assert.equal(analyze('hello world','').wpm,null)});
test('duration out of bounds',()=>{assert.equal(analyze('hello',121).wpm,null)});
test('repeats, case and punctuation',()=>{const a=analyze('Um um, I I did it.',10);assert.equal(a.fillers,2);assert.equal(a.repeats,2);assert.equal(a.words,6);assert.equal(a.wpm,36)});
test('Unicode words',()=>{assert.equal(analyze("I’m ready, voilà!",null).words,3)});
test('all tracks have seven role questions/checklists',()=>{assert.equal(Object.keys(BANK).length,4);for(const entries of Object.values(BANK)){assert.equal(entries.length,7);assert.ok(entries.every(x=>x.length===4));}});
test('feedback explains limitations',()=>{const items=guidance(analyze('a response',null),'hr');assert.ok(items.some(x=>x[1].includes('Whisper may omit fillers')));assert.ok(items.some(x=>x[0].includes('STAR')));});
test('compare descriptive deltas',()=>{assert.equal(compare(analyze('a b',10),analyze('a',10)).words,'+1');assert.equal(compare(analyze('hello',''),analyze('a',10)).wpm,'not available');});

test('coach payload only includes explicitly shared confirmed text',()=>{const x={question:'Improve my answer',interviewPrompt:'Practice',confirmedTranscript:'private confirmed text',includeConfirmed:false,audio:new Float32Array(4)};assert.equal(coachPayload(x).transcript,null);assert.equal('audio' in coachPayload(x),false);assert.equal(coachPayload({...x,includeConfirmed:true}).transcript,x.confirmedTranscript);assert.throws(()=>coachPayload({...x,includeConfirmed:true,confirmedTranscript:null}));});
test('coach payload bounds all text/history',()=>{const a=coachPayload({question:'q'.repeat(700),interviewPrompt:'p'.repeat(400),confirmedTranscript:'t'.repeat(2000),includeConfirmed:true,history:Array(8).fill({role:'user',content:'x'.repeat(800)})});assert.equal(a.question.length,600);assert.equal(a.interviewPrompt.length,300);assert.equal(a.transcript.length,1800);assert.equal(a.history.length,4);assert.equal(a.history[0].content.length,600);});
