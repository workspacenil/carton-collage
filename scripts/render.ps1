<#
.SYNOPSIS
  Renderiza un video (o un still) de carton-collage con Remotion.

.DESCRIPTION
  Lee el guion (plantillas\guion-<tema>.json) para sacar el id y la composicion
  por defecto (campo "composicion", p. ej. BocetoApolo13H horizontal; usa
  BocetoApolo13V para la variante vertical). Por defecto el mp4 sale en
  bocetos\<id>.mp4 y los stills en bocetos\stills\<id>_f<frame>.png.

.EJEMPLOS
  .\scripts\render.ps1
  .\scripts\render.ps1 -Guion plantillas\guion-apolo13.json -Out bocetos\apolo13.mp4
  .\scripts\render.ps1 -Composicion BocetoApolo13V -Out bocetos\apolo13_vertical.mp4
  .\scripts\render.ps1 -Still 195 -Out bocetos\stills\s1.png
  .\scripts\render.ps1 -Escala 0.5 -Out bocetos\apolo13_borrador.mp4
#>
param(
  [string]$Guion = "plantillas\guion-apolo13.json",
  [string]$Composicion = "",
  [string]$Out = "",
  [int]$Still = -1,
  [double]$Escala = 1.0,
  [int]$Crf = 17,
  [int]$Concurrency = 0,
  [switch]$SinAudio
)

$ErrorActionPreference = "Stop"
$env:Path = [System.Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path', 'User')
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not (Test-Path $Guion)) { throw "No existe el guion $Guion" }
$g = Get-Content $Guion -Raw -Encoding UTF8 | ConvertFrom-Json
$id = $g.id
if (-not $Composicion) { $Composicion = if ($g.composicion) { $g.composicion } else { "BocetoApolo13H" } }
if (-not $Out) {
  if ($Still -ge 0) { $Out = "bocetos\stills\${id}_f$Still.png" } else { $Out = "bocetos\$id.mp4" }
}
$outAbs = if ([System.IO.Path]::IsPathRooted($Out)) { $Out } else { Join-Path $root $Out }
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $outAbs) | Out-Null
# Remotion acepta rutas absolutas; se normalizan a "/" para evitar problemas con espacios.
$rel = $outAbs.Replace('\', '/')

Set-Location (Join-Path $root "remotion")
if ($Still -ge 0) {
  npx remotion still src/index.ts $Composicion $rel --frame=$Still --image-format=png
} else {
  $remArgs = @(
    "remotion", "render", "src/index.ts", $Composicion, $rel,
    "--codec=h264", "--crf=$Crf", "--pixel-format=yuv420p",
    "--audio-codec=aac", "--audio-bitrate=192k"
  )
  if ($Escala -ne 1.0) { $remArgs += "--scale=$Escala" }
  if ($Concurrency -gt 0) { $remArgs += "--concurrency=$Concurrency" }
  if ($SinAudio) { $remArgs += "--muted" }
  npx @remArgs
}
if ($LASTEXITCODE -ne 0) { throw "Remotion termino con codigo $LASTEXITCODE" }
Write-Host "OK -> $outAbs"
