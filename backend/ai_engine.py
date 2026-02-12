import re
from typing import List, Dict

class AIEngine:
    def __init__(self):
        # High-risk keywords for job scams
        self.scam_keywords = [
            r"earn \$\d+,?\d*", 
            r"work from home", 
            r"no experience required", 
            r"guaranteed income",
            r"fast money",
            r"payment for equipment",
            r"training fee",
            r"security deposit",
            r"wire transfer",
            r"urgent hiring",
            r"immediate start",
            r"whatsapp me",
            r"telegram"
        ]
        
        # Interview red flags
        self.interview_red_flags = [
            r"pay for your background check",
            r"send money for laptop",
            r"buy software from our vendor",
            r"bank account details",
            r"crypto payment",
            r"otp",
            r"password",
            r"social security"
        ]

        self.action_verbs_map = {
            "helped": "facilitated",
            "did": "executed",
            "made": "engineered",
            "tried": "endeavored",
            "worked on": "spearheaded",
            "got": "acquired",
            "showed": "demonstrated",
            "fixed": "resolved",
            "changed": "transformed",
            "led": "orchestrated"
        }

    def scan_job_description(self, text: str) -> Dict:
        # ... (unchanged)
        text = text.lower()
        matches = []
        for pattern in self.scam_keywords:
            if re.search(pattern, text):
                matches.append(pattern)
        
        score = min(len(matches) * 25, 100)
        
        return {
            "scam_probability": score / 100.0,
            "risk_level": "High" if score >= 75 else "Medium" if score >= 40 else "Low",
            "flagged_keywords": matches,
            "is_safe": score < 50
        }

    def analyze_interview_transcript(self, transcript_chunk: str) -> Dict:
        # ... (unchanged)
        text = transcript_chunk.lower()
        threats = []
        for pattern in self.interview_red_flags:
            if re.search(pattern, text):
                threats.append(pattern)
        
        risk_score = min(len(threats) * 35, 100)
        
        action = "none"
        if risk_score >= 80:
            action = "terminate"
        elif risk_score >= 50:
            action = "warn"
        elif risk_score >= 20:
            action = "log"
            
        return {
            "risk_score": risk_score / 100.0,
            "action": action,
            "threats_detected": threats
        }

    def improve_resume(self, text: str) -> Dict:
        improvements = []
        enhanced_text = text
        
        # 1. Action Verb Replacement
        found_weak_verbs = []
        for weak, strong in self.action_verbs_map.items():
            pattern = r'\b' + re.escape(weak) + r'\b'
            if re.search(pattern, enhanced_text, re.IGNORECASE):
                found_weak_verbs.append(weak)
                enhanced_text = re.sub(pattern, strong, enhanced_text, flags=re.IGNORECASE)
        
        if found_weak_verbs:
            improvements.append(f"Replaced passive verbs ({', '.join(found_weak_verbs)}) with strong action verbs.")

        # 2. Check for Quantifiable Metrics
        metrics_found = len(re.findall(r'\d+%|\$\d+|[0-9]+(?:\.[0-9]+)?\s*(?:kg|employees|users|revenue|growth)', text))
        if metrics_found < 2:
            improvements.append("Consider adding more quantifiable metrics (e.g., 'Increased efficiency by 20%' or 'Managed 5+ projects').")

        # 3. Text Length Suggestion
        word_count = len(text.split())
        if word_count < 100:
            improvements.append("Resume section seems short. Elaborate more on specific achievements and responsibilities.")
        elif word_count > 1000:
            improvements.append("Resume is quite long. Try to focus on the most relevant high-impact accomplishments.")

        return {
            "original_text": text,
            "improved_text": enhanced_text,
            "improvements": improvements,
            "impact_score": min(40 + (metrics_found * 15) + (15 if improvements else 0), 100)
        }

    def analyze_url(self, url: str) -> Dict:
        url_lower = url.lower()
        threats = []
        
        # 1. Suspicious Domain Patterns
        suspicious_patterns = [
            r"whatsapp", r"telegram", r"bit\.ly", r"t\.me", r"tinyurl", 
            r"\.xyz", r"\.top", r"\.pw", r"\.info", r"urgenthiring",
            r"payment", r"verify", r"secure-login", r"work-from-home"
        ]
        
        for pattern in suspicious_patterns:
            if re.search(pattern, url_lower):
                threats.append(f"Suspicious pattern detected: {pattern}")

        # 2. Protocol check
        if url_lower.startswith("http://"):
            threats.append("Insecure connection (HTTP)")

        # 3. Trusted Domains (Simplified)
        trusted_domains = ["google.com", "linkedin.com", "glassdoor.com", "indeed.com", "microsoft.com", "amazon.com"]
        is_trusted = any(domain in url_lower for domain in trusted_domains)
        
        # Calculate Risk
        base_risk = len(threats) * 30
        if is_trusted:
            base_risk = max(0, base_risk - 50)
        
        risk_score = min(base_risk, 100)
        
        return {
            "url": url,
            "risk_score": risk_score / 100.0,
            "risk_level": "High" if risk_score >= 70 else "Medium" if risk_score >= 30 else "Low",
            "threats": threats,
            "is_safe": risk_score < 50,
            "domain_trust": 0.9 if is_trusted else 0.3 if threats else 0.5
        }

    def generate_ai_interview_response(self, transcript: List[Dict], custom_questions: List[str] = None) -> str:
        """
        Generates the next step in an AI-led mock interview.
        Supports custom questions provided by the employer.
        """
        # 1. Identity context: Is this the first message?
        if not transcript:
            greeting = "Welcome! I'm your AI Interviewer today."
            if custom_questions and len(custom_questions) > 0:
                return f"{greeting} Let's begin with the employer's first custom assessment: {custom_questions[0]}"
            return f"{greeting} Since your human interviewer is currently unavailable, I'll be conducting a neural baseline assessment. Could you start by introducing yourself and telling me about your background?"

        # 2. Analyze the flow
        question_count = sum(1 for m in transcript if m.get("role") == "ai_interviewer")
        
        # 3. Handle Custom Questions if present
        if custom_questions and len(custom_questions) > 0:
            if question_count < len(custom_questions):
                # Ask the next custom question
                return custom_questions[question_count]
            else:
                return "Thank you for answering those specialized assessment questions. I've recorded them for human evaluation. Do you have any final remarks before we conclude?"

        # 4. Simple State Machine for Neural Baseline Interview Flow (Fallback)
        if question_count == 1:
            return "That's insightful. For your next challenge: Could you describe a particularly complex technical problem you've solved recently and the steps you took?"
        
        if question_count == 2:
            return "Collaboration is key in our ecosystem. Tell me about a time you had a conflict with a team member and how you resolved it professionally."

        if question_count == 3:
            return "Interesting. Given the role requirements, how do you handle tight deadlines or high-pressure delivery cycles?"

        if question_count == 4:
            return "Final question for this baseline: Where do you see your technical trajectory in the next 3 years, and how does this role facilitate that?"

        if question_count >= 5:
            return "Thank you for participating in this neural baseline assessment. I've recorded your responses for human review. Do you have any final questions for me before we terminate the session?"

        return "I see. Could you elaborate more on that from a technical perspective?"

    def extract_questions(self, text: str) -> List[str]:
        # Simple extraction using regex for question marks and common question starters
        # In a real app, this would use an LLM or more complex NLP
        sentences = re.split(r'[.!?]', text)
        questions = []
        
        question_starters = [
            "what", "how", "why", "when", "where", "who", "can", "could", 
            "would", "do", "does", "did", "tell", "describe", "explain"
        ]
        
        for sentence in sentences:
            sentence = sentence.strip()
            if not sentence: continue
            
            # Check if it ends with ? or starts with a known question word
            is_question = any(sentence.lower().startswith(word) for word in question_starters)
            
            if is_question and len(sentence.split()) > 3:
                # Basic cleaning
                clean_q = sentence.capitalize()
                if not clean_q.endswith('?'):
                    clean_q += '?'
                questions.append(clean_q)
                
        return questions

# Singleton instance
ai_engine = AIEngine()
