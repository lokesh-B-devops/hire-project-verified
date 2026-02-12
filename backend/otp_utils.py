import random
import string
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

def generate_otp(length: int = 6) -> str:
    """Generate a random numeric OTP."""
    return ''.join(random.choices(string.digits, k=length))

def send_otp_real(email: str, otp: str):
    """
    Sends a real OTP email using SMTP settings from .env.
    """
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = os.getenv("SMTP_PORT")
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASSWORD")

    # Check if configured
    if not all([smtp_host, smtp_port, smtp_user, smtp_pass]) or "your-email" in smtp_user:
        msg = f"MOCK OTP FOR {email}: {otp}"
        print("\n" + "!"*50)
        print("WARNING: SMTP NOT CONFIGURED IN .env")
        print("Using MOCK OTP. For real email, update your-email@gmail.com in backend/.env")
        print(msg)
        print("!"*50 + "\n")
        with open("otp_debug.txt", "a") as f:
            f.write(msg + "\n")
        return True # Return True even for mock so registration can proceed if they know the code

    try:
        msg = MIMEMultipart()
        msg['From'] = smtp_user
        msg['To'] = email
        msg['Subject'] = f"{otp} is your VerifiedHire security code"

        body = f"""
        Hello,

        Your one-time password (OTP) for VerifiedHire registration is: {otp}

        This code will expire in 10 minutes. 
        If you did not request this, please ignore this email.

        Stay Safe,
        VerifiedHire Security Team
        """
        msg.attach(MIMEText(body, 'plain'))

        server = smtplib.SMTP(smtp_host, int(smtp_port))
        server.starttls()
        server.login(smtp_user, smtp_pass)
        server.send_message(msg)
        server.quit()
        print(f"SUCCESS: Real OTP sent to {email}")
        return True
    except Exception as e:
        print(f"ERROR: Failed to send real email: {str(e)}")
        # Fallback to console print so user can still test
        msg = f"FALLBACK MOCK OTP FOR {email}: {otp}"
        print("\n" + "!"*50)
        print("WARNING: SMTP SEND FAILED")
        print(msg)
        print("!"*50 + "\n")
        with open("otp_debug.txt", "a") as f:
            f.write(msg + "\n")
        return True # Return True even on failure so user can use the console-printed code

# Alias for backward compatibility in auth.py
send_otp_mock = send_otp_real
