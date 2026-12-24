$ErrorActionPreference = "Stop"

# Refresh PATH in case tools were installed via winget in another session
$machinePath = [Environment]::GetEnvironmentVariable("Path", "Machine")
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
$env:Path = "$machinePath;$userPath"

$repoRoot = Split-Path -Parent $PSScriptRoot
$tempDir = Join-Path $repoRoot "temp-media"
$mediaDir = Join-Path $repoRoot "public\media"

New-Item -ItemType Directory -Path $tempDir -Force | Out-Null
New-Item -ItemType Directory -Path $mediaDir -Force | Out-Null

$ytdlp = (Get-Command yt-dlp -ErrorAction SilentlyContinue).Source
if (-not $ytdlp) {
  throw "yt-dlp not found in PATH."
}
$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) {
  throw "ffmpeg not found in PATH."
}
$ffprobe = (Get-Command ffprobe -ErrorAction SilentlyContinue).Source
if (-not $ffprobe) {
  throw "ffprobe not found in PATH."
}
$ffmpegDir = Split-Path -Parent $ffmpeg

$sources = @(
  @{ id = "XQ9qdj6OOaU"; url = "http://www.youtube.com/watch?v=XQ9qdj6OOaU" },
  @{ id = "UssYxB08IDw"; url = "http://www.youtube.com/watch?v=UssYxB08IDw" },
  @{ id = "LUXZqZhp1M4"; url = "http://www.youtube.com/watch?v=LUXZqZhp1M4" },
  @{ id = "bJhm4BWngjU"; url = "http://www.youtube.com/watch?v=bJhm4BWngjU" },
  @{ id = "W2ISczg3pm0"; url = "http://www.youtube.com/watch?v=W2ISczg3pm0" }
)

Write-Host "=== Downloading 5 source Manga Animation videos to temp-media/ ===" -ForegroundColor Cyan
foreach ($s in $sources) {
  $outFile = Join-Path $tempDir "$($s.id).mp4"
  if (Test-Path $outFile) {
    Write-Host "  Cached: $($s.id).mp4" -ForegroundColor DarkGray
    continue
  }
  Write-Host "  Downloading $($s.id) ..." -ForegroundColor Cyan
  $dlArgs = @(
    "-f", "bv*[height<=1080][ext=mp4]/bv*[height<=1080]/b",
    "--no-playlist",
    "--no-warnings",
    "--ffmpeg-location", $ffmpegDir,
    "-o", $outFile,
    $s.url
  )
  & $ytdlp @dlArgs
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path $outFile)) {
    throw "Failed to download $($s.url) (exit $LASTEXITCODE)"
  }
}

$clips = @(
  @{ out = "01-hooded-rain.mp4";         src = "XQ9qdj6OOaU"; start = "00:00:00"; end = "00:00:06" },
  @{ out = "02-griffith-dream.mp4";      src = "UssYxB08IDw"; start = "00:00:49"; end = "00:00:51.5" },
  @{ out = "03-behelit-omen.mp4";        src = "LUXZqZhp1M4"; start = "00:00:46"; end = "00:00:48.5" },
  @{ out = "04-femto-eclipse.mp4";       src = "bJhm4BWngjU"; start = "00:00:54"; end = "00:00:58.5" },
  @{ out = "05-eclipse-blood.mp4";       src = "LUXZqZhp1M4"; start = "00:01:05"; end = "00:01:10" },
  @{ out = "06-black-swordsman-rain.mp4";src = "LUXZqZhp1M4"; start = "00:00:31"; end = "00:00:33.5" },
  @{ out = "07-berserker-armor.mp4";     src = "LUXZqZhp1M4"; start = "00:00:07"; end = "00:00:15" },
  @{ out = "08-berserker-rage.mp4";      src = "LUXZqZhp1M4"; start = "00:00:17"; end = "00:00:23.5" },
  @{ out = "09-white-silence.mp4";       src = "LUXZqZhp1M4"; start = "00:00:34"; end = "00:00:39.5" },
  @{ out = "10-flower-epilogue.mp4";     src = "W2ISczg3pm0"; start = "00:00:21"; end = "00:00:32.5" }
)

Write-Host "=== Slicing 10 clean 1080p 16:9 clips into public/media/ ===" -ForegroundColor Cyan
foreach ($c in $clips) {
  $inFile = Join-Path $tempDir "$($c.src).mp4"
  $outFile = Join-Path $mediaDir $c.out
  Write-Host "  Encoding $($c.out) [$($c.start) -> $($c.end)] ..." -ForegroundColor Cyan

  $ffArgs = @(
    "-hide_banner",
    "-loglevel", "error",
    "-i", $inFile,
    "-ss", $c.start,
    "-to", $c.end,
    "-an",
    "-vf", "scale='min(1920,iw)':-2:flags=lanczos",
    "-c:v", "libx264",
    "-preset", "slow",
    "-crf", "16",
    "-pix_fmt", "yuv420p",
    "-movflags", "+faststart",
    "-y",
    $outFile
  )
  & $ffmpeg @ffArgs
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path $outFile)) {
    throw "ffmpeg failed encoding $($c.out) (exit $LASTEXITCODE)"
  }
}

Write-Host "=== Validating all 10 clips with ffprobe ===" -ForegroundColor Cyan
$failed = $false
foreach ($c in $clips) {
  $outFile = Join-Path $mediaDir $c.out
  $item = Get-Item $outFile
  $sizeMB = [math]::Round($item.Length / 1MB, 2)

  $vInfo = & $ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=width,height,nb_read_frames,duration -of default=noprint_wrappers=1 $outFile
  $aInfo = & $ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 $outFile

  $width = 0; $height = 0; $frames = 0; $dur = 0.0
  foreach ($line in $vInfo) {
    if ($line -match "^width=(\d+)") { $width = [int]$matches[1] }
    if ($line -match "^height=(\d+)") { $height = [int]$matches[1] }
    if ($line -match "^nb_read_frames=(\d+)") { $frames = [int]$matches[1] }
    if ($line -match "^duration=([\d\.]+)") { $dur = [double]$matches[1] }
  }
  $ar = if ($height -gt 0) { [math]::Round($width / $height, 3) } else { 0 }
  $hasAudio = [bool]($aInfo -and $aInfo.Trim().Length -gt 0)

  Write-Host ("  {0,-28} | {1}x{2} (ar={3}) | {4} frames | {5:N2}s | {6:N2} MB | audio={7}" -f $c.out, $width, $height, $ar, $frames, $dur, $sizeMB, $hasAudio) -ForegroundColor Green

  if ($frames -lt 10 -or $hasAudio -or $ar -lt 1.65 -or $ar -gt 1.90) {
    Write-Host "    VALIDATION FAILED for $($c.out)!" -ForegroundColor Red
    $failed = $true
  }
}

if ($failed) {
  throw "One or more clips failed ffprobe validation. Keeping temp-media/ for inspection."
}

Write-Host "=== Cleaning up temp-media/ ===" -ForegroundColor Cyan
Remove-Item -LiteralPath $tempDir -Recurse -Force
Write-Host "All 10 clean 16:9 manga animation clips ready in $mediaDir" -ForegroundColor Green
