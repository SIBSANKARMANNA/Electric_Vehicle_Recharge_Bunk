import { useEffect, useState } from "react";
import API from "../api/axios";
import logger from "../utils/logger";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const res = await API.get("/bookings");
      logger.info("Bookings fetched successfully");
      setBookings(res.data.bookings);
    } catch (err) {
      logger.error("Error fetching bookings:", err);
    } finally {
      setLoading(false);
    }
  };

 useEffect(() => {
  fetchBookings(); // initial load

  const interval = setInterval(() => {
    fetchBookings(); // refresh bookings every 5s
  }, 5000);

  return () => clearInterval(interval); // cleanup
}, []);

  const cancelBooking = async (id) => {
    try {
      await API.put(`/bookings/${id}/cancel`);
      logger.info(`Booking ${id} cancelled`);
      alert("Booking cancelled ❌");
      fetchBookings(); // refresh
    } catch (err) {
      alert("Cancel failed");
      logger.error("Error cancelling booking:", err);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">My Bookings</h1>

      {bookings.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
        <div className="grid gap-3">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="border p-3 rounded flex justify-between items-center"
            >
              <div>
                <p className="font-semibold">{b.bunkId?.name}</p>
                <p className="text-sm">{b.bunkId?.address}</p>
                <p className="text-sm">Slot: {b.slotId?._id.slice(-4)}</p>
                <p className="text-sm">Status: {b.status}</p>
              </div>
              {b.status === "booked" && (
                <button
                  onClick={() => cancelBooking(b._id)}
                  className="px-3 py-1 bg-red-500 text-white rounded"
                >
                  Cancel
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
