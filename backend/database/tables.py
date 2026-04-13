import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
# ✅ Correct path (same folder)
db_path = os.path.join(BASE_DIR, "calories.db")

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    Gender INTEGER,
    Age REAL,
    Height REAL,
    Weight REAL,
    Duration REAL,
    Heart_Rate REAL,
    Body_Temp REAL,
    Calories REAL
)
""")

conn.commit()
conn.close()

print("Database created ✅")