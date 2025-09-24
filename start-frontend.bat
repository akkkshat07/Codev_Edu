@echo off
setx PORT 3000
cd /d %~dp0
call npm start
