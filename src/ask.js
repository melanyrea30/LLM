'use strict';
require('dotenv').config();
const { generateCompletion, listModels } = require('./ollamaClient');

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log('Uso: npm run ask -- [model?] "tu pregunta"');
    console.log('Ejemplos:');
    console.log('  npm run ask -- llama3 "¿Qué es la IA?"');
    console.log('  npm run ask -- "Explica qué es un LLM" (usa modelo por defecto)');
    process.exit(1);
  }
  const installed = await listModels();
  let model;
  let promptParts;
  if (installed.includes(args[0])) {
    model = args[0];
    promptParts = args.slice(1);
  } else {
    promptParts = args.slice(0);
  }
  const prompt = promptParts.join(' ').trim();
  if (!prompt) {
    console.error('Prompt vacío.');
    process.exit(1);
  }
  try {
    const start = Date.now();
    const out = await generateCompletion(prompt, model ? { model } : {});
    const ms = Date.now() - start;
    console.log('\n=== Respuesta ===');
    console.log(out);
    console.log(`\n(${ms} ms)`);
  } catch (e) {
    console.error('Error:', e.message || e);
    process.exit(1);
  }
}

main();