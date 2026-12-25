import {EXAMPLE,resumeCandidates,chosenFacts,resumePlan,coachResumeEvidence} from './resume-engine.js';
const $=id=>document.getElementById(id),input=$('resume-text'),file=$('resume-file'),status=$('resume-status'),choices=$('resume-facts'),cards=$('resume-plans'),confirm=$('resume-confirm'),badge=$('resume-state'),checkbox=$('coach-resume-context');
let candidates=[],confirmed=[],generation=0,activePDF=null;
function state(message,error=false){status.textContent=message;status.classList.toggle('error',error);}
function resetConfirm(){confirmed=[];cards.replaceChildren();badge.textContent='Draft';checkbox.checked=false;checkbox.disabled=true;}
function invalidate(){generation++;if(activePDF){activePDF.destroy().catch(()=>{});activePDF=null;}candidates=[];choices.replaceChildren();confirm.disabled=true;resetConfirm();}
function setText(text){invalidate();input.value=text.slice(0,24000);$('resume-char').textContent=input.value.length.toLocaleString()+' / 24,000 characters';}
function readIds(){return [...choices.querySelectorAll('input:checked')].map(x=>Number(x.value));}
function prepare(){
 invalidate();const raw=input.value;if(!raw.trim()){state('Paste or upload résumé text first.',true);return;}
 candidates=resumeCandidates(raw);
 for(const fact of candidates){
   const node=document.createElement('label');node.className='resume-fact';
   const box=document.createElement('input');box.type='checkbox';box.value=fact.id;const body=document.createElement('span'),category=document.createElement('small');category.textContent=fact.section;body.append(category,document.createTextNode(fact.text));node.append(box,body);choices.append(node);
 }
 if(!candidates.length){state('No selectable details found. Try a few short project, education, skill or experience lines.',true);return;}
 state('Select up to 6 exact résumé details you can verify. Contact-like lines are skipped; check the extracted text and selections yourself.');badge.textContent='Select facts';
}
function renderPlans(){
 cards.replaceChildren();if(!confirmed.length)return;
 for(const plan of resumePlan(confirmed,$('role').value)){
   const card=document.createElement('article');card.className='resume-card';
   const h=document.createElement('h3');h.textContent=plan.title;
   const label=document.createElement('span');label.className='label';label.textContent='RESUME EVIDENCE';
   const list=document.createElement('ul');plan.evidence.forEach(text=>{const li=document.createElement('li');li.textContent=text;list.append(li);});
   const stepsLabel=document.createElement('strong');stepsLabel.textContent='Points to speak about';
   const steps=document.createElement('ol');plan.steps.forEach(text=>{const li=document.createElement('li');li.textContent=text;steps.append(li);});
   const speak=document.createElement('div');speak.className='resume-speak';const b=document.createElement('b');b.textContent='Practice speaking outline — fill in brackets truthfully';const p=document.createElement('p');p.textContent=plan.say;speak.append(b,p);
   card.append(h,label,list,stepsLabel,steps,speak);cards.append(card);
 }
}
function clear(){setText('');file.value='';state('Résumé cleared from this tab.');window.dispatchEvent(new Event('voxnerva-resume-clear'));}
input.addEventListener('input',()=>{invalidate();$('resume-char').textContent=input.value.length.toLocaleString()+' / 24,000 characters';state('Text changed. Review the details again before confirming.');});
$('resume-example').addEventListener('click',()=>{setText(EXAMPLE);prepare();state('Original fictional résumé example. Select details to try the speaking guide.');});
$('resume-prepare').addEventListener('click',prepare);
choices.addEventListener('change',e=>{
 resetConfirm();const ids=readIds();if(ids.length>6){e.target.checked=false;state('Please select no more than 6 details.',true);}
 else state(ids.length+' of 6 details selected. Confirm only accurate information.');confirm.disabled=!readIds().length;
});
confirm.addEventListener('click',()=>{confirmed=chosenFacts(candidates,readIds());if(!confirmed.length){state('Select at least one detail.',true);return;}badge.textContent=confirmed.length+' confirmed';checkbox.disabled=false;renderPlans();state('Ready! Review the speaking outlines and replace bracketed prompts with your own facts.');});
$('resume-clear').addEventListener('click',clear);window.addEventListener('voxnerva-session-clear',clear);
$('role').addEventListener('change',renderPlans);
window.addEventListener('voxnerva-resume-context',()=>window.dispatchEvent(new CustomEvent('voxnerva-resume-context-ready',{detail:{facts:coachResumeEvidence(confirmed,confirmed.length>0)}})));
file.addEventListener('change',async()=>{
 const source=file.files?.[0];if(!source)return;setText('');const token=generation;state('Reading file locally…');file.value='';
 try{
  if(source.size>10*1024*1024)throw Error('Choose a file up to 10 MB.');
  const ext=source.name.toLowerCase().split('.').pop();let text='';
  if(ext==='txt'){text=await source.text();}
  else if(ext==='pdf'){
   const pdfjs=await import('./pdf.min.mjs');if(token!==generation)return;
   pdfjs.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs',import.meta.url).href;
   const task=pdfjs.getDocument({data:new Uint8Array(await source.arrayBuffer()),isEvalSupported:false,useWorkerFetch:false,useWasm:false,disableFontFace:true,enableXfa:false,useSystemFonts:false});
   if(token!==generation){await task.destroy();return;}activePDF=task;
   try{const doc=await task.promise;if(doc.numPages>20)throw Error('Choose a résumé PDF up to 20 pages.');
    const pages=[];for(let i=1;i<=doc.numPages;i++){const page=await doc.getPage(i);const content=await page.getTextContent();pages.push(content.items.filter(x=>'str'in x).map(x=>x.str+(x.hasEOL?'\n':' ')).join('').trim());page.cleanup();if(token!==generation)return;}
    text=pages.join('\n');
   }finally{if(activePDF===task)activePDF=null;await task.destroy().catch(()=>{});}
  }else throw Error('Choose a TXT or text-based PDF file.');
  if(token!==generation)return;if(!text.trim())throw Error('No text found. Scanned/photo PDFs are not supported; paste your text instead.');
  setText(text);state('Text extracted locally. Check and edit it, then select résumé details.'+(text.length>24000?' Only the first 24,000 characters were kept.':''));
 }catch(e){if(token===generation)state(['Choose a file up to 10 MB.','Choose a résumé PDF up to 20 pages.','Choose a TXT or text-based PDF file.','No text found. Scanned/photo PDFs are not supported; paste your text instead.'].includes(e.message)?e.message:'This file could not be read locally. Paste the résumé text instead.',true);}
});
checkbox.disabled=true;
