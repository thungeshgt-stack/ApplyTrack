
import sqlite3
from pathlib import Path
from flask import current_app, has_app_context


DB_PATH = Path(__file__).parent / "applytrack.db"


# ==========================================
# DATABASE CONNECTION
# ==========================================

def get_connection():

    db_path = (
        current_app.config.get("DATABASE", DB_PATH)
        if has_app_context()
        else DB_PATH
    )

    connection = sqlite3.connect(
        db_path,
        timeout=10
    )

    connection.row_factory = sqlite3.Row

    # Enable foreign key support
    connection.execute("PRAGMA foreign_keys = ON")

    return connection


# ==========================================
# INITIALIZE DATABASE
# ==========================================

def initialize_database():

    connection = get_connection()

    try:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                company_name TEXT NOT NULL,
                role TEXT NOT NULL,
                location TEXT,
                status TEXT DEFAULT 'Applied',
                applied_date TEXT,
                interview_date TEXT,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        connection.commit()

        print("Database ready!")

    except sqlite3.Error:
        connection.rollback()
        raise

    finally:
        connection.close()


# ==========================================
# RUN DATABASE INITIALIZATION
# ==========================================

if __name__ == "__main__":
    initialize_database()
