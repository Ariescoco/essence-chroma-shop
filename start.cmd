@echo off
setlocal
chcp 65001 >nul
pushd "%~dp0" || exit /b 1

if exist ".venv\Scripts\python.exe" goto dependencies

py -3 -c "import sys; sys.exit(sys.version_info < (3, 11))" >nul 2>&1
if not errorlevel 1 goto create_with_launcher
python -c "import sys; sys.exit(sys.version_info < (3, 11))" >nul 2>&1
if not errorlevel 1 goto create_with_python

echo Python 3.11+ is required. Install it with "Add Python to PATH" selected.
echo 请安装 Python 3.11 或更新版本，并勾选 "Add Python to PATH"。
echo https://www.python.org/downloads/windows/
goto failed

:create_with_launcher
py -3 -m venv .venv
if errorlevel 1 goto failed
goto dependencies

:create_with_python
python -m venv .venv
if errorlevel 1 goto failed

:dependencies
".venv\Scripts\python.exe" -c "import requests" >nul 2>&1
if not errorlevel 1 goto run
echo Installing dependencies / 正在安装依赖...
".venv\Scripts\python.exe" -m pip install --timeout 15 --retries 2 -r requirements.txt
if errorlevel 1 goto failed

:run
".venv\Scripts\python.exe" chroma_shop.py %*
if errorlevel 1 goto failed
popd
exit /b 0

:failed
echo.
echo Startup failed. See the message above. / 启动失败，请查看上方提示。
pause
popd
exit /b 1
