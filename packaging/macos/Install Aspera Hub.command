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
osascript -e 'display dialog "Installing Aspera Hub into Applications…\n\nThis can take 1–2 minutes. Wait until Hub opens." buttons {"Continue"} default button 1 giving up after 8' || true
rm -rf "$DEST"
ditto "$APP" "$DEST"
xattr -cr "$DEST" 2>/dev/null || true

open "$DEST"
osascript -e 'display notification "Aspera Hub is in Applications." with title "Aspera Hub installed"'
