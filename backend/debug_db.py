from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from database import Base, SQLALCHEMY_DATABASE_URL as DATABASE_URL
import models

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

with open("db_dump.txt", "w") as f:
    f.write("--- USERS ---\n")
    users = db.query(models.User).all()
    for u in users:
        f.write(f"ID: {u.id} | Email: {u.email} | Role: {u.role}\n")

    f.write("\n--- EMPLOYER PROFILES ---\n")
    profiles = db.query(models.EmployerProfile).all()
    for p in profiles:
        f.write(f"ID: {p.id} | UserID: {p.user_id} | Company: {p.company_name}\n")

    f.write("\n--- JOBS ---\n")
    jobs = db.query(models.Job).all()
    for j in jobs:
        f.write(f"ID: {j.id} | EmployerID: {j.employer_id} | Title: {j.title}\n")

    f.write("\n--- INTERVIEW SESSIONS ---\n")
    sessions = db.query(models.InterviewSession).all()
    for s in sessions:
        f.write(f"RoomID: {s.room_id} | EmployerID: {s.employer_id} | StudentID: {s.student_id} | Status: {s.status}\n")
