-- Double-click installer for unsigned Aspera Hub (Apple Silicon preview).
-- Clears Gatekeeper quarantine and copies the app into /Applications.
-- Compiled on CI with: osacompile -o "Install Aspera Hub.app" "…"

on run
	try
		set installerPath to POSIX path of (path to me)
		set parentPath to do shell script "dirname " & quoted form of installerPath
		set hubApp to parentPath & "/Aspera Hub.app"
		
		if (do shell script "test -d " & quoted form of hubApp & " && echo yes || echo no") is not "yes" then
			display alert "Aspera Hub.app not found" message "Keep “Install Aspera Hub” next to “Aspera Hub” in the disk image, then try again." as critical
			return
		end if
		
		-- Removes the quarantine flag that makes Sequoia say the app is “damaged”.
		do shell script "xattr -cr " & quoted form of hubApp
		
		set dest to "/Applications/Aspera Hub.app"
		do shell script "rm -rf " & quoted form of dest & " ; cp -R " & quoted form of hubApp & " " & quoted form of dest & " ; xattr -cr " & quoted form of dest
		
		do shell script "open " & quoted form of dest
		display notification "Aspera Hub is in Applications — you can eject the disk image." with title "Aspera Hub installed"
	on error errMsg number errNum
		display alert "Could not install Aspera Hub" message (errMsg & " (" & errNum & ")") as critical
	end try
end run
