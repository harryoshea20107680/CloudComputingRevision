import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { topics, resources } from '../content/topics.js';
import { questions } from '../content/questions.js';

const root = new URL('../', import.meta.url);
const notes = await readFile(new URL('public/study-notes.md', root), 'utf8');
const parts = notes.split('<!-- PAGEBREAK -->').map(s=>s.trim());
const sections = parts.map((markdown,index)=>({id:index+1, title: index===0 ? 'Worked sample answers' : markdown.split('\n')[0].replace(/^## /,''), markdown}));
const seen = new Set();
for (const q of questions) {
  if (seen.has(q.id)) throw new Error(`Duplicate ID: ${q.id}`);
  seen.add(q.id);
  const topic=topics.find(t=>t.id===q.topic);
  if (!topic) throw new Error(`Unknown topic: ${q.id}`);
  q.sourceSection ??= topic.section;
  const section=sections.find(s=>s.id===q.sourceSection);
  if (!section || !section.markdown.includes(q.anchor)) throw new Error(`Missing exact source anchor: ${q.id}: ${q.anchor}`);
  if(q.type==='choice') {
    // Rotate the authored correct-first choices; the UI also shuffles them per session.
    const shift=[...q.id].reduce((n,c)=>n+c.charCodeAt(0),0)%4;
    q.options=[...q.options.slice(shift),...q.options.slice(0,shift)];
    q.correct=(4-shift)%4;
  }
}
const bank={version:1,title:'Cloud Computing 1',topics,sections,resources,questions,
  sourceSha256:createHash('sha256').update(notes).digest('hex'),
  sourceCommit:'a6c322786413bff2ed85c106602bb9c9131c98b9',
  assessment:{mcqCount:16,mcqMarks:4,shortCount:3,shortMarks:12,defaultMinutes:30},
  provenance:'Based on the 15 lecture PDFs, the four IBM video transcripts, the O’Reilly article and the accompanying study notes. Authored practice questions; only the labelled sample questions come from the lecturer. Short-answer rubrics and the 30-minute practice timer are not an official marking scheme or confirmed exam duration.'};
await writeFile(new URL('public/content.json',root),JSON.stringify(bank,null,2)+'\n');
console.log(`Built ${questions.length} questions across ${topics.length} topics.`);
