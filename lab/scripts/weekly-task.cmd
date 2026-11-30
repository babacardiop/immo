@echo off
rem Weekly lab run, launched by the Windows scheduled task "EverGreen Lab - Weekly crawl".
rem Log: lab\logs\weekly-YYYY-MM-DD.log
cd /d "%~dp0.."
if not exist logs mkdir logs
for /f %%d in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd"') do set D=%%d
echo ==== %DATE% %TIME% >> "logs\weekly-%D%.log"
call "C:\Program Files\nodejs\npm.cmd" run weekly >> "logs\weekly-%D%.log" 2>&1
