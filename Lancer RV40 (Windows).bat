@echo off
rem Ouvre le site RV40 en local dans le navigateur (double-clic).
rem Laissez la fenetre ouverte pendant l'ecoute ; fermez-la pour arreter.
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0outils\serveur-local.ps1"
if errorlevel 1 start "" "%~dp0index.html"
