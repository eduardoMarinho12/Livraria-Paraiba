$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $MyInvocation.MyCommand.Path

function Find-Node {
  $node = Get-Command node -ErrorAction SilentlyContinue
  if ($node) { return $node.Source }
  $locations = @("$env:ProgramFiles\nodejs\node.exe", "$env:LOCALAPPDATA\Programs\nodejs\node.exe")
  foreach ($location in $locations) { if (Test-Path $location) { return $location } }
  return $null
}

$nodePath = Find-Node
if ($nodePath) {
  $nodeVersionText = (& $nodePath --version).Trim().TrimStart('v')
  if ([int]($nodeVersionText.Split('.')[0]) -lt 20) {
    Write-Host 'A versão instalada do Node.js é antiga; tentando atualizá-la...' -ForegroundColor Yellow
    $nodePath = $null
  }
}
if (-not $nodePath) {
  $winget = Get-Command winget -ErrorAction SilentlyContinue
  if (-not $winget) {
    Write-Host 'Node.js não foi encontrado e o winget não está disponível. Instale Node.js 20 ou superior em https://nodejs.org/ e execute este arquivo novamente.' -ForegroundColor Red
    Read-Host 'Pressione Enter para fechar'
    exit 1
  }
  Write-Host 'Instalando Node.js LTS (necessário para iniciar o projeto)...' -ForegroundColor Cyan
  & $winget.Source install --id OpenJS.NodeJS.LTS --exact --accept-package-agreements --accept-source-agreements --force
  if ($LASTEXITCODE -ne 0) { throw 'A instalação do Node.js não foi concluída.' }
  $env:Path = "$env:ProgramFiles\nodejs;$env:LOCALAPPDATA\Programs\nodejs;$env:Path"
  $nodePath = Find-Node
if ($nodePath) {
  $nodeVersionText = (& $nodePath --version).Trim().TrimStart('v')
  if ([int]($nodeVersionText.Split('.')[0]) -lt 20) {
    Write-Host 'A versão instalada do Node.js é antiga; tentando atualizá-la...' -ForegroundColor Yellow
    $nodePath = $null
  }
}
  if (-not $nodePath) { throw 'Node.js foi instalado. Feche esta janela, abra-a novamente e execute iniciar.ps1 mais uma vez.' }
}

$npmPath = Join-Path (Split-Path -Parent $nodePath) 'npm.cmd'
if (-not (Test-Path $npmPath)) { $npmPath = (Get-Command npm -ErrorAction SilentlyContinue).Source }
if (-not $npmPath) { throw 'npm não foi encontrado junto com Node.js.' }
Write-Host 'Preparando dependências e iniciando a Livraria Paraíba...' -ForegroundColor Green
Push-Location $project
try { & $npmPath run dev; if ($LASTEXITCODE -ne 0) { throw 'O projeto foi encerrado com erro.' } }
finally { Pop-Location }


