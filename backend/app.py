from flask import Flask, request, jsonify
import pickle
import numpy as np
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
import sqlite3
import os

# Get correct path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(BASE_DIR, "database", "calories.db")

def get_connection():
    return sqlite3.connect(db_path)



def insert_data(data, calories):
    conn = get_connection()
    print("db path=",db_path)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO records 
        (Gender, Age, Height, Weight, Duration, Heart_Rate, Body_Temp, Calories)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data["Gender"],
        data["Age"],
        data["Height"],
        data["Weight"],
        data["Duration"],
        data["Heart_Rate"],
        data["Body_Temp"],
        calories
    ))

    conn.commit()
    conn.close()

# Load your trained model
import joblib
model_path = os.path.join(BASE_DIR, "calory_burn.pkl")
model = joblib.load("calory_burn.pkl")

@app.route("/predict", methods=["POST"])
def predict():
    data = request.json
    print("db path=",db_path)
    
    gender = 1 if data["Gender"] == "male" else 0

    features = np.array([[
        gender,
        float(data["Age"]),
        float(data["Height"]),
        float(data["Weight"]),
        float(data["Duration"]),
        float(data["Heart_Rate"]),
        float(data["Body_Temp"])
    ]])

    prediction = model.predict(features)[0]
     # Save to DB
    insert_data({
        "Gender": gender,
        "Age": float(data["Age"]),
        "Height": float(data["Height"]),
        "Weight": float(data["Weight"]),
        "Duration": float(data["Duration"]),
        "Heart_Rate": float(data["Heart_Rate"]),
        "Body_Temp": float(data["Body_Temp"])
    }, prediction)

    return jsonify({"calories": round(prediction, 2)})

@app.route("/data", methods=["GET"])
def get_data():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT Duration,Calories FROM records")
    rows = cursor.fetchall()
    print(rows)
    conn.close()
    # ✅ Convert to object format
    data = []
    for row in rows:
        data.append({
            "duration": row[0],
            "calories": row[1]
        })

    return jsonify(data)

     


if __name__ == "__main__":
    app.run(debug=True)