#!/bin/bash
# Fallback installer (prefer “Install Aspera Hub.app”).
# Clears Gatekeeper quarantine that makes unsigned Hub look "damaged".
set -euo pipefail
cd "$(dirname "$0")"
APP="Aspera Hub.app"
if [[ ! -d "$APP" ]]; then
  osascript -e 'display alert "Aspera Hub.app not found" message "Keep this installer next to Aspera Hub.app." as critical'
  exit 1
fi

# DMG is read-only — ignore source xattr failures; clear after copy.
xattr -cr "$APP" 2>/dev/null || true

DEST="/Applications/Aspera Hub.app"
rm -rf "$DEST"
cp -R "$APP" /Applications/
xattr -cr "$DEST" 2>/dev/null || true

open "$DEST"
osascript -e 'display notification "Aspera Hub is in Applications." with title "Aspera Hub installed"'
