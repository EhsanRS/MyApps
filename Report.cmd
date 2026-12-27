@echo off
setlocal
cd /d "%~dp0"
call npm.cmd run report || goto fail
start "" "%~dp0.private\metrics.html"
exit /b 0
:fail
echo Run Publish.cmd first, or use npm run login to renew Cloudflare access.
pause
exit /b 1
