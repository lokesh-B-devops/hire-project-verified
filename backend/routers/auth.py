from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import timedelta
from database import get_db
import models, schemas, auth_utils, os, gst_utils, otp_utils
from datetime import datetime, timedelta

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    print(f"DEBUG: Registering user {user.email} with role {user.role}")
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        print(f"DEBUG: Email {user.email} already exists")
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # [SECURITY] Enforce primary email OTP verification
    otp_record = db.query(models.OTPVerification).filter(
        models.OTPVerification.email == user.email,
        models.OTPVerification.is_verified == True
    ).first()
    if not otp_record:
        print(f"DEBUG: Registration failed - {user.email} not verified")
        raise HTTPException(status_code=400, detail="Email address not verified via OTP")

    hashed_password = auth_utils.get_password_hash(user.password)
    new_user = models.User(
        email=user.email,
        full_name=user.full_name,
        hashed_password=hashed_password,
        role=user.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    print(f"DEBUG: User {new_user.id} created successfully")
    
    # If employer, create profile
    if user.role == models.UserRole.EMPLOYER:
        is_verified = bool(user.gstin and user.linkedin_profile)
        trust_score = 80.0 if is_verified else 50.0
        
        # Auto-fetch GST details if provided
        legal_name = "Temporary Name"
        address = "Temporary Address"
        if user.gstin:
            gst_details = gst_utils.fetch_gst_details(user.gstin)
            if gst_details:
                legal_name = gst_details.get("legal_name", legal_name)
                address = gst_details.get("address", address)
                is_verified = True
                trust_score = 95.0 # Higher score for successfully verified GST
        
        # Verify company email if provided (it should be verified via OTP first)
        if user.company_email:
            otp_record = db.query(models.OTPVerification).filter(
                models.OTPVerification.email == user.company_email,
                models.OTPVerification.is_verified == True
            ).first()
            if not otp_record:
                raise HTTPException(status_code=400, detail="Company email not verified")

        profile = models.EmployerProfile(
            user_id=new_user.id, 
            company_name=legal_name, # Use Legal Name from GST
            company_website="http://change.me",
            gstin=user.gstin,
            linkedin_profile=user.linkedin_profile,
            legal_name=legal_name,
            address=address,
            company_email=user.company_email,
            is_email_verified=True if user.company_email else False,
            is_verified=is_verified,
            trust_score=trust_score
        )
        db.add(profile)
        db.commit()
        
    return new_user

@router.post("/send-otp")
def send_otp(request: schemas.OTPSendRequest, db: Session = Depends(get_db)):
    otp_code = otp_utils.generate_otp()
    
    # Store in DB
    expires_at = datetime.utcnow() + timedelta(minutes=10)
    db_otp = models.OTPVerification(
        email=request.email,
        otp_code=otp_code,
        expires_at=expires_at
    )
    db.add(db_otp)
    db.commit()
    
    # Mock send
    otp_utils.send_otp_mock(request.email, otp_code)
    
    return {"status": "success", "message": "OTP sent to company email"}

@router.post("/verify-otp")
def verify_otp(request: schemas.OTPVerifyRequest, db: Session = Depends(get_db)):
    db_otp = db.query(models.OTPVerification).filter(
        models.OTPVerification.email == request.email,
        models.OTPVerification.otp_code == request.otp_code,
        models.OTPVerification.expires_at > datetime.utcnow()
    ).order_by(models.OTPVerification.created_at.desc()).first()
    
    if not db_otp:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    
    db_otp.is_verified = True
    db.commit()
    
    return {"status": "success", "message": "Email verified successfully"}

@router.post("/send-otp")
def send_otp(request: schemas.OTPSendRequest, db: Session = Depends(get_db)):
    print(f"DEBUG: Generating and sending OTP for {request.email}")
    otp = otp_utils.generate_otp()
    
    # Store or update OTP record
    otp_record = db.query(models.OTPVerification).filter(models.OTPVerification.email == str(request.email)).first()
    if otp_record:
        otp_record.otp_code = otp
        otp_record.is_verified = False
        otp_record.created_at = datetime.utcnow()
        otp_record.expires_at = datetime.utcnow() + timedelta(minutes=10)
    else:
        otp_record = models.OTPVerification(
            email=str(request.email),
            otp_code=otp,
            is_verified=False,
            expires_at=datetime.utcnow() + timedelta(minutes=10)
        )
        db.add(otp_record)
    
    db.commit()
    
    success = otp_utils.send_otp_real(str(request.email), otp)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to send OTP email")
    
    return {"status": "success", "message": "OTP sent"}

@router.post("/verify-otp")
def verify_otp(request: schemas.OTPVerifyRequest, db: Session = Depends(get_db)):
    print(f"DEBUG: Verifying OTP for {request.email}")
    otp_record = db.query(models.OTPVerification).filter(
        models.OTPVerification.email == str(request.email),
        models.OTPVerification.otp_code == request.otp_code
    ).first()
    
    if not otp_record:
        print(f"DEBUG: OTP verification failed for {request.email}")
        raise HTTPException(status_code=400, detail="Invalid OTP code")
    
    # Check expiry
    if datetime.utcnow() > otp_record.expires_at:
        print(f"DEBUG: OTP expired for {request.email}")
        raise HTTPException(status_code=400, detail="OTP expired")
    
    otp_record.is_verified = True
    db.commit()
    print(f"DEBUG: OTP verified successfully for {request.email}")
    return {"status": "success", "message": "Email verified"}

@router.post("/login", response_model=schemas.Token)
def login(form_data: schemas.UserLogin, db: Session = Depends(get_db)):
    print(f"DEBUG: Login attempt for email {form_data.email}")
    # 1. Basic Email Format Detection (catching "fake" emails)
    # ... (rest of logic)
    if "@" not in form_data.email or "." not in form_data.email.split("@")[-1]:
        print(f"DEBUG: Invalid email format {form_data.email}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid email format"
        )

    # 2. Check if Email Exists
    user = db.query(models.User).filter(models.User.email == form_data.email).first()
    if not user:
        print(f"DEBUG: Email {form_data.email} not found in database")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Email doesn't exist"
        )
    
    # 3. Check Password
    if not auth_utils.verify_password(form_data.password, user.hashed_password):
        print(f"DEBUG: Password verification failed for {form_data.email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    print(f"DEBUG: Login successful for {form_data.email}")
    access_token = auth_utils.create_access_token(
        data={"sub": user.email, "role": user.role}
    )
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user_email": user.email,
        "user_name": user.full_name,
        "user_role": user.role
    }

