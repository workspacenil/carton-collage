<#
.SYNOPSIS
  Canalizacion completa de un video carton-collage: voz Dani -> alineado -> tiempos -> render.

.DESCRIPTION
  Pasos:
    1. scripts\tts_dani.py      (VoiceStudio voz Dani + faster-whisper) -> audio + .words.json
    2. scripts\build_timing.py  -> remotion\src\data\<id>.json (+ narracion montada)
    3. render.ps1               -> bocetos\<id>.mp4 (o solo stills con -SoloStill)

  Los pasos 1-2 usan el Python de venv-motion de edit-labs-ai (tiene faster-whisper y numpy).
  La composicion por defecto es la del guion (campo "composicion"; BocetoApolo13H =
  horizontal 1920x1080, BocetoApolo13V = variante vertical 1080x1920).

.EJEMPLOS
  .\scripts\pipeline.ps1
  .\scripts\pipeline.ps1 -Guion plantillas\guion-apolo13.json -SkipTts
  .\scripts\pipeline.ps1 -SoloStill 195
  .\scripts\pipeline.ps1 -Composicion BocetoApolo13V -Out bocetos\apolo13_vertical.mp4
#>
param(
  [string]$Guion = "plantillas\guion-apolo13.json",
  [string]$Python = "$env:USERPROFILE\.local\share\edit-labs-ai\venv-motion\Scripts\python.exe",
  [string]$Composicion = "",
  [string]$Out = "",
  [switch]$SkipTts,
  [switch]$SkipRender,
  [int]$SoloStill = -1,
  [double]$Escala = 1.0
)

$ErrorActionPreference = "Stop"
$env:Path = [System.Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path', 'User')
$env:PYTHONUTF8 = '1'
$env:PYTHONIOENCODING = 'utf-8'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not (Test-Path $Python)) { throw "No existe el Python $Python" }
$g = Get-Content $Guion -Raw -Encoding UTF8 | ConvertFrom-Json
$id = $g.id
if (-not $Composicion) { $Composicion = if ($g.composicion) { $g.composicion } else { "BocetoApolo13H" } }

Write-Host "== 1/3 voz Dani ($id)" -ForegroundColor Cyan
if ($SkipTts) {
  & $Python "scripts\tts_dani.py" --guion $Guion --remotion "remotion" --skip-tts
} else {
  & $Python "scripts\tts_dani.py" --guion $Guion --remotion "remotion"
}
if ($LASTEXITCODE -ne 0) { throw "tts_dani.py fallo ($LASTEXITCODE)" }

Write-Host "== 2/3 tiempos y narracion ($id)" -ForegroundColor Cyan
& $Python "scripts\build_timing.py" --guion $Guion --remotion "remotion" --narracion
if ($LASTEXITCODE -ne 0) { throw "build_timing.py fallo ($LASTEXITCODE)" }

if ($SkipRender) { exit 0 }

Write-Host "== 3/3 render Remotion" -ForegroundColor Cyan
$rargs = @{ Guion = $Guion; Composicion = $Composicion; Escala = $Escala }
if ($Out) { $rargs.Out = $Out }
if ($SoloStill -ge 0) { $rargs.Still = $SoloStill }
& "$PSScriptRoot\render.ps1" @rargs
