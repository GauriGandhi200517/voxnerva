const MAX=24000;
const HEADINGS=/^(?:work\s+)?(?:experience|education|academic background|projects?|technical skills|skills|certifications?|achievements?|internships?|summary|profile|professional summary|employment|awards|objective|personal details|contact|languages|volunteering)\s*:?$/i;
export const EXAMPLE='EDUCATION\nB.Tech in Computer Science\nSKILLS\nPython, SQL, and data visualization\nPROJECTS\nBuilt a grocery analytics dashboard using a sample dataset\nCreated charts to compare sales across product categories\nEXPERIENCE\nVolunteered to document the team testing workflow';
export const ROLES={hr:'HR / Fresher',ai:'AI / ML',data:'Data Analyst',software:'Software Developer',custom:'your target role'};
const isContact=s=>/\b[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b|https?:\/\/|www\.|\b(?:phone|mobile|email|address|linkedin|github)\s*:|(?:\+?\d[\s().-]*){9,}\d/i.test(s);
export function resumeCandidates(raw){
 const lines=String(raw||'').slice(0,MAX).split(/\r?\n/),out=[],seen=new Set();let section='';
 for(const rawLine of lines){
   const text=rawLine.trim();if(!text)continue;
   if(HEADINGS.test(text)){section=text.replace(/:$/,'');continue;}
   if(text.length>500||text.length<3||isContact(text))continue;
   const key=text.toLowerCase().replace(/\s+/g,' ');
   if(seen.has(key))continue;seen.add(key);
   out.push({id:out.length,text,section:section||'Résumé detail'});if(out.length>=60)break;
 }
 return out;
}
export function chosenFacts(candidates,ids){
 const wanted=new Set(ids);return candidates.filter(x=>wanted.has(x.id)).slice(0,6);
}
export function resumePlan(facts,role='hr'){
 if(!Array.isArray(facts)||!facts.length)return [];
 const roleName=ROLES[role]||ROLES.hr;
 const refs=facts.map(x=>x.text);
 const project=facts.find(x=>/project|experience|internship|employment|volunteer/i.test(x.section))||facts[0];
 const skill=facts.find(x=>/skill|certificat/i.test(x.section))||facts[0];
 const exact=refs.map(x=>'“'+x+'”').join('; ');
 return [
 {title:'Tell me about yourself.', evidence:refs, steps:['Open with your current role or education, using only the details you can confirm.','Choose one or two relevant résumé details below and explain what they mean in your own words.','Connect them to '+roleName+' and state why you are interested.'],
 say:'“I’m [your current role or educational background]. My résumé highlights '+exact+'. I would like to use these strengths in '+roleName+'. [Explain your genuine motivation for this role.]”'},
 {title:'Walk me through a project or experience on your résumé.', evidence:[project.text],steps:['Situation / task: describe the real problem or goal.','Action: identify exactly what YOU contributed, and why you chose that approach.','Result: describe a verified outcome, lesson or limitation; leave out unsupported numbers.'],
 say:'“One résumé item I can discuss is '+ '‘'+project.text+'’'+'. The goal was [actual goal]. My contribution was [what you personally did]. The outcome was [verified result or lesson].”'},
 {title:'How have you applied a relevant skill?',evidence:[skill.text],steps:['Identify the skill or experience the résumé actually supports.','Explain a real example, design choice or technique.','Describe how you checked your work. If you have no practical example, be honest and explain what you have studied.'],
 say:'“A relevant résumé detail is ‘'+skill.text+'’. I used or studied it in [actual context]. For example, [specific truthful example]. I checked my work by [actual method].”'}
 ];
}
export function coachResumeEvidence(facts,include){
 if(!include)return null;
 if(!Array.isArray(facts)||!facts.length)throw Error('Confirm résumé details first.');
 return facts.map(x=>x.text).join('\n').slice(0,1600);
}