@router.post("/consent")
def submit_consent(user_id: int, consent_given: bool):
    # This would normally store in DB, for demo we just return success
    return {"status": "success", "consent_received": consent_given}
@router.post("/google", response_model=schemas.Token)
def google_login(request: schemas.GoogleAuthRequest, db: Session = Depends(get_db)):
    # 1. Verify Google Token
    google_client_id = os.getenv("GOOGLE_CLIENT_ID")
    
    # Check if we should use mock bypass
    use_mock = False
    if not google_client_id or "PLACEHOLDER" in google_client_id or "YOUR_GOOGLE_CLIENT_ID" in google_client_id:
        if request.token.startswith("mock_"):
            use_mock = True
    
    if use_mock:
        # Development Bypass
        email = f"{request.token}@google.com"
        full_name = "Mock " + request.token.split('_')[-1]
    else:
        if not google_client_id:
            raise HTTPException(status_code=500, detail="GOOGLE_CLIENT_ID not configured on server")
            
        idinfo = auth_utils.verify_google_token(request.token)
        if not idinfo:
            raise HTTPException(status_code=400, detail="Invalid Google Token or Verification Failed")
            
        email = idinfo['email']
        full_name = idinfo['name']

    # 2. User Lookup / Creation
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        user = models.User(
            email=email,
            full_name=full_name,
            hashed_password="GOOGLE_AUTH_EXTERNAL",
            role=request.role
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        
        if user.role == models.UserRole.EMPLOYER:
            profile = models.EmployerProfile(user_id=user.id, company_name=f"{full_name}'s Company", company_website="https://change.me")
            db.add(profile)
            db.commit()

    # 3. Issue JWT
    access_token = auth_utils.create_access_token(
        data={"sub": user.email, "role": user.role}
    )
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user_email": user.email,
        "user_name": user.full_name,
        "user_role": user.role
    }

@router.get("/gst-verify/{gstin}")
def verify_gst(gstin: str):
    details = gst_utils.fetch_gst_details(gstin)
    if not details:
        raise HTTPException(status_code=404, detail="GSTIN not found or invalid format")
    return details

