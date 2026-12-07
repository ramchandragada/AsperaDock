#!/bin/bash
# Double-click after unzipping AsperaHub-macOS.zip (Apple Silicon / M1–M4).
# Clears Gatekeeper quarantine that makes unsigned Hub look "damaged".
set -euo pipefail
cd "$(dirname "$0")"
APP="Aspera Hub.app"
if [[ ! -d "$APP" ]]; then
  osascript -e 'display alert "Aspera Hub.app not found" message "Keep this Installer next to Aspera Hub.app inside the unzipped folder." as critical'
  exit 1
fi

# macOS marks GitHub downloads as quarantined; without notarization Sequoia
# reports "Aspera Hub is damaged and can’t be opened. You should move it to the Bin."
xattr -cr "$APP" 2>/dev/null || true

DEST="/Applications/Aspera Hub.app"
if [[ -d "$DEST" ]]; then
  rm -rf "$DEST"
fi
cp -R "$APP" /Applications/

# Clear quarantine again after copy (Finder can re-apply attributes).
xattr -cr "$DEST" 2>/dev/null || true

open "$DEST"
osascript -e 'display notification "Aspera Hub is in Applications." with title "Aspera Hub installed"'
