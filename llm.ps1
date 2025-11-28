Param(
  [string]$Model,
  [string]$Prompt
)
if (-not $Prompt) {
  npm start
  exit $LASTEXITCODE
}
if (-not $Model) {
  npm run ask -- "$Prompt"
  exit $LASTEXITCODE
}
npm run ask -- $Model "$Prompt"