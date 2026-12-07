# CoffeeFlow API - Pruebas de carga con JMeter (examen). Requiere el backend en http://localhost:8081.
#   powershell -ExecutionPolicy Bypass -File .\pruebas-carga\ejecutar-jmeter-api.ps1
# Escenarios: carga de 50 usuarios (60 s) y estres de 200 usuarios (60 s). Resultados en resultados-api\<escenario>\
param([string]$Clave = $(if ($env:COFFEEFLOW_ADMIN_PASSWORD) { $env:COFFEEFLOW_ADMIN_PASSWORD } else { 'lucas2005jwt' }))
$ErrorActionPreference = 'Stop'
$raiz    = Split-Path $PSScriptRoot -Parent
$jmeter  = Join-Path $raiz 'herramientas\apache-jmeter-5.6.3\bin\jmeter.bat'
$plan    = Join-Path $PSScriptRoot 'CoffeeFlow_api_carga.jmx'
$salida  = Join-Path $PSScriptRoot 'resultados-api'
$escenarios = [ordered]@{ 'api-carga-50u' = 50; 'api-estres-200u' = 200 }
foreach ($e in $escenarios.Keys) {
    $dir = Join-Path $salida $e
    if (Test-Path $dir) { Remove-Item -Recurse -Force $dir }
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
    Write-Host "==> $e ($($escenarios[$e]) usuarios)" -ForegroundColor Cyan
    & $jmeter -n -t $plan "-Jusuarios=$($escenarios[$e])" '-Jrampa=10' '-Jduracion=60' "-Jclave=$Clave" -l (Join-Path $dir 'resultados.jtl') -e -o (Join-Path $dir 'reporte')
}
Write-Host 'Listo: resultados-api\' -ForegroundColor Green
