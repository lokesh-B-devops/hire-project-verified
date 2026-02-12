import requests

# Test the main page
print("=" * 50)
print("Testing http://localhost:8000/")
print("=" * 50)
try:
    r = requests.get("http://localhost:8000/", timeout=5)
    print(f"Status: {r.status_code}")
    print(f"Content-Type: {r.headers.get('Content-Type')}")
    print(f"Content-Length: {len(r.text)}")
    print("\nFirst 500 chars of response:")
    print(r.text[:500])
    print("\n" + "=" * 50)
except Exception as e:
    print(f"Error: {e}")

# Test the JS file
print("\nTesting http://localhost:8000/assets/index-Cqkhs0Qe.js")
print("=" * 50)
try:
    r = requests.get("http://localhost:8000/assets/index-Cqkhs0Qe.js", timeout=5)
    print(f"Status: {r.status_code}")
    print(f"Content-Type: {r.headers.get('Content-Type')}")
    print(f"Content-Length: {len(r.text)}")
    print(f"First 200 chars: {r.text[:200]}")
except Exception as e:
    print(f"Error: {e}")

# Test the CSS file
print("\n" + "=" * 50)
print("Testing http://localhost:8000/assets/index-BxJCrZht.css")
print("=" * 50)
try:
    r = requests.get("http://localhost:8000/assets/index-BxJCrZht.css", timeout=5)
    print(f"Status: {r.status_code}")
    print(f"Content-Type: {r.headers.get('Content-Type')}")
    print(f"Content-Length: {len(r.text)}")
except Exception as e:
    print(f"Error: {e}")

# Test the test page
print("\n" + "=" * 50)
print("Testing http://localhost:8000/test.html")
print("=" * 50)
try:
    r = requests.get("http://localhost:8000/test.html", timeout=5)
    print(f"Status: {r.status_code}")
    print(f"Content: {r.text}")
except Exception as e:
    print(f"Error: {e}")
