from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas, auth_utils
from ai_engine import ai_engine
from typing import List

router = APIRouter(prefix="/job", tags=["jobs"])

@router.post("/create", response_model=schemas.JobResponse)
def create_job(
    job: schemas.JobCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.get_current_user)
):
    if current_user.role != models.UserRole.EMPLOYER:
        raise HTTPException(status_code=403, detail="Only employers can post jobs")
    
    if not current_user.employer_profile:
        raise HTTPException(status_code=404, detail="Employer profile not found")

    # Run AI Scan
    analysis = ai_engine.scan_job_description(job.description)
    
    new_job = models.Job(
        employer_id=current_user.employer_profile.id,
        title=job.title,
        description=job.description,
        salary_range=job.salary_range,
        is_verified=analysis["is_safe"],
        scam_probability=analysis["scam_probability"],
        ai_analysis_report=str(analysis["flagged_keywords"])
    )
    db.add(new_job)
    db.commit()
    db.refresh(new_job)
    return new_job

@router.get("/list/verified", response_model=List[schemas.JobResponse])
def list_verified_jobs(db: Session = Depends(get_db)):
    return db.query(models.Job).filter(models.Job.is_verified == True, models.Job.is_active == True).all()

@router.post("/expire")
def expire_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    job.is_active = False
    db.commit()
    return {"status": "expired"}
