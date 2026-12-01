export const STORAGE_KEY='cloud-computing-revision:v1';
export const emptyState=()=>({mcq:{},short:{},cards:{},bookmarks:[],session:null});
export function shuffle(items,random=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function balancedSample(questions,count,random=Math.random){
  const groups=[...new Set(questions.map(q=>q.topic))].map(t=>shuffle(questions.filter(q=>q.topic===t),random));
  const result=[];
  while(result.length<count&&groups.some(g=>g.length))for(const g of shuffle(groups,random))if(g.length&&result.length<count)result.push(g.pop());
  return shuffle(result,random);
}
export const gradeChoice=(q,answer)=>q.type==='choice'&&Number.isInteger(answer)&&answer===q.correct;
export const shortScore=(q,checks)=>q.criteria.reduce((n,_,i)=>n+Number(checks?.[i]===true),0);
export function filterQuestions(questions,{topic='all',type='all',pool='all'}={},state=emptyState()){
  return questions.filter(q=>{
    const r=state[q.type==='choice'?'mcq':'short'][q.id];
    return (topic==='all'||q.topic===topic)&&(type==='all'||q.type===type)&&
      (pool==='all'||(pool==='unseen'&&!r)||(pool==='missed'&&r&&(q.type==='choice'?!r.lastCorrect:r.lastEarned<r.lastMax))||(pool==='saved'&&state.bookmarks.includes(q.id)));
  });
}
export function stats(questions,state){
  const choices=questions.filter(q=>q.type==='choice').map(q=>state.mcq[q.id]).filter(Boolean);
  const shorts=questions.filter(q=>q.type==='short').map(q=>state.short[q.id]).filter(Boolean);
  const attempts=choices.reduce((n,r)=>n+r.attempts,0),correct=choices.reduce((n,r)=>n+r.correct,0);
  return {seen:choices.length+shorts.length,attempts,correct,accuracy:attempts?Math.round(correct/attempts*100):null,
    shortSeen:shorts.length,shortEarned:shorts.reduce((n,r)=>n+r.earned,0),shortMax:shorts.reduce((n,r)=>n+r.max,0),
    missed:filterQuestions(questions,{pool:'missed'},state).length};
}
function recordBinary(map,id,correct){const p=map[id]??{attempts:0,correct:0};map[id]={attempts:p.attempts+1,correct:p.correct+Number(correct),lastCorrect:correct};}
function recordShort(state,q,checks){const earned=shortScore(q,checks),p=state.short[q.id]??{attempts:0,earned:0,max:0};state.short[q.id]={attempts:p.attempts+1,earned:p.earned+earned,max:p.max+q.criteria.length,lastEarned:earned,lastMax:q.criteria.length};}
export function makeSession(questions,mode,{count=10,minutes=30,now=Date.now(),random=Math.random}={}){
  let selected;
  if(mode==='exam'){
    const mcq=balancedSample(questions.filter(q=>q.type==='choice'),16,random),short=balancedSample(questions.filter(q=>q.type==='short'),3,random);
    if(mcq.length!==16||short.length!==3)throw new Error('A mock requires at least 16 MCQs and 3 short answers.');
    selected=[...mcq,...short];
  }else selected=balancedSample(questions,count==='all'?questions.length:Math.min(Number(count),questions.length),random);
  if(!selected.length)throw new Error('No matching questions.');
  return {mode,ids:selected.map(q=>q.id),index:0,answers:{},orders:Object.fromEntries(selected.filter(q=>q.type==='choice').map(q=>[q.id,shuffle(q.options.map((_,i)=>i),random)])),status:'active',startedAt:now,deadline:mode==='exam'&&minutes>0?now+minutes*60_000:null};
}
export function saveDraft(state,q,value){
  const s=state.session;if(!s||s.status!=='active')return;
  const a=s.answers[q.id]??{};if(a.locked||a.revealed&&q.type==='short'&&s.mode!=='exam')return;
  if(q.type==='choice')a.choice=Number.isInteger(value)&&value>=0&&value<q.options.length?value:null;
  else a.text=String(value).slice(0,8000);
  s.answers[q.id]=a;
}
export function submitChoice(state,q){
  const s=state.session,a=s?.answers[q.id];if(s?.mode!=='practice'||s.status!=='active'||a?.locked||!Number.isInteger(a?.choice))return false;
  a.locked=true;recordBinary(state.mcq,q.id,gradeChoice(q,a.choice));return true;
}
export function markShort(state,q,checks){
  const s=state.session,a=s?.answers[q.id];
  if(q.type!=='short'||!a||a.locked||!(s.mode==='practice'&&s.status==='active'&&a.revealed||s.mode==='exam'&&s.status==='marking'))return false;
  // Empty attempts cannot earn self-assessed marks.
  a.checks=q.criteria.map((_,i)=>Boolean(a.text?.trim())&&checks?.[i]===true);a.locked=true;a.revealed=true;recordShort(state,q,a.checks);return true;
}
export function rateCard(state,q,knew){
  const s=state.session,a=s?.answers[q.id];if(s?.mode!=='cards'||s.status!=='active'||!a?.revealed||a.locked)return false;
  a.knew=Boolean(knew);a.locked=true;recordBinary(state.cards,q.id,a.knew);return true;
}
export function submitExam(state,questions,now=Date.now()){
  const s=state.session;if(s?.mode!=='exam'||s.status!=='active')return false;
  for(const id of s.ids){const q=questions.find(q=>q.id===id),a=s.answers[id]??(q.type==='choice'?{choice:null}:{text:''});s.answers[id]=a;
    if(q.type==='choice'){a.locked=true;recordBinary(state.mcq,id,gradeChoice(q,a.choice));}
    else if(!a.text?.trim()){a.checks=q.criteria.map(()=>false);a.locked=true;recordShort(state,q,a.checks);}
    else {a.revealed=true;a.locked=false;}
  }
  s.status=s.ids.some(id=>!s.answers[id].locked)?'marking':'complete';s.submittedAt=now;return true;
}
export function finishMarking(state){const s=state.session;if(s?.status==='marking'&&s.ids.every(id=>s.answers[id]?.locked))s.status='complete';}
export function sessionScore(session,questions){
  let mcq=0,mcqMax=0,short=0,shortMax=0,pending=0,known=0;
  for(const id of session.ids){const q=questions.find(q=>q.id===id),a=session.answers[id];
    if(session.mode==='cards'){known+=Number(a?.knew===true);continue;}
    if(q.type==='choice'){mcqMax+=session.mode==='exam'?4:1;mcq+=Number(gradeChoice(q,a?.choice))*(session.mode==='exam'?4:1);}
    else {shortMax+=session.mode==='exam'?12:q.criteria.length;if(a?.locked)short+=shortScore(q,a.checks)*(session.mode==='exam'?12/q.criteria.length:1);else pending++;}
  }
  return {mcq,mcqMax,short,shortMax,pending,known,total:mcq+short,max:mcqMax+shortMax};
}
export function validateState(input,questions){
  const clean=emptyState();if(!input||typeof input!=='object'||Array.isArray(input))return clean;
  const byId=new Map(questions.map(q=>[q.id,q]));const integer=(n,max=1e9)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  for(const q of questions){
    for(const kind of ['mcq','cards']){const r=input[kind]?.[q.id];if((kind==='cards'||q.type==='choice')&&r&&integer(r.attempts)&&r.attempts>0&&integer(r.correct,r.attempts)&&typeof r.lastCorrect==='boolean')clean[kind][q.id]={attempts:r.attempts,correct:r.correct,lastCorrect:r.lastCorrect};}
    const r=input.short?.[q.id];if(q.type==='short'&&r&&integer(r.attempts)&&r.attempts>0&&r.max===r.attempts*q.criteria.length&&integer(r.earned,r.max)&&integer(r.lastEarned,q.criteria.length)&&r.lastMax===q.criteria.length)clean.short[q.id]={attempts:r.attempts,earned:r.earned,max:r.max,lastEarned:r.lastEarned,lastMax:r.lastMax};
  }
  clean.bookmarks=[...new Set(Array.isArray(input.bookmarks)?input.bookmarks.filter(id=>byId.has(id)):[])];
  const s=input.session;if(!s||!['practice','cards','exam'].includes(s.mode)||!['active','marking','complete'].includes(s.status)||!Array.isArray(s.ids)||!s.ids.length||new Set(s.ids).size!==s.ids.length||!s.ids.every(id=>byId.has(id))||!integer(s.index,s.ids.length-1)||!Number.isFinite(s.startedAt)||!(s.deadline===null||Number.isFinite(s.deadline)&&s.deadline>s.startedAt)||!s.answers||typeof s.answers!=='object'||Array.isArray(s.answers))return clean;
  if(s.mode!=='exam'&&(s.status==='marking'||s.deadline!==null))return clean;
  if(s.mode==='exam'&&(s.ids.filter(id=>byId.get(id).type==='choice').length!==16||s.ids.filter(id=>byId.get(id).type==='short').length!==3))return clean;
  const answers={},orders={};
  for(const id of s.ids){const q=byId.get(id),a=s.answers[id];
    if(q.type==='choice'){const order=s.orders?.[id];if(!Array.isArray(order)||order.length!==q.options.length||new Set(order).size!==q.options.length||!order.every(n=>integer(n,q.options.length-1)))return clean;orders[id]=order;}
    if(!a)continue;if(typeof a!=='object'||Array.isArray(a))return clean;
    const b={locked:a.locked===true,revealed:a.revealed===true};
    if(s.mode==='cards'){if(b.locked&&typeof a.knew!=='boolean')return clean;b.knew=a.knew===true;}
    else if(q.type==='choice'){if(!(a.choice===null||integer(a.choice,q.options.length-1)))return clean;b.choice=a.choice;}
    else {if(typeof a.text!=='string'||a.text.length>8000)return clean;b.text=a.text;if(a.checks){if(!Array.isArray(a.checks)||a.checks.length!==q.criteria.length||!a.checks.every(v=>typeof v==='boolean'))return clean;b.checks=a.checks;}if(b.locked&&!b.checks)return clean;}
    if(s.mode==='exam'&&s.status==='active'&&(b.locked||b.revealed))return clean;
    if(s.mode==='exam'&&s.status!=='active'&&q.type==='choice'&&!b.locked)return clean;
    answers[id]=b;
  }
  if(s.status==='complete'&&s.ids.some(id=>!answers[id]?.locked))return clean;
  clean.session={mode:s.mode,ids:s.ids,index:s.index,answers,orders,status:s.status,startedAt:s.startedAt,deadline:s.deadline};
  return clean;
}
