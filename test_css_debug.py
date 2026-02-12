import requests
import sys

try:
    r = requests.get("http://localhost:8000/assets/index-BxJCrZht.css", timeout=5)
    with open("test_output_css.txt", "w", encoding="utf-8") as f:
        f.write(f"Status Code: {r.status_code}\n")
        f.write(f"Content-Type: {r.headers.get('Content-Type')}\n")
        f.write(f"Content-Length: {len(r.text)}\n")
        f.write("-" * 20 + "\n")
        f.write(r.text[:200])
except Exception as e:
    with open("test_output_css.txt", "w") as f:
        f.write(f"Error: {e}")
