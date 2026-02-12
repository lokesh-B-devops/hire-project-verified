import requests

print("Testing CSS file loading...")
try:
    r = requests.get("http://localhost:8000/assets/index-BxJCrZht.css", timeout=5)
    print(f"Status Code: {r.status_code}")
    print(f"Content-Type: {r.headers.get('Content-Type')}")
    print(f"Content-Length: {len(r.text)}")
    print(f"\nFirst 500 characters of CSS:")
    print(r.text[:500])
    
    # Check if it contains Tailwind
    if '@tailwind' in r.text or 'tailwindcss' in r.text:
        print("\n✓ Contains Tailwind directives")
    else:
        print("\n✗ Does NOT contain Tailwind directives")
        
    if '.glass' in r.text:
        print("✓ Contains .glass class")
    else:
        print("✗ Does NOT contain .glass class")
        
except Exception as e:
    print(f"Error: {e}")
