try:
    from google.oauth2 import id_token
    from google.auth.transport import requests
    print("Success: google-auth is installed and working")
except ImportError as e:
    print(f"ImportError: {e}")
except Exception as e:
    print(f"Exception: {e}")
