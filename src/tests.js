'use strict';
require('dotenv').config();
const { performance } = require('perf_hooks');
const { generateCompletion, listModels } = require('./ollamaClient');
const fs = require('fs');
const path = require('path');

const DEFAULT_MODELS = ['llama3', 'qwen2.5:7b', 'deepseek-coder:6.7b', 'mistral:7b'];
const MODELS = (process.env.OLLAMA_MODELS || '')
	.split(',')
	.map(s => s.trim())
	.filter(Boolean);
const MODELS_TO_RUN = MODELS.length ? MODELS : DEFAULT_MODELS;

const OUTPUT_DIR = path.join(__dirname, '..', 'docs');
const OUTPUT_BASENAME = process.env.OUTPUT_BASENAME || 'results_week1';
const RESULTS_MD = path.join(OUTPUT_DIR, `${OUTPUT_BASENAME}.md`);
const RESULTS_JSON = path.join(OUTPUT_DIR, `${OUTPUT_BASENAME}.json`);
const PROMPT_GENERAL_ENV = process.env.PROMPT_GENERAL;
const PROMPT_CODE_ENV = process.env.PROMPT_CODE;
const PROMPT_CODE_FILE = process.env.PROMPT_CODE_FILE;
const PROMPT_ONLY = (process.env.PROMPT_ONLY || '').toLowerCase();

async function runTests() {
	console.log('=== Week 1: Multi-Model Local LLM Tests ===');
	console.log('Models:', MODELS_TO_RUN.join(', '));
	const available = await listModels();
	const runList = MODELS_TO_RUN.filter(m => available.includes(m));
	if (runList.length === 0) {
		console.log('No requested models are available. Run `ollama list` and pull the models.');
		return;
	}

	const generalPrompt = PROMPT_GENERAL_ENV || 'Explain in simple words what a Large Language Model is.';
	let codeSnippet;
	if (PROMPT_CODE_FILE) {
		const abs = path.isAbsolute(PROMPT_CODE_FILE)
			? PROMPT_CODE_FILE
			: path.join(process.cwd(), PROMPT_CODE_FILE);
		codeSnippet = fs.readFileSync(abs, 'utf8');
	} else if (PROMPT_CODE_ENV) {
		codeSnippet = PROMPT_CODE_ENV;
	} else {
		codeSnippet = `function isEven(num) {\n  if (num % 2 === 0) return true;\n  return false;\n}`;
	}
	const reviewPrompt = `Review this code. Is it correct? Can you improve it?\n\n${codeSnippet}`;

	const results = [];

	for (const model of runList) {
		console.log(`\n=== Model: ${model} ===`);
		let general = null;
		let review = null;

		if (PROMPT_ONLY === '' || PROMPT_ONLY === 'general') {
			general = await runTimedPrompt({ label: 'General Knowledge', prompt: generalPrompt, model });
		}
		if (PROMPT_ONLY === '' || PROMPT_ONLY === 'code') {
			review = await runTimedPrompt({ label: 'Code Review', prompt: reviewPrompt, model });
		}

		results.push({ model, general, review });
	}

	writeResults(results);
	console.log(`\nSaved results to: ${RESULTS_MD} and ${RESULTS_JSON}`);
}

async function runTimedPrompt({ label, prompt, model }) {
	console.log(`\n--- ${label} Test (${model}) ---`);

	const startClock = new Date();
	const perfStart = performance.now();

	const answer = await generateCompletion(prompt, { model });

	const perfEnd = performance.now();
	const endClock = new Date();
	const durationMs = Math.round(perfEnd - perfStart);

	console.log(`Start Time: ${startClock.toISOString()}`);
	console.log(`End Time:   ${endClock.toISOString()}`);
	console.log(`Elapsed:    ${durationMs} ms`);
	console.log('Model Output:');
	console.log(answer);

	return {
		label,
		startTime: startClock.toISOString(),
		endTime: endClock.toISOString(),
		elapsedMs: durationMs,
		output: answer,
	};
}

function writeResults(results) {
	try {
		if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

		// JSON for programmatic use
		fs.writeFileSync(RESULTS_JSON, JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2), 'utf8');

		// Markdown summary
		const lines = [];
		lines.push('# Week 1 — Multi-Model Results');
		lines.push('');
		lines.push('| Model | General (ms) | Code Review (ms) | Notes |');
		lines.push('| --- | ---: | ---: | --- |');
		for (const r of results) {
			const generalMs = r.general.elapsedMs;
			const reviewMs = r.review.elapsedMs;
			lines.push(`| ${r.model} | ${generalMs} | ${reviewMs} |  |`);
		}
		lines.push('');
		lines.push('## Observations');
		lines.push('- Fill in qualitative notes: coherence, code suggestions, factuality.');
		lines.push('- Record perceived resource usage (CPU/GPU fan, responsiveness).');

		fs.writeFileSync(RESULTS_MD, lines.join('\n'), 'utf8');
	} catch (e) {
		console.error('Failed to write results:', e);
	}
}

runTests().catch(console.error);
