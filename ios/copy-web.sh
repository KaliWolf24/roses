#!/bin/sh
# Copy the static site into the iOS app bundle sources.
set -eu
ROOT="$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/ios/Resources/web"
mkdir -p "$DEST"
cp "$ROOT/index.html" "$ROOT/styles.css" "$ROOT/app.js" "$ROOT/clips.js" "$ROOT/live-net.js" "$ROOT/support.js" "$ROOT/privacy.html" "$ROOT/favicon.svg" "$DEST/"
if [ -f "$ROOT/favicon.ico" ]; then
  cp "$ROOT/favicon.ico" "$DEST/"
fi
echo "Copied web files to ios/Resources/web"
