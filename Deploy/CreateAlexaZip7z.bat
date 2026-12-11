@echo off
rem Refuse to package local secrets into the deploy zip.
if exist ..\VGMCore\src\config\config.js (echo ERROR: remove VGMCore\src\config\config.js before building & exit /b 1)
if exist ..\VGMCore\.env (echo ERROR: remove VGMCore\.env before building & exit /b 1)
if exist ..\VGMAlexa\.env (echo ERROR: remove VGMAlexa\.env before building & exit /b 1)
Del CodeByVoice.zip
"C:\Program Files\7-Zip\7z.exe" a -tzip CodeByVoice.zip ..\VGMAlexa\ ..\VGMCore\ -xr!.env -xr!.env.*
