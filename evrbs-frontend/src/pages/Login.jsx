import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import logger from "../utils/logger";

function Login() {
  const { login } = useContext(AuthContext); // from context
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/login", form);
      logger.info(`User ${form.email} logged in`);  
      // res.data should contain token, role, name
      login(res.data); // save to context + localStorage
      setMessage("Login successful!");
      navigate("/dashboard");
    } catch (err) {
      logger.error(`Error logging in user: ${err.message}`);
      setMessage(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded shadow-md w-80"
      >
        <h2 className="text-xl mb-4">Login</h2>

        <input
          className="border p-2 w-full mb-2"
          placeholder="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
        />

        <div className="relative mb-2">
          <input
            className="border p-2 w-full"
            placeholder="Password"
            type={showPassword ? "text" : "password"}
            name="password"
            value={form.password}
            onChange={handleChange}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2 top-2 text-sm"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button
          className="bg-green-600 text-white p-2 w-full rounded"
          type="submit"
        >
          Login
        </button>

        {message && <p className="mt-2 text-sm">{message}</p>}

        <p className="text-sm mt-3">
          Not registered?{" "}
          <Link to="/register" className="text-blue-500">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
