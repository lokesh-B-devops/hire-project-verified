import subprocess
import os

try:
    # Use shell=True for windows to handle npm correctly
    result = subprocess.run(["npm", "run", "build"], cwd="frontend", capture_output=True, text=True, shell=True)
    
    print("STDOUT:", result.stdout)
    print("STDERR:", result.stderr)
    
    with open("build_debug_log.txt", "w", encoding="utf-8") as f:
        f.write("STDOUT:\n")
        f.write(result.stdout)
        f.write("\nSTDERR:\n")
        f.write(result.stderr)
        
except Exception as e:
    print(f"Error: {e}")
