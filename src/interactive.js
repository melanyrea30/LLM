'use strict';
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { generateCompletion, listModels } = require('./ollamaClient');

const DEFAULT_GENERAL = process.env.PROMPT_GENERAL || 'Explica brevemente qué es un Modelo de Lenguaje Grande.';
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'llama3';
const CACHE_FILE = path.join(__dirname, '..', '.interactive_cache.json');

function loadCache() {
  try { return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')); } catch { return {}; }
}
function saveCache(obj) {
  try { fs.writeFileSync(CACHE_FILE, JSON.stringify(obj, null, 2), 'utf8'); } catch {}
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const installed = await listModels();
  const cache = loadCache();
  let gpuMode = (process.env.OLLAMA_NUM_GPU === '1');
  let quickMode = false;

  console.log('=== LLM Interactivo Local ===');
  console.log('Modelos instalados:', installed.join(', ') || '(ninguno)');
  console.log('Comandos especiales: :models | :gpu | :cpu | :quick | :normal | exit');
  console.log('Prefijos prompt: !texto (rápido 128 tokens) | @ruta (code review archivo)');
  console.log('');

  async function ask(question) {
    return new Promise(res => rl.question(question, ans => res(ans)));
  }

  while (true) {
    let modelAns = await ask(`Modelo [${cache.lastModel || DEFAULT_MODEL}] > `);
    if (modelAns === 'exit') break;
    if (modelAns === ':models') { console.log(installed.join(', ')); continue; }
    if (modelAns === ':gpu') { gpuMode = true; console.log('Modo GPU activado'); continue; }
    if (modelAns === ':cpu') { gpuMode = false; console.log('Modo CPU forzado'); continue; }
    if (modelAns === ':quick') { quickMode = true; console.log('Quick ON'); continue; }
    if (modelAns === ':normal') { quickMode = false; console.log('Quick OFF'); continue; }
    let model = modelAns.trim() || cache.lastModel || DEFAULT_MODEL;
    if (!installed.includes(model)) {
      console.log(`Modelo '${model}' no está instalado. Usa :models para ver lista.`);
      continue;
    }

    let promptAns = await ask(`Prompt [ENTER=default | !rápido | @archivo] > `);
    if (promptAns === 'exit') break;
    if (promptAns === ':models' || promptAns === ':gpu' || promptAns === ':cpu' || promptAns === ':quick' || promptAns === ':normal') {
      // Re-procesa comando en siguiente iteración
      if (promptAns === ':models') console.log(installed.join(', '));
      if (promptAns === ':gpu') { gpuMode = true; console.log('Modo GPU activado'); }
      if (promptAns === ':cpu') { gpuMode = false; console.log('Modo CPU forzado'); }
      if (promptAns === ':quick') { quickMode = true; console.log('Quick ON'); }
      if (promptAns === ':normal') { quickMode = false; console.log('Quick OFF'); }
      continue;
    }

    let prompt = promptAns.trim();
    let usingQuick = quickMode;
    let reviewMode = false;
    let numPredict = Number(process.env.OLLAMA_NUM_PREDICT || 256);
    if (!prompt) prompt = DEFAULT_GENERAL;
    if (prompt.startsWith('!')) { prompt = prompt.slice(1).trim() || DEFAULT_GENERAL; usingQuick = true; }
    let codeContent = '';
    if (prompt.startsWith('@')) {
      const filePathRaw = prompt.slice(1).trim();
      const filePath = path.isAbsolute(filePathRaw) ? filePathRaw : path.join(process.cwd(), filePathRaw);
      try {
        codeContent = fs.readFileSync(filePath, 'utf8');
        reviewMode = true;
      } catch (e) {
        console.log('No se pudo leer archivo:', e.message);
        continue;
      }
    }
    if (reviewMode) {
      prompt = `Revisa este código. Indica mejoras y posibles errores.\n\n${codeContent}`;
    }
    if (usingQuick) numPredict = 128;
    const gpuVal = gpuMode ? 1 : 0;
    console.log(`\n[Ejecutando] modelo=${model} gpu=${gpuVal} quick=${usingQuick} tokens=${numPredict}`);
    const start = Date.now();
    try {
      process.env.OLLAMA_NUM_GPU = String(gpuVal);
      const out = await generateCompletion(prompt, { model, num_predict: numPredict });
      const ms = Date.now() - start;
      console.log(`\n=== SALIDA (${ms} ms) ===\n${out}\n`);
      cache.lastModel = model; cache.lastPrompt = prompt; saveCache(cache);
    } catch (e) {
      console.log('Error:', e.message || e);
    }
  }
  rl.close();
  console.log('Fin interactivo.');
}

main();