
@echo off
title Potato Disease AI System

echo ==============================
echo Starting Potato AI Project
echo ==============================

:: START BACKEND
echo Starting Backend (FastAPI)...
start cmd /k "cd /d C:\Users\KULWINDER KAUR\OneDrive\Desktop\Codes\potato_disease_classifier\api && python main.py"

timeout /t 3

:: START FRONTEND
echo Starting Frontend (React)...
start cmd /k "cd /d C:\Users\KULWINDER KAUR\OneDrive\Desktop\Codes\potato_disease_classifier\frontend && npm start"

echo ==============================
echo All services started
echo ==============================

pause