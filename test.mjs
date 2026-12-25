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

import {THEMES,validTheme} from './engine.js';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('./styles.css',import.meta.url),'utf8');
const markup=readFileSync(new URL('./index.html',import.meta.url),'utf8');
test('eight stable theme IDs and grouped accessible select',()=>{
  assert.equal(THEMES.length,8);assert.equal(new Set(THEMES).size,8);
  for(const theme of THEMES){assert.equal(validTheme(theme),theme);assert.equal(markup.match(new RegExp('option value="'+theme+'"','g')).length,1)}
  assert.equal(validTheme('unknown'),'dark');assert.equal(validTheme(null),'dark');
  assert.match(markup,/<optgroup label="Dark themes">(?:<option[^>]*>[^<]*<\/option>){4}<\/optgroup>/);
  assert.match(markup,/<optgroup label="Light themes">(?:<option[^>]*>[^<]*<\/option>){4}<\/optgroup>/);
});
const luminance=hex=>{let h=hex.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0)};
const contrast=(a,b)=>{const l=[luminance(a),luminance(b)].sort((x,y)=>x-y);return (l[1]+.05)/(l[0]+.05)};
test('theme text, status, focus and primary button contrast',()=>{
 for(const theme of THEMES){
  const selector=theme==='dark'?':root{':':root[data-theme='+theme+']{';
  const start=css.indexOf(selector);assert.ok(start>=0,theme);
  const decl=css.slice(start,css.indexOf('}',start));
  const colors=Object.fromEntries([...decl.matchAll(/--([\w]+):(#[0-9a-f]+)/gi)].map(m=>[m[1],m[2]]));
  for(const fg of ['text','muted','a','red'])for(const bg of ['bg','panel','panel2'])assert.ok(contrast(colors[fg],colors[bg])>=4.5,theme+': '+fg+'/'+bg);
  assert.ok(contrast(colors.a,colors.on)>=4.5,theme+' primary button');
 }
});

import {resumeCandidates,chosenFacts,resumePlan,coachResumeEvidence,EXAMPLE} from './resume-engine.js';
test('resume facts: exact selected lines, skip headings and contact, deduplicate',()=>{
  const facts=resumeCandidates('SKILLS\nPython\nPython\nexample@example.com\nPROJECTS\nBuilt a test dashboard');
  assert.deepEqual(facts.map(x=>x.text),['Python','Built a test dashboard']);
  assert.deepEqual(chosenFacts(facts,[1]).map(x=>x.text),['Built a test dashboard']);
});
test('resume outline: uses confirmed evidence and honest missing-detail placeholders',()=>{
  const facts=chosenFacts(resumeCandidates(EXAMPLE),[2,3]);
  const plans=resumePlan(facts,'ai');
  assert.equal(plans.length,3);
  assert.ok(plans[0].say.includes(facts[0].text));
  assert.ok(plans[0].say.includes('AI / ML'));
  assert.ok(plans[1].say.includes('[verified result or lesson]'));
  assert.ok(!plans[0].say.includes('B.Tech'));
  assert.deepEqual(resumePlan([]),[]);
});
test('resume coach evidence is opt-in, selection only, capped',()=>{
  const facts=chosenFacts(resumeCandidates(EXAMPLE),[1]);
  assert.equal(coachResumeEvidence(facts,false),null);
  assert.equal(coachResumeEvidence(facts,true),facts[0].text);
  assert.throws(()=>coachResumeEvidence([],true));
});
