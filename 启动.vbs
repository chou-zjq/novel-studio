' Novel Studio — 后台静默启动（不显示命令行窗口）
Set WshShell = CreateObject("WScript.Shell")

' 获取脚本所在目录
ScriptDir = WshShell.CurrentDirectory
Set fso = CreateObject("Scripting.FileSystemObject")
ScriptDir = fso.GetParentFolderName(WScript.ScriptFullName)

' 检查 node_modules
If Not fso.FolderExists(ScriptDir & "\node_modules") Then
    MsgBox "首次运行需安装依赖，请先双击 启动.bat 完成安装。", vbInformation, "Novel Studio"
    WScript.Quit
End If

' 后台启动服务（窗口模式 0 = 隐藏）
WshShell.Run "cmd /c ""cd /d " & ScriptDir & " && npm run dev""", 0, False

' 等待服务就绪后打开浏览器
WScript.Sleep 8000

' 打开浏览器
WshShell.Run "http://localhost:3000", 1, False

MsgBox "Novel Studio 已在后台启动！" & vbCrLf & vbCrLf & _
       "浏览器已打开 http://localhost:3000" & vbCrLf & vbCrLf & _
       "关闭方式：双击「停止.bat」", vbInformation, "Novel Studio"
