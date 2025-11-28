'use strict';
require('dotenv').config();
const readline = require('readline');
const { generateCompletion, listModels } = require('./ollamaClient');

const MENU = [
  { key: '1', name: 'mistral:7b' },
  { key: '2', name: 'deepseek-coder:6.7b' },
  { key: '3', name: 'qwen2.5:7b' },
  { key: '4', name: 'llama3' },
  { key: 'A', name: 'ALL' },
];

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  function ask(q) { return new Promise(res => rl.question(q, ans => res(ans))); }

  const installed = await listModels();
  const questionArg = process.argv.slice(2).join(' ').trim();
  const question = questionArg || await ask('Escribe tu pregunta > ');
  if (!question || !question.trim()) { console.log('Pregunta vacía.'); rl.close(); return; }

  console.log('\nModelos instalados:', installed.join(', ') || '(ninguno)');
  console.log('Elige modelo:');
  for (const item of MENU) {
    const mark = item.name === 'ALL' ? '' : (installed.includes(item.name) ? '' : ' (no instalado)');
    console.log(`${item.key}. ${item.name}${mark}`);
  }
  console.log('Puedes elegir múltiple: ej. 1,3 o A para todos');

  const choice = (await ask('Opción > ')).toUpperCase().trim();
  rl.close();
  let targets = [];
  if (!choice) { console.log('Sin selección.'); return; }
  if (choice === 'A') {
    targets = MENU.filter(m => m.name !== 'ALL').map(m => m.name).filter(n => installed.includes(n));
  } else {
    const parts = choice.split(',').map(s => s.trim());
    for (const p of parts) {
      const found = MENU.find(m => m.key === p);
      if (found && found.name !== 'ALL' && installed.includes(found.name)) targets.push(found.name);
    }
  }
  if (targets.length === 0) { console.log('No hay modelos válidos seleccionados.'); return; }

  const numPredict = Number(process.env.OLLAMA_NUM_PREDICT || 256);
  console.log(`\nPregunta: ${question}`);
  for (const model of targets) {
    try {
      const start = Date.now();
      const out = await generateCompletion(question, { model, num_predict: numPredict });
      const ms = Date.now() - start;
      console.log(`\n=== ${model} (${ms} ms) ===`);
      console.log(out);
    } catch (e) {
      console.log(`\n=== ${model} (error) ===`);
      console.log(e.message || e);
    }
  }
}

main();