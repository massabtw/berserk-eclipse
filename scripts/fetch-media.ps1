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
if (-not $ytdlp) { throw "yt-dlp not found in PATH." }
$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) { throw "ffmpeg not found in PATH." }
$ffprobe = (Get-Command ffprobe -ErrorAction SilentlyContinue).Source
if (-not $ffprobe) { throw "ffprobe not found in PATH." }
$ffmpegDir = Split-Path -Parent $ffmpeg

$sources = @(
  @{ id = "XQ9qdj6OOaU"; url = "http://www.youtube.com/watch?v=XQ9qdj6OOaU" },
  @{ id = "nLtTFHUYgJI"; url = "http://www.youtube.com/watch?v=nLtTFHUYgJI" },
  @{ id = "9-df96qaBNY"; url = "http://www.youtube.com/watch?v=9-df96qaBNY" },
  @{ id = "uZRaDejYmuI"; url = "http://www.youtube.com/watch?v=uZRaDejYmuI" },
  @{ id = "5H5V55UUPgk"; url = "http://www.youtube.com/watch?v=5H5V55UUPgk" },
  @{ id = "5xUztfogDQI"; url = "http://www.youtube.com/watch?v=5xUztfogDQI" },
  @{ id = "PFhqFBAhNj8"; url = "http://www.youtube.com/watch?v=PFhqFBAhNj8" },
  @{ id = "LUXZqZhp1M4"; url = "http://www.youtube.com/watch?v=LUXZqZhp1M4" },
  @{ id = "kmuGGcw8NMQ"; url = "http://www.youtube.com/watch?v=kmuGGcw8NMQ" }
)

Write-Host "=== Downloading 9 source Live Wallpaper videos to temp-media/ ===" -ForegroundColor Cyan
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

# Unified photographic grading presets
$BW_INK = "scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,hue=s=0,eq=contrast=1.18:brightness=-0.02"
$DARK_CRIMSON = "scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,eq=contrast=1.12:saturation=1.08:brightness=-0.02"
$WHITE_SILENCE = "scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,hue=s=0,eq=contrast=1.12:brightness=0.03"
$ARMOR_CRIMSON = "crop=iw*0.92:ih*0.92:iw*0.04:ih*0.02,$DARK_CRIMSON"
$COLD_SILVER = "crop=iw*0.94:ih*0.94:iw*0.05:0,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,hue=s=0.12,eq=contrast=1.14:brightness=-0.03"

$clips = @(
  @{ out = "01-hooded-rain.mp4";     src = "XQ9qdj6OOaU"; start = "00:00:00";   end = "00:00:06";   vf = $BW_INK },
  @{ out = "02-griffith-dream.mp4";  src = "nLtTFHUYgJI"; start = "00:00:00";   end = "00:00:10";   vf = $BW_INK },
  @{ out = "03-eclipse-wall.mp4";    src = "9-df96qaBNY"; start = "00:00:00";   end = "00:00:12";   vf = $BW_INK },
  @{ out = "04-beast-darkness.mp4";  src = "uZRaDejYmuI"; start = "00:00:00";   end = "00:00:10";   vf = $DARK_CRIMSON },
  @{ out = "05-black-swordsman.mp4"; src = "5H5V55UUPgk"; start = "00:00:00";   end = "00:00:10";   vf = $BW_INK },
  @{ out = "06-consumed-rage.mp4";   src = "5xUztfogDQI"; start = "00:00:00";   end = "00:00:10";   vf = $DARK_CRIMSON },
  @{ out = "07-berserker-armor.mp4"; src = "PFhqFBAhNj8"; start = "00:00:00";   end = "00:00:10";   vf = $ARMOR_CRIMSON },
  @{ out = "08-white-silence.mp4";   src = "LUXZqZhp1M4"; start = "00:00:34.5"; end = "00:00:37.5"; vf = $WHITE_SILENCE },
  @{ out = "09-snow-epilogue.mp4";   src = "kmuGGcw8NMQ"; start = "00:00:00";   end = "00:00:12";   vf = $COLD_SILVER }
)

Write-Host "=== Encoding 9 unified 1080p 16:9 clips into public/media/ ===" -ForegroundColor Cyan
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
    "-vf", $c.vf,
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

Write-Host "=== Validating all 9 clips with ffprobe ===" -ForegroundColor Cyan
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
  $hasAudio = [bool]($aInfo -and $aInfo.Trim().Length -gt 0)

  Write-Host ("  {0,-24} | {1}x{2} | {3} frames | {4:N2}s | {5:N2} MB | audio={6}" -f $c.out, $width, $height, $frames, $dur, $sizeMB, $hasAudio) -ForegroundColor Green

  if ($width -ne 1920 -or $height -ne 1080 -or $frames -lt 10 -or $hasAudio) {
    Write-Host "    VALIDATION FAILED for $($c.out)!" -ForegroundColor Red
    $failed = $true
  }
}

if ($failed) {
  throw "One or more clips failed ffprobe validation. Keeping temp-media/ for inspection."
}

Write-Host "=== Cleaning up temp-media/ ===" -ForegroundColor Cyan
Remove-Item -LiteralPath $tempDir -Recurse -Force
Write-Host "All 9 unified 1080p clips ready in $mediaDir" -ForegroundColor Green
