@echo off
echo Cleaning up Firebase files...

REM Firebase configuration files
del /q public\scripts\firebase-auth.js
del /q public\scripts\firebase-config.js
del /q public\scripts\firebase-config-new.js
del /q public\scripts\firebase-simple.js

REM Firebase project files
del /q firebase.json
del /q .firebaserc

REM GitHub workflow for Firebase
del /q .github\workflows\firebase-hosting-pull-request.yml

echo Cleanup complete!
echo.
echo Note: Make sure to test the application thoroughly before removing these files permanently.
echo If you need to restore any files, they can be found in your version control system.
