param(
  [ValidateSet('dev', 'migrar', 'seed', 'build', 'typecheck', 'test', 'admin')]
  [string]$Tarefa = 'dev',
  [string]$Email,
  [switch]$Revogar
)

# Copia o banco local antes de migrar e guarda só as 5 cópias mais recentes.
function Backup-Database {
  $database = Join-Path $PSScriptRoot 'tmp/db.sqlite3'
  if (-not (Test-Path -LiteralPath $database)) { return }
  $backupDirectory = Join-Path $PSScriptRoot 'tmp/backups'
  New-Item -ItemType Directory -Force -Path $backupDirectory | Out-Null
  $backup = Join-Path $backupDirectory ('db-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.sqlite3')
  Copy-Item -LiteralPath $database -Destination $backup
  Write-Host "Backup do banco: $backup"
  Get-ChildItem -LiteralPath $backupDirectory -Filter 'db-*.sqlite3' |
    Sort-Object Name -Descending |
    Select-Object -Skip 5 |
    Remove-Item
}

# Aplica as migrations pendentes; sem pendências, o comando não altera nada.
function Invoke-Migrations {
  Backup-Database
  & node ace migration:run
  if ($LASTEXITCODE -ne 0) {
    throw 'As migrations falharam. O backup em tmp/backups guarda o banco de antes.'
  }
}

# Node 24 local: não altera a instalação global do computador.
$runtimeDirectory = Join-Path $PSScriptRoot '../.tools/node_modules/node/bin'
$previousPath = $env:PATH
try {
  if (Test-Path -LiteralPath (Join-Path $runtimeDirectory 'node.exe')) {
    $env:PATH = (Resolve-Path -LiteralPath $runtimeDirectory).Path + ';' + $env:PATH
  }
  $majorVersion = [int]((& node -p 'process.versions.node').Split('.')[0])
  if ($majorVersion -lt 24) {
    throw 'AdonisJS 7 precisa de Node 24+. Instale a versão LTS do Node.js.'
  }
  Push-Location -LiteralPath $PSScriptRoot
  try {
    if ($Tarefa -eq 'admin') {
      if ([string]::IsNullOrWhiteSpace($Email)) {
        throw 'Informe -Email com o e-mail de uma conta já cadastrada.'
      }
      $adminArguments = @('ace', 'bo:admin', $Email)
      if ($Revogar) { $adminArguments += '--revoke' }
      & node @adminArguments
    } elseif ($Tarefa -eq 'migrar') {
      Invoke-Migrations
    } elseif ($Tarefa -eq 'seed') {
      & node ace db:seed
    } else {
      # O site sempre sobe com o banco atualizado.
      if ($Tarefa -eq 'dev') { Invoke-Migrations }
      $localNpm = Join-Path $PSScriptRoot '../.tools/node_modules/npm/bin/npm-cli.js'
      if (Test-Path -LiteralPath $localNpm) {
        & node $localNpm run $Tarefa
      } else {
        & npm.cmd run $Tarefa
      }
    }
    $taskExitCode = $LASTEXITCODE
  } finally {
    Pop-Location
  }
} finally {
  $env:PATH = $previousPath
}
exit $taskExitCode
