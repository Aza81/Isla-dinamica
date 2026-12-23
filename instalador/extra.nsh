!macro customUnInstall
  ${ifNot} ${isUpdated}
    ; lo que Isla crea por su cuenta
    Delete "$DESKTOP\Isla.lnk"
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "electron.app.isla"
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run" "electron.app.isla"
    ; si se cerro de golpe con los avisos de Windows apagados, se dejan como estaban
    nsExec::Exec `powershell.exe -NoProfile -Command "$$c=Get-Content ($$env:APPDATA+'\isla\config.json') -Raw|ConvertFrom-Json;$$k='HKCU:\Software\Microsoft\Windows\CurrentVersion\Notifications\Settings';$$n='NOC_GLOBAL_SETTING_TOASTS_ENABLED';if($$c.avisosOriginal -eq 'ninguno'){Remove-ItemProperty $$k $$n}elseif($$null -ne $$c.avisosOriginal){Set-ItemProperty $$k $$n ([int]$$c.avisosOriginal)}"`
    Pop $0
  ${endIf}
!macroend
