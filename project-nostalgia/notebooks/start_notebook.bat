@echo off
echo 🎬 Starting Project Nostalgia Development Notebook...
echo ==================================================
echo 📁 Working directory: %~dp0
echo 📚 Notebook file: nostalgia_development.ipynb
echo 🐍 Using conda environment: ai-chatbot
echo ==================================================
echo.

cd /d "%~dp0"

echo 🔧 Activating ai-chatbot environment...
call conda activate ai-chatbot

echo 🚀 Starting Jupyter notebook...
jupyter notebook nostalgia_development.ipynb

pause
