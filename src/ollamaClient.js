'use strict';
require('dotenv').config();
const axios = require('axios');
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'llama3';
const DEFAULT_NUM_PREDICT = Number(process.env.OLLAMA_NUM_PREDICT || 256);
const DEFAULT_TEMPERATURE = Number(process.env.OLLAMA_TEMPERATURE || 0.2);
const http = axios.create({ baseURL: OLLAMA_BASE_URL, timeout: 120000, headers: { 'Content-Type': 'application/json' } });

/**
 * Generate a completion via Ollama /api/generate.
 * @param {string} prompt - The prompt to send to the model.
 * @param {object} [options]
 * @param {string} [options.model] - Model name (defaults to env OLLAMA_MODEL or 'llama3').
 * @param {boolean} [options.stream] - Whether to stream tokens (defaults to false).
 * @returns {Promise<string>} - The model response text.
 */
async function generateCompletion(prompt, options = {}) {
  if (typeof prompt !== 'string' || prompt.trim().length === 0) {
    throw new Error('Prompt must be a non-empty string');
  }
  const model = options.model || DEFAULT_MODEL;
  const stream = options.stream === true;
  const envNumGpu = process.env.OLLAMA_NUM_GPU;
  let numGpu = 0;
  if (typeof envNumGpu === 'string' && envNumGpu.trim() !== '') {
    const parsed = Number(envNumGpu);
    if (!Number.isNaN(parsed)) numGpu = parsed;
  }
  if (typeof options.num_gpu === 'number') {
    numGpu = options.num_gpu;
  }
  const numPredict = typeof options.num_predict === 'number' ? options.num_predict : DEFAULT_NUM_PREDICT;
  const temperature = typeof options.temperature === 'number' ? options.temperature : DEFAULT_TEMPERATURE;
  let payload = { model, prompt, stream, options: { num_gpu: numGpu, num_predict: numPredict, temperature } };
  try {
    const res = await http.post('/api/generate', payload);
    if (!res || !res.data) throw new Error('Empty response from Ollama');
    const data = res.data;
    if (typeof data.response === 'string' && data.response.length > 0) return data.response;
    return JSON.stringify(data, null, 2);
  } catch (err) {
    const serverMsg = err && err.response && err.response.data && err.response.data.error ? err.response.data.error : '';
    const gpuIssue = /cuda|gpu|device|cublas|cudnn|no suitable gpu/i.test(serverMsg);
    if (numGpu !== 0 && gpuIssue) {
      try {
        payload = { ...payload, options: { ...(payload.options || {}), num_gpu: 0 } };
        const retry = await http.post('/api/generate', payload);
        if (retry && retry.data && typeof retry.data.response === 'string') return retry.data.response;
        return JSON.stringify(retry && retry.data ? retry.data : {}, null, 2);
      } catch (retryErr) {
        err = retryErr;
      }
    }
    if (err && err.response) {
      const status = err.response.status;
      const body = JSON.stringify(err.response.data || {}, null, 2);
      throw new Error(`Ollama API error (HTTP ${status}) at ${OLLAMA_BASE_URL}/api/generate\nPayload model='${payload.model}', stream=${payload.stream}\nBody: ${body}`);
    }
    if (err && err.request) {
      throw new Error(`No response from Ollama at ${OLLAMA_BASE_URL}. Ensure service is running.`);
    }
    throw err;
  }
}
async function listModels() {
  try {
    const res = await http.get('/api/tags');
    const data = res && res.data ? res.data : {};
    const items = Array.isArray(data.models) ? data.models : [];
    return items.map(x => (x.name || '').trim()).filter(Boolean);
  } catch (e) {
    return [];
  }
}
async function ensureModelAvailable(name) {
  const models = await listModels();
  return models.includes(name);
}
module.exports = { generateCompletion, listModels, ensureModelAvailable };
