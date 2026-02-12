from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import auth, employer, jobs, interview, resume, scanner
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os
from dotenv import load_dotenv

load_dotenv()

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="VerifiedHire API", version="1.0.0")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(employer.router)
app.include_router(jobs.router)
app.include_router(interview.router)
app.include_router(resume.router)
app.include_router(scanner.router)

# Serve Frontend
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))
print(f"DEBUG: Serving frontend from {frontend_dist}")
print(f"DEBUG: Frontend dist exists: {os.path.exists(frontend_dist)}")
if os.path.exists(frontend_dist):
    print(f"DEBUG: Contents of dist: {os.listdir(frontend_dist)}")

# API Routes
@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "VerifiedHire AI API"}

# Serve Frontend - This must be LAST to not interfere with API routes
@app.get("/")
async def serve_root():
    return FileResponse(os.path.join(frontend_dist, "index.html"))

@app.get("/{rest_of_path:path}")
async def serve_frontend(rest_of_path: str):
    file_path = os.path.join(frontend_dist, rest_of_path)
    if os.path.exists(file_path) and os.path.isfile(file_path):
        return FileResponse(file_path)
    
    # Fallback for SPA routing (only if the path doesn't look like a file/asset)
    # This prevents returning index.html for missing .js/.css files which causes confusion
    if "." not in rest_of_path.split("/")[-1]:
        return FileResponse(os.path.join(frontend_dist, "index.html"))
    
    # If it's a missing asset, just 404
    raise HTTPException(status_code=404, detail=f"Asset {rest_of_path} not found")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
