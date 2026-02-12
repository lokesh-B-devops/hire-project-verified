from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, Float, DateTime, Text, Enum as SQLEnum
from sqlalchemy.orm import relationship
from database import Base
import datetime
import enum

class UserRole(str, enum.Enum):
    STUDENT = "student"
    EMPLOYER = "employer"
    ADMIN = "admin"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    role = Column(SQLEnum(UserRole), default=UserRole.STUDENT)
    is_active = Column(Boolean, default=True)
    
    employer_profile = relationship("EmployerProfile", back_populates="user", uselist=False)
    interviews_as_student = relationship("InterviewSession", back_populates="student")

class EmployerProfile(Base):
    __tablename__ = "employer_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    company_name = Column(String)
    company_website = Column(String)
    is_verified = Column(Boolean, default=False)
    trust_score = Column(Float, default=50.0) # 0 to 100
    verification_metadata = Column(Text) # JSON string
    gstin = Column(String, nullable=True)
    linkedin_profile = Column(String, nullable=True)
    legal_name = Column(String, nullable=True) # Fetched via GSTIN
    address = Column(String, nullable=True) # Fetched via GSTIN
    company_email = Column(String, nullable=True)
    is_email_verified = Column(Boolean, default=False)

    user = relationship("User", back_populates="employer_profile")
    jobs = relationship("Job", back_populates="employer")
    interviews_as_employer = relationship("InterviewSession", back_populates="employer")

class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    employer_id = Column(Integer, ForeignKey("employer_profiles.id"))
    title = Column(String)
    description = Column(Text)
    salary_range = Column(String)
    is_verified = Column(Boolean, default=False)
    scam_probability = Column(Float, default=0.0)
    ai_analysis_report = Column(Text) # JSON string
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    is_active = Column(Boolean, default=True)

    employer = relationship("EmployerProfile", back_populates="jobs")

    @property
    def employer_name(self):
        return self.employer.company_name if self.employer else "Strategic Partner"

    @property
    def legal_name(self):
        return self.employer.legal_name if self.employer else None

    @property
    def address(self):
        return self.employer.address if self.employer else None

    @property
    def employer_email(self):
        return self.employer.user.email if self.employer and self.employer.user else "employer@example.com"

class InterviewSession(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(String, unique=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"))
    employer_id = Column(Integer, ForeignKey("employer_profiles.id"))
    status = Column(String, default="scheduled") # scheduled, active, completed, terminated
    is_ai_mock = Column(Boolean, default=False)
    employer_joined_at = Column(DateTime, nullable=True)
    fraud_risk_score = Column(Float, default=0.0)
    transcript_logs = Column(Text) # Appended JSON logs
    custom_questions = Column(Text) # JSON string (List of questions)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    student = relationship("User", foreign_keys=[student_id], back_populates="interviews_as_student")
    employer = relationship("EmployerProfile", foreign_keys=[employer_id], back_populates="interviews_as_employer")

class LearnedQuestion(Base):
    __tablename__ = "learned_questions"

    id = Column(Integer, primary_key=True, index=True)
    question_text = Column(Text, unique=True)
    category = Column(String, default="General")
    frequency = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class OTPVerification(Base):
    __tablename__ = "otp_verifications"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, index=True)
    otp_code = Column(String)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    expires_at = Column(DateTime)
