import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

export default function Login() {
  const [data, setData] = useState({});
  const navigate = useNavigate();

  const submit = async () => {
    try {
      const res = await axios.post(`${API}/api/login`, data);
      localStorage.setItem("token", res.data.token);
      navigate("/dashboard");
    } catch (e) {
      alert("Invalid login");
    }
  };

  return (
    <div>
      <h2>Login</h2>

      <input placeholder="Email"
        onChange={(e)=>setData({...data,email:e.target.value})} />

      <input placeholder="Password"
        onChange={(e)=>setData({...data,password:e.target.value})} />

      <button onClick={submit}>Login</button>
    </div>
  );
}