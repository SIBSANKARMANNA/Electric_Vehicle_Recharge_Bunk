import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function Home() {
  const { user } = useContext(AuthContext);

  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-6 bg-gradient-to-b from-blue-50 to-blue-100 min-h-[80vh]">
      {/* Title */}
      <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
        Welcome to <span className="text-blue-600">EV Recharge Bunk</span>
      </h1>

      {/* Subtitle */}
      <p className="text-gray-600 text-lg md:text-xl max-w-2xl mb-8">
        Effortlessly book charging slots for your electric vehicle, 
        avoid long queues, and explore nearby charging stations. 
        Making EV travel smarter and seamless 🚗⚡
      </p>

      {/* Action Buttons */}
      {!user ? (
        <div className="space-x-4">
          <Link
            to="/login"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-lg font-medium"
          >
            Register
          </Link>
        </div>
      ) : (
        <div className="space-x-4">
          <Link
            to="/dashboard"
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            Go to Dashboard
          </Link>
          <Link
            to="/my-bookings"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            My Bookings
          </Link>
        </div>
      )}

      {/* Features Section */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl">
        <div className="p-6 bg-white shadow-md rounded-lg">
          <h3 className="text-xl font-semibold mb-2">🔍 Find Stations</h3>
          <p className="text-gray-600">
            Locate EV charging bunks nearby using interactive maps powered by 
            OpenStreetMap & Leaflet.
          </p>
        </div>

        <div className="p-6 bg-white shadow-md rounded-lg">
          <h3 className="text-xl font-semibold mb-2">⚡ Book Slots</h3>
          <p className="text-gray-600">
            Reserve a charging slot in advance and reduce waiting times at 
            charging stations.
          </p>
        </div>

        <div className="p-6 bg-white shadow-md rounded-lg">
          <h3 className="text-xl font-semibold mb-2">📊 Manage Bookings</h3>
          <p className="text-gray-600">
            View booking history, manage reservations, and track charging 
            status updates in real time.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Home;
