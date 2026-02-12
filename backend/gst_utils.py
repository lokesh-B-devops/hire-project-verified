import random

# Mock GSTIN database for demonstration purposes
MOCK_GST_DATA = {
    "22AAAAA0000A1Z5": {
        "legal_name": "TechCorp Solutions Pvt Ltd",
        "address": "123 Innovation Hub, Cyber City, Hyderabad, 500081",
        "business_type": "Private Limited Company",
        "status": "Active"
    },
    "29ABCDE1234F1Z5": {
        "legal_name": "GreenLife Agro Industries",
        "address": "456 Eco Park, Residency Road, Bangalore, 560001",
        "business_type": "Partnership Firm",
        "status": "Active"
    },
    "07AAACR1234Q1ZP": {
        "legal_name": "Global Retail Ventures",
        "address": "789 Metro Mall, Connaught Place, New Delhi, 110001",
        "business_type": "Sole Proprietorship",
        "status": "Active"
    }
}

def fetch_gst_details(gstin: str):
    """
    Simulates fetching GST details from an external API.
    In a real app, this would use 'https://api.gst.gov.in' or a 3rd party service.
    """
    gstin = gstin.upper().strip()
    
    # Return mock data if it exists
    if gstin in MOCK_GST_DATA:
        return MOCK_GST_DATA[gstin]
    
    # If not in mock data, return a generic "Verified" response for demo purposes
    # as long as it looks like a valid GSTIN format (basic check)
    if len(gstin) == 15:
        return {
            "legal_name": f"Verified Company ({gstin})",
            "address": "Verified Business Address (Fetched via GSTIN)",
            "business_type": "Verified Organization",
            "status": "Active"
        }
        
    return None
