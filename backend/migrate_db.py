import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "verifiedhire.db")

def migrate():
    print(f"Checking database at {db_path}...")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # List of columns to add (Table, Column, Type, Default)
    migrations = [
        ("interviews", "is_ai_mock", "BOOLEAN", "0"),
        ("interviews", "employer_joined_at", "DATETIME", "NULL"),
        ("employer_profiles", "gstin", "VARCHAR", "NULL"),
        ("employer_profiles", "linkedin_profile", "VARCHAR", "NULL"),
        ("employer_profiles", "legal_name", "VARCHAR", "NULL"),
        ("employer_profiles", "address", "VARCHAR", "NULL"),
        ("employer_profiles", "company_email", "VARCHAR", "NULL"),
        ("employer_profiles", "is_email_verified", "BOOLEAN", "0"),
        ("interviews", "custom_questions", "TEXT", "NULL"),
    ]

    for table, column, col_type, default in migrations:
        try:
            # Check if column exists
            cursor.execute(f"PRAGMA table_info({table})")
            columns = [info[1] for info in cursor.fetchall()]
            
            if column not in columns:
                print(f"Adding column '{column}' to table '{table}'...")
                query = f"ALTER TABLE {table} ADD COLUMN {column} {col_type} DEFAULT {default}"
                cursor.execute(query)
                print(f"Successfully added '{column}'")
            else:
                print(f"Column '{column}' already exists in '{table}'")
        except Exception as e:
            print(f"Error migrating {table}.{column}: {e}")

    conn.commit()
    conn.close()
    print("Migration complete.")

if __name__ == "__main__":
    migrate()
