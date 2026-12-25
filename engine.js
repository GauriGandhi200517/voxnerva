export const BANK={
 hr:[
 ['Tell me about yourself and what draws you to this role.','Brief current background','Role-relevant evidence','Connect to the role'],
 ['Tell me about a difficult problem you solved.','Situation or task','Specific action you took','Result or learning without invented numbers'],
 ['Describe a time you received feedback and adjusted your approach.','Identify feedback','Describe change','What you learned or measured'],
 ['Give an example of working with a teammate who disagreed with you.','Describe disagreement respectfully','Explain how you listened and decided','Mention the outcome'],
 ['Tell me about a time you missed a goal or made a mistake.','Own your part','Explain your response','State a preventative next step'],
 ['How do you prioritize when several tasks have the same deadline?','Clarify impact, urgency, dependencies','Describe a decision','Mention communication'],
 ['Why should we select you for this role?','Align relevant abilities','Provide a truthful example','Connect to employer need']],
 ai:[
 ['Walk me through an ML project from problem definition to evaluation.','Problem and data','Model and evaluation choice','Your contribution and observed result'],
 ['What is overfitting, and how would you identify and reduce it?','Contrast training and validation performance','Name mitigation','Explain how to retest'],
 ['How would you handle a highly imbalanced classification dataset?','Describe split and imbalance risk','Propose metric beyond accuracy and method','Validate without leakage'],
 ['Explain precision and recall with an example where the tradeoff matters.','Define both','Give realistic error costs','Explain threshold or model evaluation'],
 ['How would you build and evaluate a document Q&A system using retrieval-augmented generation?','Chunking, retrieval, generation','Grounding or citation checks','Evaluate retrieval and answers separately'],
 ['A model performs well offline but poorly after deployment. What would you investigate?','Possible drift or pipeline mismatch','Isolate and log cause','Monitoring or rollback'],
 ['How would you choose a baseline before experimenting with a deep learning model?','Simple baseline','Consistent split and metrics','Measured improvement']],
 data:[
 ['Explain how you would clean and validate a messy sales dataset.','Missing, duplicate, inconsistent data','Validation rules','Document changes'],
 ['Monthly revenue fell by 15%. How would you investigate?','Confirm metric and period','Segment by product, channel, region','Test competing explanations'],
 ['Describe INNER JOIN versus LEFT JOIN and when to use each.','Matched and unmatched rows','Example','Duplicate-key risk'],
 ['How would you design a dashboard for a manager monitoring performance?','Audience and decisions','Meaningful KPIs','Readable charts and filters'],
 ['What is the difference between correlation and causation?','Association versus causal proof','Confounding','Stronger evidence'],
 ['How would you present analysis with significant missing data?','Quantify extent','Handling and assumptions','Limitations or sensitivity'],
 ['Write or explain a SQL approach for finding top three products by region.','Aggregation and grouping','Ranking or partition','Handle ties']],
 software:[
 ['Walk me through a software feature you built and tested.','User need','Design and implementation','Tests and your role'],
 ['Explain when you would use an array versus a hash map.','Access pattern and complexity','Memory and order tradeoffs','Example'],
 ['How would you debug an API that intermittently returns HTTP 500?','Reproduce and log request context','Isolate cause','Verify fix and regression tests'],
 ['Describe a practical Git workflow for collaborating on a feature.','Branch, commit, pull request','Review and resolve conflicts','Test before merge'],
 ['Explain how you would build a secure login flow for a web app.','Server-side verification','Password hashing and session handling','Validation and rate limits'],
 ['How would you improve a slow page that renders a large list?','Measure bottleneck first','Pagination or virtualization','Verify performance impact'],
 ['Design a simple task-management REST API.','Resources and HTTP methods','Validation and state','Errors and tests']]
};
export const SAMPLE={role:'ai',index:0,seconds:24,text:'Um, my goal was to improve a document search prototype. I, uh, compared two retrieval methods on a small set of questions. I checked whether each answer included the expected source, and I recorded the errors. I would expand the test set before making stronger claims.'};
const FILLER=new Set(['um','uh','erm','hmm','ah','uhm','er']);
export function analyze(text,seconds){
 const words=String(text||'').match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)||[];
 const lower=words.map(x=>x.toLowerCase()); const fillers={}; let repeats=[];
 for(let i=0;i<lower.length;i++){let w=lower[i];if(FILLER.has(w))fillers[w]=(fillers[w]||0)+1;if(i>0&&w===lower[i-1])repeats.push(words[i]);}
 const s=Number(seconds);const duration=Number.isFinite(s)&&s>=1&&s<=120?s:null;
 return {words:words.length,seconds:duration,wpm:duration?Math.round(words.length*60/duration):null,fillers:Object.values(fillers).reduce((a,b)=>a+b,0),fillerTerms:fillers,repeats:repeats.length,repeatTerms:repeats};
}
export function guidance(metrics,role){
 const result=[];
 if(metrics.fillers)result.push(['Observed filler terms','The transcript includes '+Object.entries(metrics.fillerTerms).map(([word,count])=>word+' × '+count).join(', ')+'. Try a quiet pause in the next take instead.']);
 else result.push(['Observed filler terms','No listed filler terms were found in the confirmed text. Whisper may omit fillers, so replay your audio before drawing conclusions.']);
 if(metrics.repeats)result.push(['Adjacent repetitions','Repeated words: '+[...new Set(metrics.repeatTerms)].join(', ')+'. Consider pausing and restarting the phrase.']);
 else result.push(['Adjacent repetitions','No adjacent repeated words were found in this text.']);
 if(metrics.wpm!==null)result.push(['Speaking pace',metrics.wpm+' words/min across '+metrics.seconds+' s, including pauses. Compare with your previous take and listen back; faster is not necessarily better.']);
 else result.push(['Speaking pace','Enter a known speaking duration to calculate words/min. Text alone cannot reveal speaking pace.']);
 if(role==='hr')result.push(['Behavioral structure · STAR','Self-review: Situation, Task, Action, Result. State what you actually did and what happened; use only figures you can support.']);
 else result.push(['Answer structure','Review the question checklist. Identify one concrete example, explain your choices, and state the observed result or limitation. Technical correctness is not automatically graded.']);
 return result;
}
export function compare(a,b){const delta=(x,y)=>y===null||x===null?'not available':((x-y)>0?'+':'')+(x-y);return {words:delta(a.words,b.words),wpm:delta(a.wpm,b.wpm),fillers:delta(a.fillers,b.fillers),repeats:delta(a.repeats,b.repeats)};}
export function coachPayload({question,interviewPrompt,confirmedTranscript,includeConfirmed,history}){
 const q=String(question||'').trim().slice(0,600);if(!q)throw Error('Enter a coaching question.');
 if(includeConfirmed&&!confirmedTranscript)throw Error('Confirm & analyze your answer before including it.');
 return {question:q,interviewPrompt:String(interviewPrompt||'').slice(0,300),transcript:includeConfirmed?String(confirmedTranscript).slice(0,1800):null,history:Array.isArray(history)?history.slice(-4).filter(x=>x&&['user','assistant'].includes(x.role)&&typeof x.content==='string').map(x=>({role:x.role,content:x.content.slice(0,600)})):[]};
}

// Theme identifiers stay stable across releases so old preferences continue to work.
export const THEMES=Object.freeze(['dark','aurora','ocean','plum','light','rose','matcha','sand']);
export const validTheme=value=>THEMES.includes(value)?value:'dark';
