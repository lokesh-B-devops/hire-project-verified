import requests

def check_url(url):
    print(f"Checking {url}")
    try:
        r = requests.get(url, timeout=5)
        print(f"Status: {r.status_code}")
        print(f"Content-Type: {r.headers.get('Content-Type')}")
        print(f"Content-Length: {r.headers.get('Content-Length')}")
        print(f"Sample: {r.text[:100]}")
    except Exception as e:
        print(f"Error: {e}")

check_url("http://localhost:8000/")
check_url("http://localhost:8000/assets/index-DQj16e18.js")
check_url("http://localhost:8000/assets/index-BxJCrZht.css")
