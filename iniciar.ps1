param(
  [ValidateSet('dev', 'build', 'typecheck', 'test', 'admin')]
  [string]$Tarefa = 'dev',
  [string]$Email,
  [switch]$Revogar
)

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
    } else {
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
