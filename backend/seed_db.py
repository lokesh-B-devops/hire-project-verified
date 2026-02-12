import sys
import os

# Add backend directory to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__))))

from database import SessionLocal, engine
import models, auth_utils

def seed():
    db = SessionLocal()
    # Create tables
    models.Base.metadata.create_all(bind=engine)
    
    # Check if users already exist
    if db.query(models.User).count() > 0:
        print("Database already seeded.")
        return

    # Seed Student
    student = models.User(
        email="student@example.com",
        full_name="Test Student",
        hashed_password=auth_utils.get_password_hash("password123"),
        role=models.UserRole.STUDENT
    )
    db.add(student)
    
    # Seed Employer
    employer = models.User(
        email="employer@example.com",
        full_name="Test Employer",
        hashed_password=auth_utils.get_password_hash("password123"),
        role=models.UserRole.EMPLOYER
    )
    db.add(employer)
    db.commit()
    
    # Create Employer Profile
    # Note: EmployerProfile requires user_id. employer record must be committed first.
    profile = models.EmployerProfile(
        user_id=employer.id,
        company_name="Tech Solutions Inc.",
        company_website="https://techsolutions.example.com",
        is_verified=True,
        trust_score=95.0
    )
    db.add(profile)
    db.commit()
    print("Database seeded successfully!")
    print("Test Accounts:")
    print("  Student: student@example.com / password123")
    print("  Employer: employer@example.com / password123")

if __name__ == "__main__":
    seed()
