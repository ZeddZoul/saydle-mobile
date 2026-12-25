#!/usr/bin/env bash
# Regenerate the app icons from scripts/icons.html.
#
# Headless Chrome rather than an image library, for one reason: it is the only
# thing on a stock Mac that can set type in our actual Fraunces TTF. The old
# hand-made logo.png was in some other face, which is why the splash never
# matched the landing screen.
#
# Sizing is load-bearing — see the note in CLAUDE.md. Android shows only the
# central 72dp of the 108dp adaptive canvas, so check the result against a mask
# before shipping it; the bubble has to clear the circle by its corners.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# Absolute, because the rendered copy lives in a temp dir: a relative font URL
# resolves against *that* directory, fails, and Chrome quietly falls back to a
# system serif — producing an icon that looks plausible and is not our typeface.
font="file://$root/widgets/fonts/Fraunces_700Bold.ttf"

# Palette per theme, mirroring theme/themes.js.
#   slug|page|bubble|ink on the bubble
THEMES=(
  "dawn|#ffe9e4|#ff6f61|#38223a"
  "blush|#fff1e6|#f2a07f|#3a2430"
  "sage|#eaf1e5|#8fbc97|#26332a"
  "sky|#e6f0f8|#86b7de|#1f2e3d"
  "dusk|#2e1f33|#6a4366|#fff1ee"
  "midnight|#131a26|#2f4d70|#eaf0f7"
)

palette () { # <slug> -> sets PAGE BUBBLE INK
  local row
  for row in "${THEMES[@]}"; do
    if [ "${row%%|*}" = "$1" ]; then
      IFS='|' read -r _ PAGE BUBBLE INK <<< "$row"
      return 0
    fi
  done
  echo "unknown theme: $1" >&2
  return 1
}

shot () { # <body class> <out> [extra chrome flags]
  sed -e "s/BODY_CLASS/$1/" -e "s|FONT_URL|$font|" \
      -e "s|PAGE;|$PAGE;|" -e "s|BUBBLE;|$BUBBLE;|" -e "s|INK;|$INK;|" \
      "$root/scripts/icons.html" > "$tmp/render.html"
  "$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --screenshot="$2" --window-size=1024,1024 ${3:-} "file://$tmp/render.html" 2>/dev/null
}

# The default set, in the default theme.
palette dawn
shot "full" "$root/assets/icon.png"
shot "safe"       "$root/assets/adaptive-icon.png"   --default-background-color=00000000

# One flat colour with the letter cut out: Android tints this icon by its alpha,
# so an S drawn on the bubble in a second colour would vanish into it. Drawn in
# two colours, then the S's colour is turned into transparency.
BUBBLE="#000000" INK="#ffffff"
shot "safe mono"  "$tmp/mono.png" --default-background-color=00000000
ffmpeg -v error -y -i "$tmp/mono.png" \
  -vf "format=rgba,geq=r=0:g=0:b=0:a='alpha(X,Y)*(255-r(X,Y))/255'" \
  -frames:v 1 "$root/assets/monochrome-icon.png"
echo "wrote assets/icon.png, assets/adaptive-icon.png, assets/monochrome-icon.png"

# One full-bleed icon per theme, for the alternate-icon picker.
mkdir -p "$root/assets/icons"
for row in "${THEMES[@]}"; do
  slug="${row%%|*}"
  palette "$slug"
  shot "full" "$root/assets/icons/$slug.png"
  echo "wrote assets/icons/$slug.png"
done
