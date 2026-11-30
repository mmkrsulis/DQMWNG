@echo off
title Auto Update DQM & IKD Kabupaten Wonogiri
cd /d "%~dp0"
node scripts\auto-update.cjs
echo.
pause
