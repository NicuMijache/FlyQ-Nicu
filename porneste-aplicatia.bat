@echo off
rem Dublu-click: porneste emulatorul, Metro si aplicatia AirportApp pe Android.
setlocal
set "JAVA_HOME=C:\Program Files\Microsoft\jdk-17.0.21.21-hotspot"
set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
set "PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\emulator;%PATH%"
cd /d "%~dp0AirportApp"

adb devices | findstr "emulator-" | findstr /v "offline unauthorized" >nul
if not errorlevel 1 goto emulator_ready
echo [1/3] Pornesc emulatorul Pixel_8_API_35...
start "" emulator -avd Pixel_8_API_35 -no-snapshot-save -no-boot-anim
adb wait-for-device
:wait_boot
for /f "delims=" %%b in ('adb shell getprop sys.boot_completed 2^>nul') do if "%%b"=="1" goto emulator_ready
timeout /t 3 /nobreak >nul
goto wait_boot
:emulator_ready
echo [1/3] Emulatorul e pornit.

netstat -ano | findstr ":8081" | findstr "LISTENING" >nul
if not errorlevel 1 goto metro_ready
echo [2/3] Pornesc Metro intr-o fereastra separata (nu o inchide)...
start "Metro - AirportApp" cmd /k npm start
timeout /t 5 /nobreak >nul
:metro_ready
echo [2/3] Metro ruleaza.

echo [3/3] Compilez si instalez aplicatia...
call npx react-native run-android --active-arch-only --no-packager
if errorlevel 1 (
  echo.
  echo Build-ul a esuat. Copiaza mesajul de mai sus si trimite-l in chat.
) else (
  echo.
  echo Gata! Aplicatia e deschisa pe emulator. Modificarile din src\ apar singure.
)
pause
