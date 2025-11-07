import { useEffect, useState } from "react";
import API from "../api/axios";
import logger from "../utils/logger";

function Profile() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    role: "",
    vehicle: ""
  });
  const [message, setMessage] = useState("");

  // ✅ Fetch profile when page loads
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get("/profile", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        logger.info("Profile data fetched successfully");
        setForm(res.data);
        console.log('Profile data:', res.data);
      } catch (err) {
        setMessage(err.response?.data?.message || "Failed to load profile");
        logger.error("Error fetching profile:", err);
      }
    };
    fetchProfile();
  }, []);

  // ✅ Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Update profile
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put(
        "/profile/update",
        {
          name: form.name,
          email: form.email,
          mobile: form.mobile,
          vehicle: form.vehicle
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        }
      );
      logger.info("Profile updated successfully");
      setMessage(res.data.message || "Profile updated successfully!");
      setForm(res.data.user);
    } catch (err) {
      setMessage(err.response?.data?.message || "Update failed");
      logger.error("Error updating profile:", err);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded shadow-md w-96"
      >
        <h2 className="text-xl mb-4 font-bold">My Profile</h2>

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
        <input
          className="border p-2 w-full mb-2"
          placeholder="Mobile"
          name="mobile"
          value={form.mobile}
          onChange={handleChange}
        />
        <input
          className="border p-2 w-full mb-2"
          placeholder="Vehicle"
          name="vehicle"
          value={form.vehicle}
          onChange={handleChange}
        />

        {/* Role shown but not editable */}
        <input
          className="border p-2 w-full mb-4 bg-gray-100"
          placeholder="Role"
          name="role"
          value={form.role}
          disabled
        />

        <button
          className="bg-green-600 text-white p-2 w-full rounded"
          type="submit"
        >
          Update Profile
        </button>

        {message && <p className="mt-2 text-sm text-center">{message}</p>}
      </form>
    </div>
  );
}

export default Profile;
