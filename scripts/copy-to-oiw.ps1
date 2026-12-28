# .\copy-to-oiw.ps1 -ProjectRoot 'D:\Projects'
param([string]$ProjectRoot)
$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($ProjectRoot) -or
    $ProjectRoot -notmatch '^[a-zA-Z]:[\\/]' -or
    [System.Management.Automation.WildcardPattern]::ContainsWildcardCharacters($ProjectRoot) -or
    -not (Test-Path -LiteralPath $ProjectRoot -PathType Container)) {
    throw '请用 -ProjectRoot 指定已有的本地绝对目录，不能包含通配符。'
}
$helper = Join-Path $PSScriptRoot 'copy-to-oiw.cjs'
& node $helper $ProjectRoot --confirm
exit $LASTEXITCODE
