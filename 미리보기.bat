@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 홈페이지 미리보기를 시작합니다. 이 창을 닫으면 종료됩니다.
node build.js
start "" http://localhost:4173
node serve.js
pause
