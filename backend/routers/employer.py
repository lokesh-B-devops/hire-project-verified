from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models, schemas, auth_utils

router = APIRouter(prefix="/employer", tags=["employer"])

@router.get("/profile-me", response_model=schemas.EmployerProfileResponse)
def get_my_profile(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != models.UserRole.EMPLOYER:
        raise HTTPException(status_code=403, detail="Only employers can access this")
    
    profile = db.query(models.EmployerProfile).filter(models.EmployerProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Employer profile not found")
    
    return profile

@router.post("/submit-profile", response_model=schemas.EmployerProfileResponse)
def submit_profile(profile: schemas.EmployerProfileCreate, user_id: int, db: Session = Depends(get_db)):
    db_profile = db.query(models.EmployerProfile).filter(models.EmployerProfile.user_id == user_id).first()
    if not db_profile:
        new_profile = models.EmployerProfile(
            user_id=user_id,
            company_name=profile.company_name,
            company_website=str(profile.company_website)
        )
        db.add(new_profile)
        db.commit()
        db.refresh(new_profile)
        return new_profile
    
    db_profile.company_name = profile.company_name
    db_profile.company_website = str(profile.company_website)
    db.commit()
    db.refresh(db_profile)
    return db_profile

@router.post("/domain-verify")
def verify_domain(employer_id: int, db: Session = Depends(get_db)):
    profile = db.query(models.EmployerProfile).filter(models.EmployerProfile.id == employer_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    # Mock verification logic
    website = profile.company_website.lower()
    if "verified" in website or ".gov" in website or ".edu" in website:
        profile.is_verified = True
        profile.trust_score = 90.0
    else:
        # Default mock verification
        profile.is_verified = True
        profile.trust_score = 75.0
        
    db.commit()
    return {"status": "verified", "trust_score": profile.trust_score}

@router.get("/trust-score")
def get_trust_score(employer_id: int, db: Session = Depends(get_db)):
    profile = db.query(models.EmployerProfile).filter(models.EmployerProfile.id == employer_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return {"trust_score": profile.trust_score}
