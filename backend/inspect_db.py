import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "verifiedhire.db")

def inspect():
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = [t[0] for t in cursor.fetchall()]
    
    with open("schema_dump.txt", "w") as f:
        for table in tables:
            f.write(f"\n--- TABLE: {table} ---\n")
            cursor.execute(f"PRAGMA table_info({table})")
            for info in cursor.fetchall():
                f.write(f"{info[1]} ({info[2]})\n")
    
    conn.close()
    print("Schema dumped to schema_dump.txt")

if __name__ == "__main__":
    inspect()
