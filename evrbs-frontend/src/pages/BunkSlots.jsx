import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api/axios";
import { io } from "socket.io-client";
import logger from "../utils/logger";

// ✅ connect to backend socket.io
const socket = io("http://localhost:4000");

function BunkSlots() {
  const { bunkId } = useParams();
  const [slots, setSlots] = useState([]);
  const [bunk, setBunk] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);

  // Fetch slots + bunk info
  useEffect(() => {
    const fetchSlots = async () => {
      try {
        const res = await API.get(`/slots/${bunkId}`); // ✅ new endpoint
        logger.info("Slots fetched successfully");
        setSlots(res.data.slots);
        setBunk(res.data.bunk);
      } catch (err) {
        logger.error("Error fetching slots:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();

    // ✅ subscribe to real-time updates
    socket.on("slotUpdated", (data) => {
      setSlots((prevSlots) =>
        prevSlots.map((slot) =>
          slot._id === data.slotId ? { ...slot, status: data.status } : slot
        )
      );
    });

    return () => {
      socket.off("slotUpdated");
    };
  }, [bunkId]);

  // Book a slot
  const handleBook = async (slotId) => {
    try {
      const res = await API.post("/bookings", { slotId }); // ✅ backend expects slotId only
      logger.info(`Slot ${slotId} booked successfully`);
      setBooking(res.data.booking); // response has { message, booking }
      alert("Booking Confirmed ✅");
    } catch (err) {
      alert("Booking failed ❌");
      logger.error("Error booking slot:", err);
      console.log("error", err);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">{bunk?.name}</h1>
      <p>{bunk?.address}</p>

      <h2 className="text-lg font-semibold mt-4">Available Slots</h2>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-3">
        {slots.map((slot) => (
          <div
            key={slot._id}
            className={`border p-3 rounded ${
              slot.status === "available"
                ? "bg-green-100"
                : "bg-gray-200 cursor-not-allowed"
            }`}
          >
            <p className="font-semibold">Slot #{slot._id.slice(-4)}</p>
            <p>Status: {slot.status}</p>

            {slot.status === "available" && (
              <button
                className="mt-2 px-2 py-1 bg-blue-500 text-white rounded text-sm"
                onClick={() => handleBook(slot._id)}
              >
                Book Now
              </button>
            )}
          </div>
        ))}
      </div>

      {booking && (
        <div className="mt-5 p-3 border rounded bg-blue-50">
          <h3 className="font-bold">Booking Confirmed 🎉</h3>
          <p>Bunk: {bunk?.name}</p>
          <p>Slot: {booking.slotId}</p>
          <p>Status: {booking.status}</p>
        </div>
      )}
    </div>
  );
}

export default BunkSlots;

