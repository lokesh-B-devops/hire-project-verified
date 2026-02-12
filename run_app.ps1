# VerifiedHire Unified Startup Script

# 1. Build Frontend
Write-Host "--- Step 1: Building Frontend ---" -ForegroundColor Cyan
cd frontend
npm run build
cd ..

# 2. Start Backend (which now serves the Frontend)
Write-Host "--- Step 2: Starting Unified Server ---" -ForegroundColor Cyan
Write-Host "App will be available at: http://localhost:8000" -ForegroundColor Green
cd backend
python main.py
