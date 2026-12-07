-- Double-click installer for unsigned Aspera Hub (Apple Silicon preview).
-- Clears Gatekeeper quarantine and copies the app into /Applications.
-- Compiled on CI with: osacompile -o "Install Aspera Hub.app" "…"
--
-- On macOS Sequoia, the first open may show “Could not verify… malware”
-- with only Done. Then: System Settings → Privacy & Security → Open Anyway
-- (or Control-click this installer → Open). After that, this script runs
-- with no Terminal.

on run
	try
		set installerPath to POSIX path of (path to me)
		set parentPath to do shell script "dirname " & quoted form of installerPath
		set hubApp to parentPath & "/Aspera Hub.app"
		
		if (do shell script "test -d " & quoted form of hubApp & " && echo yes || echo no") is not "yes" then
			display alert "Aspera Hub.app not found" message "Keep “Install Aspera Hub” next to “Aspera Hub” in the disk image, then try again." as critical
			return
		end if
		
		-- Warn before the long silent copy (no progress bar on macOS).
		display dialog "Installing Aspera Hub into Applications…" & return & return & "This copies a large app and often takes 1–2 minutes. The Dock icon may bounce with no window — that is normal. Wait until Hub opens." buttons {"Continue"} default button 1 giving up after 8
		
		-- DMG mounts are read-only — do not xattr the source (that fails).
		-- ditto is the right tool for .app bundles; then clear quarantine.
		set dest to "/Applications/Aspera Hub.app"
		do shell script "rm -rf " & quoted form of dest & " ; ditto " & quoted form of hubApp & " " & quoted form of dest & " ; xattr -cr " & quoted form of dest
		
		do shell script "open " & quoted form of dest
		display dialog "Aspera Hub is in Applications and should open now." & return & return & "First launch can take another minute. You can eject the disk image." buttons {"OK"} default button 1 giving up after 10
		display notification "Aspera Hub is in Applications — you can eject the disk image." with title "Aspera Hub installed"
	on error errMsg number errNum
		display alert "Could not install Aspera Hub" message (errMsg & " (" & errNum & ")" & return & return & "If macOS said it could not verify the app: click Done, open System Settings → Privacy & Security, click Open Anyway for Install Aspera Hub, then run this installer again." & return & return & "If the Dock bounced for more than 5 minutes with no window: Force Quit “Install Aspera Hub”, re-download the DMG from asperahub.com, and try again.") as critical
	end try
end run
