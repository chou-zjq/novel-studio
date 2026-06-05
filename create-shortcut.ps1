$WshShell = New-Object -ComObject WScript.Shell
$DesktopPath = [Environment]::GetFolderPath('Desktop')
$Shortcut = $WshShell.CreateShortcut("$DesktopPath\Novel-Studio.lnk")
$Shortcut.TargetPath = 'C:\Users\ASUS\Desktop\todo\AI-Novel-Studio\启动.bat'
$Shortcut.WorkingDirectory = 'C:\Users\ASUS\Desktop\todo\AI-Novel-Studio'
$Shortcut.IconLocation = 'C:\Windows\System32\imageres.dll,10'
$Shortcut.Description = 'Novel Studio - 小说创作辅助平台'
$Shortcut.Save()
Write-Output "Desktop shortcut created: $DesktopPath\Novel-Studio.lnk"
