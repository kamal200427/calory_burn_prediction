import React, { useState,useEffect } from "react";
import axios from "axios";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import "./App.css";

function App() {
  const [form, setForm] = useState({
    Gender: "",
    Age: "",
    Height: "",
    Weight: "",
    Duration: "",
    Heart_Rate: "",
    Body_Temp: ""
  });

  const [calories, setCalories] = useState(null);
  const [chartData, setChartData] = useState([]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post("http://127.0.0.1:5000/predict", form);
      console.log(res);
      setCalories(res.data.calories)
    } catch (error) {
      console.error(error);
    }
  };
  
useEffect(() => {
  axios.get("http://127.0.0.1:5000/data")
    .then((res) => {
      console.log(res.data);
      
      setChartData(res.data);
    })
    .catch((err) => console.error(err));
}, []);
const calculateBMI = () => {
  const weight = Number(form.Weight);
  const height = Number(form.Height) / 100; // cm → meter

  if (!weight || !height) return null;

  const bmi = weight / (height * height);
  return bmi.toFixed(1);
};
const getBMICategory = (bmi) => {
  if (!bmi) return "";

  if (bmi < 18.5) return "🔵 Underweight (Thin)";
  if (bmi < 25) return "🟢 Normal";
  if (bmi < 30) return "🟡 Overweight";
  return "🔴 Obese (Fat)";
};
  return (
    <div className="container">
      <h1>🔥 Calorie Burn Predictor</h1>

      <form onSubmit={handleSubmit} className="form">
        <select name="Gender" onChange={handleChange} required>
          <option value="">Select Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>

        <input name="Age" placeholder="Age" onChange={handleChange} required />
        <input name="Height" placeholder="Height (cm)" onChange={handleChange} required />
        <input name="Weight" placeholder="Weight (kg)" onChange={handleChange} required />
        <input name="Duration" placeholder="Exacise Duration (min)" onChange={handleChange} required />
        <input name="Heart_Rate" placeholder="Heart Beat Rate" onChange={handleChange} required />
        <input name="Body_Temp" placeholder="Body Temp (°C)" onChange={handleChange} required />

        <button type="submit">Predict</button>
      </form>

      {calories && (
  <div>
    <h2 className="result">🔥 Calories Burned: {calories}</h2>
    <h2 className="bmi">
      ⚖️ BMI: {calculateBMI()}
    </h2>

    <h2 className="category">
      📊 Status: {getBMICategory(calculateBMI())}
    </h2>
  </div>
)}
      {/* Chart */}
      <div className="chart">
      <h2>📈 Duration vs Calories</h2>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#444" />

          <XAxis 
            dataKey="duration"
            stroke="#fff"
            label={{ value: "Duration (min)", position: "insideBottomRight", fill: "#fff" }}
          />

          <YAxis 
            stroke="#fff"
            label={{ value: "Calories", angle: -90, position: "insideLeft", fill: "#fff" }}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: "#111", border: "none" }}
            labelStyle={{ color: "#00f7ff" }}
          />

          <Line 
            type="monotone"
            dataKey="calories"
            stroke="#00f7ff"
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 8 }}
          />
        </LineChart>
      </ResponsiveContainer>
      </div>
    </div>
  );
}

export default App;