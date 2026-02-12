from pydantic import BaseModel, EmailStr, HttpUrl
from typing import List, Optional, Any
from datetime import datetime
from models import UserRole

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: UserRole

class UserCreate(UserBase):
    password: str
    gstin: Optional[str] = None
    linkedin_profile: Optional[str] = None
    company_email: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool

    model_config = {
        "from_attributes": True
    }

class Token(BaseModel):
    access_token: str
    token_type: str
    user_email: Optional[str] = None
    user_name: Optional[str] = None
    user_role: Optional[str] = None

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

class EmployerProfileBase(BaseModel):
    company_name: str
    company_website: HttpUrl

class EmployerProfileCreate(EmployerProfileBase):
    pass

class EmployerProfileResponse(EmployerProfileBase):
    id: int
    is_verified: bool
    trust_score: float
    gstin: Optional[str] = None
    legal_name: Optional[str] = None
    address: Optional[str] = None
    
    model_config = {
        "from_attributes": True
    }

class JobBase(BaseModel):
    title: str
    description: str
    salary_range: str

class JobCreate(JobBase):
    pass

class JobResponse(JobBase):
    id: int
    employer_id: int
    is_verified: bool
    scam_probability: float
    created_at: datetime
    employer_name: Optional[str] = None
    employer_email: Optional[str] = None
    legal_name: Optional[str] = None
    address: Optional[str] = None
    
    model_config = {
        "from_attributes": True
    }

class InterviewBase(BaseModel):
    room_id: str
    student_id: int
    employer_id: int

class InterviewResponse(InterviewBase):
    id: int
    status: str
    is_ai_mock: bool
    fraud_risk_score: float
    custom_questions: Optional[str] = None
    created_at: datetime

    model_config = {
        "from_attributes": True
    }

class DelegateAIRequest(BaseModel):
    questions: List[str]

class ResumeOptimizeRequest(BaseModel):
    resume_text: str

class ResumeOptimizeResponse(BaseModel):
    original_text: str
    improved_text: str
    improvements: List[str]
    impact_score: float

class GoogleAuthRequest(BaseModel):
    token: str
    role: UserRole

class UrlScanRequest(BaseModel):
    url: str

class UrlScanResponse(BaseModel):
    url: str
    risk_score: float
    risk_level: str # Low, Medium, High
    threats: List[str]
    is_safe: bool
    domain_trust: float

class LearnedQuestionResponse(BaseModel):
    id: int
    question_text: str
    category: str
    frequency: int

    model_config = {
        "from_attributes": True
    }

class OTPSendRequest(BaseModel):
    email: EmailStr

class OTPVerifyRequest(BaseModel):
    email: EmailStr
    otp_code: str
