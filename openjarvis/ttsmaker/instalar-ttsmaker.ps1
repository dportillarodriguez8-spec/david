# Añade las voces de TTSMaker a OpenJarvis (Windows).
# Uso, en PowerShell:
#   irm https://raw.githubusercontent.com/dportillarodriguez8-spec/david/refs/heads/claude/amazing-ramanujan-3f6d3z/openjarvis/ttsmaker/instalar-ttsmaker.ps1 | iex
# Vuelve a ejecutarlo después de `jarvis self-update`, que puede borrar el cambio.

$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072  # TLS 1.2
$speech = Join-Path $env:LOCALAPPDATA "OpenJarvis\src\src\openjarvis\speech"
if (-not (Test-Path $speech)) {
    throw "No encuentro OpenJarvis en $speech. Instalalo primero."
}

$url = "https://raw.githubusercontent.com/dportillarodriguez8-spec/david/refs/heads/claude/amazing-ramanujan-3f6d3z/openjarvis/ttsmaker/ttsmaker_tts.py"
Invoke-WebRequest $url -OutFile (Join-Path $speech "ttsmaker_tts.py") -UseBasicParsing

$init = Join-Path $speech "__init__.py"
$text = [IO.File]::ReadAllText($init)
if ($text -notmatch '"ttsmaker_tts"') {
    $new = $text -replace '"openai_tts"\):', '"openai_tts", "ttsmaker_tts"):'
    if ($new -eq $text) {
        throw "No pude registrar TTSMaker: OpenJarvis ha cambiado ese archivo."
    }
    [IO.File]::WriteAllText($init, $new)
}

Write-Host "TTSMaker instalado en OpenJarvis." -ForegroundColor Green
if (-not $env:TTSMAKER_TOKEN) {
    Write-Host 'Falta tu token: setx TTSMAKER_TOKEN "TU_TOKEN" y abre una PowerShell nueva.' -ForegroundColor Yellow
}
