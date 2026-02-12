# VerifiedHire AI – Fake-Free Job & Internship Platform

VerifiedHire is an AI-powered job board designed to eliminate recruitment fraud. It features real-time interview monitoring, employer trust scoring, and AI-guarded job postings.

## Features
- **AI Job Scanner**: Automatically flags suspicious job descriptions (high salary for no experience, payment requests, etc.).
- **Employer Verification**: Trust-based system to ensure only legitimate companies can post.
- **ASVIE (AI-Secured Virtual Interview Environment)**: Real-time transcript analysis during interviews to detect "pay-for-job" scams, identity theft, and manipulation.
- **Real-time Protection**: Automatic meeting termination if critical threats are detected.

---

## Getting Started (Local Setup)

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python main.py
```
*API will be running at http://localhost:8000*

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
*App will be running at http://localhost:5173*

> [!TIP]
> **Windows PowerShell Error?** If you see an error about "running scripts is disabled", run this command once in your terminal to fix it:
> `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

---

## Demo Walkthrough
1. **Register** as an Employer.
2. **Post a Job**: Try posting something with "Earn $5000/day" or "WhatsApp me for details" to see the AI flag it.
3. **Register** as a Student.
4. **Browse Jobs**: See only verified postings.
5. **Start Interview**: Open the interview room. Type "Please pay a $50 fee for equipment" in the simulated chat to trigger the **Critical Security Alert** and meeting termination.

## Tech Stack
- **Backend**: FastAPI, SQLAlchemy, Pydantic, JWT, Scikit-learn (lightweight NLP).
- **Frontend**: React, Tailwind CSS, Lucide icons, Framer Motion.
- **AI**: Heuristic keyword matching & pattern analysis engine.
