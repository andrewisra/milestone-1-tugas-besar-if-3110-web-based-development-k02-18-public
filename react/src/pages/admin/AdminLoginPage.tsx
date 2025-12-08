import { useState } from "react";
import { useAdminAuth } from "../../hooks/useAdminAuth";
import { useNavigate } from "react-router-dom";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { setToken } = useAdminAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/node/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError("Email atau password salah");
      return;
    }

    setToken(data.token);
    navigate("/admin/dashboard");
  }

  return (
    <div className="h-screen flex items-center justify-center bg-slate-100">
      <form onSubmit={handleLogin} className="bg-white p-6 shadow-md rounded w-80">
        <h1 className="text-xl font-bold mb-4">Admin Login</h1>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <input
          className="border w-full p-2 mt-3"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          className="border w-full p-2 mt-3"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="w-full mt-4 bg-blue-600 text-white p-2 rounded">
          Login
        </button>
      </form>
    </div>
  );
}
