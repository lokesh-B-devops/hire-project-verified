from fastapi import APIRouter, Depends, HTTPException
from ai_engine import ai_engine
import schemas

router = APIRouter(prefix="/resume", tags=["resume"])

@router.post("/optimize", response_model=schemas.ResumeOptimizeResponse)
def optimize_resume(request: schemas.ResumeOptimizeRequest):
    if not request.resume_text.strip():
        raise HTTPException(status_code=400, detail="Resume text cannot be empty")
    
    result = ai_engine.improve_resume(request.resume_text)
    return result
