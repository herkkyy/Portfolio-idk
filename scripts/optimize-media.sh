#!/usr/bin/env bash
# Transcodes Rizky's raw media into web-ready assets under public/media.
# Source folders are read-only: nothing in "Visual & Document Assets" or
# "MotionLab PR Creative Works" is modified.
set -euo pipefail
FF="${FFMPEG:-ffmpeg}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
V="$ROOT/Visual & Document Assets"
M="$ROOT/MotionLab PR Creative Works"
OUT="$ROOT/public/media"
mkdir -p "$OUT/work" "$OUT/motionlab" "$OUT/about"

vid() { # in out width crf audio(yes|no)
  local a=(-an); [[ "$5" == yes ]] && a=(-c:a aac -b:a 128k -ac 2)
  "$FF" -hide_banner -loglevel error -y -i "$1" -vf "scale=$3:-2:flags=lanczos,format=yuv420p" \
    -c:v libx264 -preset slow -crf "$4" -profile:v high -movflags +faststart "${a[@]}" "$2"
  echo "video  $(basename "$2")  $(du -h "$2" | cut -f1)"
}
poster() { # in out time width
  "$FF" -hide_banner -loglevel error -y -ss "$3" -i "$1" -frames:v 1 -vf "scale=$4:-2:flags=lanczos" -q:v 3 "$2"
  echo "poster $(basename "$2")"
}

# Selected work previews (muted, play one at a time)
vid "$V/ObatIn_Final_1080p.mp4"           "$OUT/work/obatin.mp4"          1280 27 no &
vid "$V/WarehouseTrack_Preview_1080p.mp4" "$OUT/work/warehouse-track.mp4" 1280 27 no &
vid "$V/PelitaBahagia_CMS_1080p.mp4"      "$OUT/work/pelita-bahagia.mp4"  1280 27 no &
wait
poster "$V/ObatIn_Final_1080p.mp4"           "$OUT/work/obatin.jpg"          6.2  1600
poster "$V/WarehouseTrack_Preview_1080p.mp4" "$OUT/work/warehouse-track.jpg" 10.2 1600
poster "$V/PelitaBahagia_CMS_1080p.mp4"      "$OUT/work/pelita-bahagia.jpg"  6.4  1600

# MotionLab reels (silent ones stay silent)
vid "$M/klepon_bumper_preview.mp4" "$OUT/motionlab/klepon-bumper.mp4"   1600 25 no &
vid "$M/Oprec_MOTION_11_FIX.mp4"   "$OUT/motionlab/oprec-videotron.mp4" 1440 29 no &
wait
vid "$M/H-7 open recruitment.MOV"  "$OUT/motionlab/h7-teaser.mp4"       1600 29 yes &
vid "$M/Hari -H recruitment.mp4"   "$OUT/motionlab/hari-h-reel.mp4"     720  29 yes &
wait
poster "$M/klepon_bumper_preview.mp4" "$OUT/motionlab/klepon-bumper.jpg"   5.2  1600
poster "$M/Oprec_MOTION_11_FIX.mp4"   "$OUT/motionlab/oprec-videotron.jpg" 3.6  1600
poster "$M/H-7 open recruitment.MOV"  "$OUT/motionlab/h7-teaser.jpg"       22.6 1600
poster "$M/Hari -H recruitment.mp4"   "$OUT/motionlab/hari-h-reel.jpg"     4.4  900

# Mobile cards use silent streams. The screening room keeps the full reels.
mkdir -p "$OUT/motionlab/preview"
for reel in "$OUT/motionlab/"*.mp4; do
  "$FF" -hide_banner -loglevel error -y -i "$reel" -an \
    -vf 'fps=30,scale=800:800:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos,format=yuv420p' \
    -c:v libx264 -preset slow -crf 25 -movflags +faststart "$OUT/motionlab/preview/$(basename "$reel")"
done

# Portrait
"$FF" -hide_banner -loglevel error -y -i "$V/personnal photo.jpg" -vf "scale=1200:-2:flags=lanczos" -q:v 3 "$OUT/about/rizky-herly.jpg"
echo "portrait done"
du -sh "$OUT"
