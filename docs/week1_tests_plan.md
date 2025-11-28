# Week 1 Tests Plan

## Purpose
Validate that the Node.js client can reach the local Ollama server, submit prompts, capture responses, and log timing metrics for both general knowledge and code-review scenarios.

## Test Cases
1. **General LLM Reasoning**
	 - **Prompt:** “Explain in simple words what a Large Language Model is.”
	 - **Success Criteria:** Coherent explanation returned, response time recorded, no transport errors.
2. **Code Review Insight**
	 - **Input Snippet:**
		 ```javascript
		 function isEven(num) {
			 if (num % 2 === 0) return true;
			 return false;
		 }
		 ```
	 - **Prompt:** “Review this code. Is it correct? Can you improve it?”
	 - **Success Criteria:** Model acknowledges correctness, suggests idiomatic improvements, and timing data is captured.

## Manual Results Table
| Test Name | Response Time (ms) | Comments |
| --- | --- | --- |
| General knowledge prompt |  |  |
| Code review prompt |  |  |

Populate the table above after each run to capture empirical latency and qualitative observations.

## Week 1 Results Summary
| Model | General (ms) | Code Review (ms) | Notes |
| --- | ---: | ---: | --- |
| llama3 | 43765 | 28234 | Respuestas claras; latencia más alta |
| qwen2.5:7b | 28951 | 27418 | Coherente; buen equilibrio |
| deepseek-coder:6.7b | 32940 | 23125 | Muy sólido en sugerencias de código |
| mistral:7b | 18980 | 18295 | Más rápido en CPU; calidad adecuada |

Recommendation: For code-centric analysis, prefer `deepseek-coder:6.7b` (quality on code). If latency is the top priority on CPU, `mistral:7b` performed fastest. Full logs and details saved in `docs/results_week1.md` and `docs/results_week1.json`.
