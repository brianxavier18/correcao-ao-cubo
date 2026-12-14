param(
  [switch]$CleanOld
)

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$manifestPath = Join-Path $root "manifest.json"
$manifest = Get-Content -Path $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
$version = $manifest.version

if (-not $version) {
  throw "Campo 'version' não encontrado em manifest.json."
}

$jsFiles = @("background.js", "local-dict.js", "content.js", "popup.js")
if (Get-Command node -ErrorAction SilentlyContinue) {
  foreach ($f in $jsFiles) {
    $full = Join-Path $root $f
    & node --check $full
    if ($LASTEXITCODE -ne 0) {
      throw "Erro de sintaxe em $f"
    }
  }
  $testFile = Join-Path $root "tests\rules.test.js"
  if (Test-Path $testFile) {
    & node $testFile
    if ($LASTEXITCODE -ne 0) {
      throw "Testes unitários falharam!"
    }
  }
}

$outName = "correcao-ao-cubo-v$version.zip"
$outPath = Join-Path $root $outName

if ($CleanOld) {
  Get-ChildItem -Path $root -Filter "correcao-ao-cubo-v*.zip" |
    Where-Object { $_.Name -ne $outName } |
    Remove-Item -Force
}

$files = @(
  "manifest.json",
  "background.js",
  "local-dict.js",
  "content.js",
  "popup.html",
  "popup.js",
  "styles.css",
  "icons/icon16.png",
  "icons/icon48.png",
  "icons/icon64.png",
  "icons/icon128.png"
)

python -c @"
import zipfile, os, sys
root = sys.argv[1]
out_path = sys.argv[2]
files = sys.argv[3:]
with zipfile.ZipFile(out_path, 'w', zipfile.ZIP_DEFLATED) as zf:
    for rel in files:
        full = os.path.join(root, rel.replace('/', os.sep))
        if not os.path.exists(full):
            raise FileNotFoundError(full)
        zf.write(full, arcname=rel)
print(f'Pacote gerado: {out_path} ({os.path.getsize(out_path)} bytes)')
"@ $root $outPath @files
