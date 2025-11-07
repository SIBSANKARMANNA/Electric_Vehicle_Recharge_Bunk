import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import logger from "../utils/logger";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // { id, name, email, role }
  const [loading, setLoading] = useState(true); 
  const navigate = useNavigate();

  // ✅ Load user from localStorage when app starts
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
    }
    setLoading(false); 
  }, []);

  
  // ✅ Login handler
  const login = (data) => {
    logger.info(`User ${data.user.id} logged in`);
    setUser(data.user);
    logger.info("user data after login:", data.user);

    localStorage.setItem("user", JSON.stringify(data.user));
    localStorage.setItem("token", data.token);

    navigate("/dashboard");
  };

  // ✅ Logout handler
  const logout = () => {
    logger.info(`User ${user?.id} logged out`);
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (loading) {
    // show spinner until we check localStorage
    return (
      <div className="flex justify-center items-center h-screen">
        Loading...
      </div>
    );
  }

  
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

