import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import logger from "../utils/logger";

function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/register", form);
      logger.info(`User registered with email: ${form.email}`);
      setMessage(res.data.message || "Registered successfully!");
      setTimeout(() => navigate("/login"), 1000); // redirect after register
    } catch (err) {
      logger.error(`Error registering user: ${err.message}`);
      setMessage(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded shadow-md w-80"
      >
        <h2 className="text-xl mb-4">Register</h2>

        <input
          className="border p-2 w-full mb-2"
          placeholder="Name"
          name="name"
          value={form.name}
          onChange={handleChange}
        />
        <input
          className="border p-2 w-full mb-2"
          placeholder="Email"
          type="email"
          name="email"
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
          Register
        </button>

        {message && <p className="mt-2 text-sm">{message}</p>}

        <p className="text-sm mt-3">
          Already registered?{" "}
          <Link to="/login" className="text-blue-500">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
