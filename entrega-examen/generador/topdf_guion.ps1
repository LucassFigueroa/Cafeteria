$ErrorActionPreference = 'Stop'
$docx = 'C:\Users\Central Gamer\Documents\Cafeteria\entrega-examen\guion\Guion_y_Guia_Defensa_CoffeeFlow.docx'
$pdf  = 'C:\Users\Central Gamer\Documents\Cafeteria\entrega-examen\guion\Guion_y_Guia_Defensa_CoffeeFlow.pdf'
$job = Start-Job -ScriptBlock {
    param($docx, $pdf)
    $w = New-Object -ComObject Word.Application
    $w.Visible = $false; $w.DisplayAlerts = 0
    try {
        $d = $w.Documents.Open($docx)
        $d.Repaginate()
        foreach ($t in $d.TablesOfContents) { $t.Update() }
        $d.Fields.Update() | Out-Null
        $d.Repaginate()
        foreach ($t in $d.TablesOfContents) { $t.Update() }
        $d.Save()
        $d.ExportAsFixedFormat($pdf, 17)
        $n = $d.ComputeStatistics(2)
        $d.Close(0)
        "paginas=$n"
    } finally { $w.Quit() }
} -ArgumentList $docx, $pdf
if (Wait-Job $job -Timeout 150) { Receive-Job $job } else { Stop-Job $job; 'TIMEOUT'; Get-Process WINWORD -ErrorAction SilentlyContinue | Stop-Process -Force }
