# Mini serveur web local pour RV40 (aucune installation necessaire).
# YouTube refuse de jouer depuis un fichier ouvert directement : ce serveur regle le probleme.
$ErrorActionPreference = 'Stop'
$root = [System.IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$port = 8040
$listener = New-Object System.Net.HttpListener
$started = $false
foreach ($p in 8040..8050) {
  try { $listener = New-Object System.Net.HttpListener; $listener.Prefixes.Add("http://localhost:$p/"); $listener.Start(); $port = $p; $started = $true; break } catch { }
}
if (-not $started) { Write-Host "Impossible de demarrer le serveur local."; exit 1 }
$url = "http://localhost:$port/"
Write-Host ""
Write-Host "  RV40 - 40 ans, 40 chansons"
Write-Host "  Le site est ouvert sur $url"
Write-Host "  (laissez cette fenetre ouverte pendant l'ecoute)"
Write-Host ""
Start-Process $url
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.svg'='image/svg+xml'; '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.webp'='image/webp'; '.gif'='image/gif'; '.woff2'='font/woff2'; '.mp3'='audio/mpeg'; '.m4a'='audio/mp4'; '.ogg'='audio/ogg'; '.wav'='audio/wav'; '.json'='application/json'; '.txt'='text/plain; charset=utf-8'; '.zip'='application/zip' }
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $res = $ctx.Response
  try {
    $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
    if ($path.EndsWith('/')) { $path += 'index.html' }
    $file = [System.IO.Path]::GetFullPath((Join-Path $root $path.TrimStart('/')))
    if ($file.StartsWith($root) -and (Test-Path $file -PathType Leaf)) {
      $ext = [System.IO.Path]::GetExtension($file).ToLower()
      $mime = 'application/octet-stream'
      if ($types.ContainsKey($ext)) { $mime = $types[$ext] }
      $res.ContentType = $mime
      $bytes = [System.IO.File]::ReadAllBytes($file)
      $res.ContentLength64 = $bytes.Length
      if ($ctx.Request.HttpMethod -ne 'HEAD') { $res.OutputStream.Write($bytes, 0, $bytes.Length) }
    } else { $res.StatusCode = 404 }
  } catch { $res.StatusCode = 500 }
  finally { $res.Close() }
}
