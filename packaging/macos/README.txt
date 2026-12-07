Aspera Hub for macOS (Apple Silicon — M1 / M2 / M3 / M4)
========================================================

If macOS says:
  “Aspera Hub” is damaged and can’t be opened. You should move it to the Bin.

that is Gatekeeper quarantine on an unsigned preview build — the app is not
actually corrupted.

Fix (pick one):

1) Double-click  Install Aspera Hub.command
   (allow it in System Settings → Privacy & Security if asked)

2) Or in Terminal, from this unzipped folder:

   xattr -cr "Aspera Hub.app"
   open "Aspera Hub.app"

Then drag Aspera Hub into Applications if you have not already.

Preview builds are not Developer ID notarized yet. Linux .deb fleets are unchanged.
