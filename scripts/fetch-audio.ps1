param(
  [switch]$Force
)

$ErrorActionPreference = "Stop"

# Refresh PATH in case tools were installed via winget in another session
$machinePath = [Environment]::GetEnvironmentVariable("Path", "Machine")
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
$env:Path = "$machinePath;$userPath"

$repoRoot = Split-Path -Parent $PSScriptRoot
$audioDir = Join-Path $repoRoot "public\audio"
New-Item -ItemType Directory -Path $audioDir -Force | Out-Null

$ytdlp = (Get-Command yt-dlp -ErrorAction SilentlyContinue).Source
if (-not $ytdlp) {
  throw "yt-dlp not found in PATH. Install it with: winget install yt-dlp.yt-dlp"
}

$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) {
  throw "ffmpeg not found in PATH. Install it with: winget install yt-dlp.FFmpeg"
}
$ffmpegDir = Split-Path -Parent $ffmpeg

$tracks = @(
  @{ file = "01-lamour-impitoyable"; query = "Shiro Sagisu L'Amour Impitoyable Berserk OST"; reject = "(?i)(1\s*hour|10\s*hour|loop|slowed|reverb|8d|nightcore|cover|tutorial)" },
  @{ file = "02-blood-and-guts";     query = "Shiro Sagisu Blood and Guts Berserk Golden Age Arc OST"; reject = "(?i)(1\s*hour|10\s*hour|loop|slowed|reverb|8d|nightcore|cover|tutorial|closing\s*credits|piano|acoustic|music\s*box)" },
  @{ file = "03-my-brother";         query = "Shiro Sagisu My Brother Definitive Version Berserk OST"; reject = "(?i)(1\s*hour|10\s*hour|loop|slowed|reverb|8d|nightcore|cover|tutorial)" },
  @{ file = "04-guts-theme";         query = "Susumu Hirasawa Guts Theme Berserk OST"; reject = "(?i)(1\s*hour|10\s*hour|loop|slowed|reverb|8d|nightcore|cover|tutorial)" }
)

foreach ($t in $tracks) {
  $finalMp3 = Join-Path $audioDir "$($t.file).mp3"
  if (-not $Force -and (Test-Path $finalMp3)) {
    Write-Host "Skipping existing $($t.file).mp3 (use -Force to re-download)" -ForegroundColor DarkGray
    continue
  }

  Write-Host "Searching candidate for $($t.file) ..." -ForegroundColor Cyan
  $searchLines = & $ytdlp --flat-playlist --no-warnings --print "%(id)s`t%(duration)s`t%(title)s" "ytsearch10:$($t.query)"
  if ($LASTEXITCODE -ne 0 -or -not $searchLines) {
    throw "Search failed for $($t.file)"
  }

  $selectedId = $null
  $selectedTitle = $null
  $selectedDuration = $null
  $fallback = $null

  foreach ($line in $searchLines) {
    $parts = $line -split "`t", 3
    if ($parts.Count -lt 3) { continue }
    $id = $parts[0].Trim()
    $durRaw = $parts[1].Trim()
    $title = $parts[2].Trim()
    $dur = 0.0
    if (-not [double]::TryParse($durRaw, [ref]$dur)) { continue }

    if (-not $fallback -and $dur -ge 60 -and $dur -le 900) {
      $fallback = @{ id = $id; dur = $dur; title = $title }
    }

    if ($dur -ge 60 -and $dur -le 600 -and $title -notmatch $t.reject) {
      $selectedId = $id
      $selectedDuration = $dur
      $selectedTitle = $title
      break
    }
  }

  if (-not $selectedId -and $fallback) {
    $selectedId = $fallback.id
    $selectedDuration = $fallback.dur
    $selectedTitle = $fallback.title
  }

  if (-not $selectedId) {
    throw "No suitable video candidate (60..600s) found for $($t.file)"
  }

  Write-Host "  Selected: $selectedTitle ($([math]::Round($selectedDuration))s) [$selectedId]" -ForegroundColor DarkGray
  $outTemplate = Join-Path $audioDir "$($t.file).%(ext)s"
  $url = "https://www.youtube.com/watch?v=$selectedId"

  $dlArgs = @(
    "-x",
    "--audio-format", "mp3",
    "--audio-quality", "192K",
    "--postprocessor-args", "ffmpeg:-b:a 192k",
    "--no-playlist",
    "--ffmpeg-location", $ffmpegDir,
    "--print", "after_move:%(title)s | %(duration_string)s | %(filepath)s",
    "-o", $outTemplate,
    $url
  )
  & $ytdlp @dlArgs
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to download $($t.file) (exit $LASTEXITCODE)"
  }
}

Write-Host "All 4 Berserk soundtrack files ready in $audioDir" -ForegroundColor Green
