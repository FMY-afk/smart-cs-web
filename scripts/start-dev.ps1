$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectRoot

$jbrPath = 'D:\java-24\IntelliJ IDEA Community Edition 2025.2.1\jbr'
if ((-not $env:JAVA_HOME) -and (Test-Path -LiteralPath $jbrPath)) {
    $env:JAVA_HOME = $jbrPath
}

$javaExe = Join-Path $env:JAVA_HOME 'bin\java.exe'
if (-not (Test-Path -LiteralPath $javaExe)) {
    throw '未找到 JDK 21。请安装 JDK 21，或设置 JAVA_HOME 后重试。'
}

$healthUrl = 'http://127.0.0.1:8080/api/health'
$pageUrl = 'http://localhost:8080/'

function Test-BackendReady {
    try {
        $res = Invoke-RestMethod -Uri $healthUrl -TimeoutSec 2
        return $res.code -eq 200
    } catch {
        return $false
    }
}

if (-not (Test-BackendReady)) {
    Write-Host '正在启动 Spring Boot 后端，首次运行需要下载 Maven 依赖，请耐心等待...'
    Start-Process -FilePath 'cmd.exe' `
        -ArgumentList '/k', 'mvnw.cmd spring-boot:run' `
        -WorkingDirectory $projectRoot
} else {
    Write-Host '后端已在运行，直接打开页面。'
}

$ready = $false
for ($i = 0; $i -lt 90; $i++) {
    Start-Sleep -Seconds 2
    if (Test-BackendReady) {
        $ready = $true
        break
    }
}

if (-not $ready) {
    throw '后端在 180 秒内未启动成功，请查看弹出的 Maven 窗口中的错误信息。'
}

Start-Process -FilePath $pageUrl
Write-Host "客服工作台已打开：$pageUrl"
