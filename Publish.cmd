@echo off
setlocal
cd /d "%~dp0"
echo Biomeders Apps - Cloudflare deployment
echo This publishes the library, Relay, CytoCount and FigSmith at apps.biomeders.nl and sets up an EU D1 database.
echo Use the Cloudflare account with the biomeders.nl domain. This does not upgrade your plan.
where git.exe >nul 2>nul || goto missing
where npm.cmd >nul 2>nul || goto missing
call npm.cmd ci --no-fund --no-audit || goto fail
call npm.cmd run login || goto fail
call npm.cmd run deploy || goto fail
echo Deployment command completed. Follow Cloudflare's status for certificate activation.
pause
exit /b 0
:missing
echo Install Git from https://git-scm.com/ and Node.js 24 LTS from https://nodejs.org/ and try again.
:fail
echo Setup stopped. Review the message above before retrying.
pause
exit /b 1
