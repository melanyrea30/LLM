'use strict';
require('dotenv').config();
const { generateCompletion, listModels } = require('./ollamaClient');

const DEFAULT_MODELS = ['llama3', 'qwen2.5:7b', 'deepseek-coder:6.7b', 'mistral:7b'];

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log('Uso: npm run ask:all -- "tu pregunta"');
    process.exit(1);
  }
  const prompt = args.join(' ').trim();
  const installed = await listModels();
  const toRun = DEFAULT_MODELS.filter(m => installed.includes(m));
  if (toRun.length === 0) {
    console.log('No hay modelos instalados de la lista por defecto. Usa `ollama list` y `ollama pull`');
    process.exit(1);
  }
  console.log(`Pregunta: ${prompt}`);
  for (const model of toRun) {
    try {
      const start = Date.now();
      const out = await generateCompletion(prompt, { model });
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