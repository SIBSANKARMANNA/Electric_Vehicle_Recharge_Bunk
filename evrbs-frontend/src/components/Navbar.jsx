import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav className="bg-gray-800 text-white px-6 py-3 flex justify-between items-center">
      {/* Logo/Home */}
      <Link to="/" className="text-xl font-bold">EV Recharge</Link>

      {/* Links */}
      <div className="space-x-4">
        <Link to="/">Home</Link>

        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}

        {user && (
          <>
        
            <Link to="/profile">Profile</Link>
            <Link to="/dashboard">Dashboard</Link>
            {user.role !== "admin" && (
              <>
                <Link to="/my-bookings">My Bookings</Link>
                
              </>
            )}

            {user.role === "admin" && (
              <>
                <Link to="/admin">Admin</Link>
              </>
            )}

            <button
              onClick={logout}
              className="bg-red-500 px-3 py-1 rounded ml-3"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
