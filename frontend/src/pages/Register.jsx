import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

export default function Register() {
  const [data, setData] = useState({});
  const navigate = useNavigate();

  const submit = async () => {
    try {
      await axios.post(`${API}/api/register`, data);
      alert("Registered");
      navigate("/login");
    } catch (e) {
      alert(e.response?.data || "Error");
    }
  };

  return (
    <div>
      <h2>Register</h2>

      <input placeholder="Name"
        onChange={(e)=>setData({...data,name:e.target.value})} />

      <input placeholder="Email"
        onChange={(e)=>setData({...data,email:e.target.value})} />

      <input placeholder="Password"
        onChange={(e)=>setData({...data,password:e.target.value})} />

      <button onClick={submit}>Register</button>
    </div>
  );
}