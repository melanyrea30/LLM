## Local LLM Code Analyst

### Run
- CPU:
```powershell
npm run test:cpu
```
- GPU (si está listo):
```powershell
npm run test:gpu
```

### Ejecución Rápida (una sola pregunta)
```powershell
npm run ask -- llama3 "¿Qué es la inteligencia artificial?"
```
Sin especificar modelo (usa `OLLAMA_MODEL`):
```powershell
npm run ask -- "Resume qué es un LLM"
```
Modo rápido (menos tokens):
```powershell
npm run quick -- llama3 "Define vector embedding"
```
Forzar CPU:
```powershell
npm run ask:cpu -- llama3 "¿Qué es la IA?"
```

### Preguntar a los 4 modelos a la vez
```powershell
npm run ask:all -- "Dime qué es la inteligencia artificial"
```
CPU:
```powershell
npm run askall:cpu -- "Dime qué es la inteligencia artificial"
```

### Menú con selección por número
Primero escribes la pregunta, luego eliges el/los modelos:
```powershell
npm run choose
# Ejemplo selección:
# Opción > 1,3   (mistral y qwen)
# Opción > A     (todos los instalados)
```
Forzar CPU:
```powershell
npm run choose:cpu
```

### Alias PowerShell (`llm`)
Usa el script `llm.ps1` para lanzar interactivo o preguntar rápido:
```powershell
./llm.ps1 llama3 "¿Qué es la IA?"   # pregunta con modelo
./llm.ps1 "¿Qué es la IA?"          # usa modelo por defecto
./llm.ps1                            # abre modo interactivo
```
Opcional: añade alias permanente en tu perfil PowerShell:
```powershell
$profile                      # muestra ruta del perfil
ni -ItemType File -Path $profile -Force
Add-Content $profile "function llm { param([string]$m,[string]$p); & '$(Resolve-Path .\llm.ps1)' $m $p }"
. $profile                    # recargar perfil
llm "Dime qué es un LLM"    # probar
```

### Benchmarks simplificados
### Modo Interactivo (un solo comando)
Inicia menú para elegir modelo, prompt, modo rápido, revisión de archivo:
```powershell
npm start
```
Alias alternativo con script PowerShell:
```powershell
./llm.ps1            # entra modo interactivo
./llm.ps1 llama3 "¿Qué es un embedding?"  # pregunta directa
./llm.ps1 "Resume un LLM"                 # usa modelo por defecto
```
Comandos dentro del modo interactivo:
- `:models` lista modelos
- `:gpu` / `:cpu` alterna dispositivo
- `:quick` / `:normal` tokens 128 / estándar
- Prefijos prompt: `!` rápido, `@ruta` code review archivo
- `exit` salir
```powershell
npm run bench        # GPU según entorno
npm run bench:cpu    # Fuerza CPU
```

### Models
- Lista por defecto: `llama3`, `qwen2.5:7b`, `deepseek-coder:6.7b`, `mistral:7b`.
- Personalizar:
```powershell
$env:OLLAMA_MODELS="mistral:7b,deepseek-coder:6.7b"; npm run test:cpu
```

### Prompts
- General:
```powershell
$env:PROMPT_GENERAL="Tu pregunta"; npm run test:cpu
```
- Code review (archivo):
```powershell
$env:PROMPT_CODE_FILE="src\ollamaClient.js"; npm run test:cpu
```

### Variables de Entorno con .env
1. Copia `.env.example` a `.env` y ajusta.
2. Las variables se cargan automáticamente (dotenv).
3. Ejecuta directamente los scripts sin redefinir cada vez.

### Resultados
- `docs/results_week1.md`
- `docs/results_week1.json`
