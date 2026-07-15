@echo off
echo ============================================
echo  HCP CRM - Backend Setup and Run
echo ============================================
echo.

echo [1/3] Installing Python dependencies...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ERROR: pip install failed
    pause
    exit /b 1
)

echo.
echo [2/3] Dependencies installed successfully!
echo.
echo [3/3] Starting FastAPI server on http://localhost:8000
echo       API Docs: http://localhost:8000/docs
echo       Press Ctrl+C to stop
echo.
python -m uvicorn app.main:app --reload --port 8000 --host 0.0.0.0
pause
