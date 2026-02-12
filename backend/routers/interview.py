from fastapi import APIRouter, Depends, HTTPException
from typing import List
from datetime import datetime
import json
import uuid

from sqlalchemy.orm import Session
from database import get_db
import models, schemas
from ai_engine import ai_engine

router = APIRouter(prefix="/interview", tags=["interview"])

@router.post("/create-room", response_model=schemas.InterviewResponse)
def create_room(student_email: str, employer_email: str, db: Session = Depends(get_db)):
    print(f"DEBUG: Creating interview room for student {student_email} and employer {employer_email}")
    student = db.query(models.User).filter(models.User.email == student_email).first()
    
    # Auto-create mock student if missing
    if not student and "mock_" in student_email:
        print(f"DEBUG: Student {student_email} not found, creating mock student")
        student = models.User(
            email=student_email,
            full_name="Mock Student",
            hashed_password="MOCK",
            role=models.UserRole.STUDENT
        )
        db.add(student)
        db.commit()
        db.refresh(student)

    employer_user = db.query(models.User).filter(models.User.email == employer_email).first()
    
    # Auto-create mock employer if missing (for demo purposes)
    if not employer_user and ("example.com" in employer_email or "mock_" in employer_email):
        print(f"DEBUG: Employer {employer_email} not found, creating mock employer")
        employer_user = models.User(
            email=employer_email,
            full_name="Demo Employer",
            hashed_password="MOCK",
            role=models.UserRole.EMPLOYER
        )
        db.add(employer_user)
        db.commit()
        db.refresh(employer_user)

    if not student or not employer_user:
        print(f"DEBUG: Creation failed. Student found: {student != None}, Employer found: {employer_user != None}")
        raise HTTPException(status_code=404, detail=f"Student ({student_email}) or Employer ({employer_email}) not found")
        
    employer_profile = db.query(models.EmployerProfile).filter(models.EmployerProfile.user_id == employer_user.id).first()
    if not employer_profile:
        print(f"DEBUG: Employer profile not found for {employer_email}, creating demo profile")
        # Auto-create profile for demo
        employer_profile = models.EmployerProfile(
            user_id=employer_user.id,
            company_name="Demo Company",
            company_website="https://demo.example.com",
            is_verified=True,
            trust_score=100.0
        )
        db.add(employer_profile)
        db.commit()
        db.refresh(employer_profile)

    room_id = str(uuid.uuid4())
    print(f"DEBUG: Creating session in DB with room_id {room_id}")
    new_session = models.InterviewSession(
        room_id=room_id,
        student_id=student.id,
        employer_id=employer_profile.id,
        status="active"
    )
    db.add(new_session)
    try:
        db.commit()
        db.refresh(new_session)
        print(f"DEBUG: Session {new_session.id} created successfully")
        return new_session
    except Exception as e:
        print(f"ERROR: Failed to save session to DB: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail="Database error during session creation")

@router.get("/list/active")
def list_active_interviews(employer_email: str, db: Session = Depends(get_db)):
    employer_user = db.query(models.User).filter(models.User.email == employer_email).first()
    if not employer_user:
         raise HTTPException(status_code=404, detail="Employer not found")
         
    employer_profile = db.query(models.EmployerProfile).filter(models.EmployerProfile.user_id == employer_user.id).first()
    
    profile_ids = []
    if employer_profile:
        profile_ids.append(employer_profile.id)
    
    if not profile_ids:
        return []

    sessions = db.query(models.InterviewSession).filter(
        models.InterviewSession.employer_id.in_(profile_ids),
        models.InterviewSession.status == "active"
    ).all()
    
    # Enrich with student info
    result = []
    for s in sessions:
        student = db.query(models.User).filter(models.User.id == s.student_id).first()
        result.append({
            "room_id": s.room_id,
            "student_name": student.full_name if student else "Unknown",
            "student_email": student.email if student else "Unknown",
            "created_at": s.created_at,
            "risk_score": s.fraud_risk_score
        })
    return result

@router.post("/analyze-chunk")
def analyze_chunk(room_id: str, transcript: str, sender_role: str = "student", db: Session = Depends(get_db)):
    session = db.query(models.InterviewSession).filter(models.InterviewSession.room_id == room_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    analysis = ai_engine.analyze_interview_transcript(transcript)
    
    # Update session risk
    if analysis["risk_score"] > session.fraud_risk_score:
        session.fraud_risk_score = analysis["risk_score"]
    
    if analysis["action"] == "terminate":
        session.status = "terminated"
    
    # Question Learning Logic
    if sender_role == "employer":
        extracted_qs = ai_engine.extract_questions(transcript)
        for q_text in extracted_qs:
            # Check if exists
            existing = db.query(models.LearnedQuestion).filter(models.LearnedQuestion.question_text == q_text).first()
            if existing:
                existing.frequency += 1
            else:
                new_q = models.LearnedQuestion(question_text=q_text, category="Technical" if "code" in q_text.lower() or "design" in q_text.lower() else "General")
                db.add(new_q)
    
    db.commit()
    return analysis

@router.get("/suggested-questions", response_model=List[schemas.LearnedQuestionResponse])
def get_suggested_questions(db: Session = Depends(get_db)):
    # Return top frequent questions
    return db.query(models.LearnedQuestion).order_by(models.LearnedQuestion.frequency.desc()).limit(10).all()

@router.post("/join/{room_id}")
def employer_join_room(room_id: str, db: Session = Depends(get_db)):
    session = db.query(models.InterviewSession).filter(models.InterviewSession.room_id == room_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session.employer_joined_at = datetime.utcnow()
    db.commit()
    return {"status": "joined", "timestamp": session.employer_joined_at}

@router.post("/start-ai-mock/{room_id}")
def start_ai_mock(room_id: str, db: Session = Depends(get_db)):
    session = db.query(models.InterviewSession).filter(models.InterviewSession.room_id == room_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session.is_ai_mock = True
    db.commit()
    return {"status": "ai_mock_started"}

@router.post("/delegate-ai/{room_id}")
def delegate_to_ai(room_id: str, request: schemas.DelegateAIRequest, db: Session = Depends(get_db)):
    session = db.query(models.InterviewSession).filter(models.InterviewSession.room_id == room_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session.is_ai_mock = True
    session.custom_questions = json.dumps(request.questions)
    db.commit()
    print(f"DEBUG: Session {room_id} delegated to AI with {len(request.questions)} questions")
    return {"status": "success", "delegated": True}

@router.post("/ai-chat")
def ai_interview_chat(room_id: str, student_response: str = "", db: Session = Depends(get_db)):
    session = db.query(models.InterviewSession).filter(models.InterviewSession.room_id == room_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # 1. Get current transcript
    logs = json.loads(session.transcript_logs) if session.transcript_logs else []
    
    # 2. Add student message if provided
    if student_response:
        logs.append({
            "sender": "Student",
            "text": student_response,
            "role": "student",
            "timestamp": datetime.utcnow().isoformat()
        })

    # 3. Get custom questions if any
    custom_qs = json.loads(session.custom_questions) if session.custom_questions else None

    # 4. Generate AI response
    ai_response = ai_engine.generate_ai_interview_response(logs, custom_questions=custom_qs)
    
    # 5. Add AI message
    logs.append({
        "sender": "Neural Interviewer (AI)",
        "text": ai_response,
        "role": "ai_interviewer",
        "timestamp": datetime.utcnow().isoformat()
    })
    
    # 6. Save logs
    session.transcript_logs = json.dumps(logs)
    db.commit()
    
    return {"ai_response": ai_response}

@router.post("/terminate")
def terminate_interview(room_id: str, db: Session = Depends(get_db)):
    session = db.query(models.InterviewSession).filter(models.InterviewSession.room_id == room_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    session.status = "completed"
    db.commit()
    return {"status": "terminated"}
