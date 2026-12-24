$projectRoot = Split-Path -Parent $PSScriptRoot
$pagePath = Join-Path $projectRoot 'frontend\index.html'

if (-not (Test-Path -LiteralPath $pagePath)) {
    throw "未找到页面文件：$pagePath"
}

Start-Process -FilePath $pagePath
