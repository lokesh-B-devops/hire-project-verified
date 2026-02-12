import requests

print("Testing http://localhost:8000/")
try:
    r = requests.get("http://localhost:8000/", timeout=5)
    print(f"Status Code: {r.status_code}")
    print(f"Headers: {dict(r.headers)}")
    print(f"\nResponse Content (first 500 chars):")
    print(r.text[:500])
except Exception as e:
    print(f"Error: {type(e).__name__}: {e}")

print("\n" + "="*50)
print("Testing http://localhost:8000/api/health")
try:
    r = requests.get("http://localhost:8000/api/health", timeout=5)
    print(f"Status Code: {r.status_code}")
    print(f"Response: {r.json()}")
except Exception as e:
    print(f"Error: {type(e).__name__}: {e}")
