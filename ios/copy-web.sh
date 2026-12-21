#!/bin/sh
# Copy the static site into the iOS app bundle sources.
set -eu
ROOT="$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/ios/Resources/web"
mkdir -p "$DEST"
for name in index.html styles.css powerpack.css app.js expand.js more.js further.js depth.js span.js wide.js folio.js studio.js guide.js money.js username.js addons.js powerpack.js clips.js live-net.js support.js privacy.html favicon.svg; do
  cp "$ROOT/$name" "$DEST/"
done
if [ -f "$ROOT/favicon.ico" ]; then
  cp "$ROOT/favicon.ico" "$DEST/"
fi
for name in index.html styles.css powerpack.css app.js expand.js more.js further.js depth.js span.js wide.js folio.js studio.js guide.js money.js username.js addons.js powerpack.js clips.js live-net.js support.js privacy.html favicon.svg; do
  if [ ! -s "$DEST/$name" ]; then
    echo "Missing $name in the iOS web bundle" >&2
    exit 1
  fi
done
echo "Copied web files to ios/Resources/web"
