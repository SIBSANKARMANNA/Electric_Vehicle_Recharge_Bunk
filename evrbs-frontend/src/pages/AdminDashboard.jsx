import { useEffect, useState } from "react";
import API from "../api/axios";
import logger from "../utils/logger";

const SLOT_STATUS_OPTIONS = ["available", "booked", "in-progress", "completed"];
const BOOKING_STATUS_OPTIONS = ["booked", "canceled", "completed"];

function AdminDashboard() {
  const [bunks, setBunks] = useState([]);
  const [selectedBunk, setSelectedBunk] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [slots, setSlots] = useState([]);

  // New bunk form
  const [newBunk, setNewBunk] = useState({
    name: "",
    address: "",
    contact: "",
    chargers: 1,
    pricing: 0,
    lat: "",
    lng: ""
  });

  // Edit bunk
  const [editingBunkId, setEditingBunkId] = useState(null);
  const [editBunk, setEditBunk] = useState({
    name: "",
    address: "",
    contact: "",
    chargers: 1,
    pricing: 0,
    lat: "",
    lng: ""
  });

  // New slot form
  const [newSlot, setNewSlot] = useState({ time: "" });

  useEffect(() => {
    fetchBunks();
  }, []);

  // === Fetch functions ===
  const fetchBunks = async () => {
    try {
      const res = await API.get("/bunks");
      logger.info("Bunks fetched successfully");
      console.log('bunks', res.data.bunks);
      setBunks(res.data.bunks || []);
    } catch (err) {
      logger.error("Error fetching bunks:", err);
      console.error(err);
    }
  };

  const fetchBookings = async (bunkId) => {
    try {
      const res = await API.get(`/bookings/admin`);
      logger.info("Bookings fetched successfully");
      console.log('bookings', res.data.bookings);
      setBookings(res.data.bookings || []);
      setSelectedBunk(bunkId);
      fetchSlots(bunkId);
    } catch (err) {
      logger.error("Error fetching bookings:", err);
      console.error(err);
    }
  };

  const fetchSlots = async (bunkId) => {
    try {
      const res = await API.get(`/slots/${bunkId}`);
      logger.info("Slots fetched successfully");
      setSlots(res.data.slots || []);
    } catch (err) {
      logger.error("Error fetching slots:", err);
      console.error(err);
    }
  };

  // === Helpers ===
  const toLocation = (lat, lng) => ({
    type: "Point",
    coordinates: [parseFloat(lng), parseFloat(lat)]
  });

  // === Bunk CRUD ===
  const createBunk = async () => {
    try {
      const payload = {
        ...newBunk,
        chargers: Number(newBunk.chargers),
        pricing: Number(newBunk.pricing),
        location: toLocation(newBunk.lat, newBunk.lng)
      };
      await API.post("/bunks", payload);
      logger.info(`Bunk ${newBunk.name} created successfully`);
      setNewBunk({
        name: "",
        address: "",
        contact: "",
        chargers: 1,
        pricing: 0,
        lat: "",
        lng: ""
      });
      fetchBunks();
    } catch (err) {
      console.error(err);
      logger.error("Error creating bunk:", err);
      alert("Create bunk failed");
    }
  };

  const startEditBunk = (b) => {
    setEditingBunkId(b._id);
    setEditBunk({
      name: b.name,
      address: b.address,
      contact: b.contact,
      chargers: b.chargers,
      pricing: b.pricing,
      lat: b.location?.coordinates?.[1] || "",
      lng: b.location?.coordinates?.[0] || ""
    });
  };

  const saveBunk = async (bunkId) => {
    try {
      const payload = {
        ...editBunk,
        chargers: Number(editBunk.chargers),
        pricing: Number(editBunk.pricing),
        location: toLocation(editBunk.lat, editBunk.lng)
      };
      await API.put(`/bunks/${bunkId}`, payload);
      logger.info(`Bunk ${editBunk.name} updated successfully`);
      setEditingBunkId(null);
      fetchBunks();
    } catch (err) {
      console.error(err);
      logger.error("Error updating bunk:", err);
      alert("Update bunk failed");
    }
  };

  const deleteBunk = async (bunkId) => {
    if (!confirm("Delete this bunk?")) return;
    try {
      await API.delete(`/bunks/${bunkId}`);
      logger.info(`Bunk ${bunkId} deleted successfully`);
      if (selectedBunk === bunkId) {
        setSelectedBunk(null);
        setBookings([]);
        setSlots([]);
      }
      fetchBunks();
    } catch (err) {
      logger.error("Error deleting bunk:", err);
      console.error(err);
      alert("Delete bunk failed");
    }
  };

  // === Slot CRUD ===
  const addSlot = async () => {
    if (!selectedBunk) return alert("Select a bunk first");
    try {
      await API.post("/slots", { bunkId: selectedBunk, time: newSlot.time });
      logger.info(`Slot added to bunk ${selectedBunk} successfully`);
      setNewSlot({ time: "" });
      fetchSlots(selectedBunk);
    } catch (err) {
      console.error(err);
      logger.error("Error adding slot:", err);
      alert("Add slot failed");
    }
  };

  const updateSlotStatus = async (slotId, status) => {
    try {
      await API.put(`/slots/${slotId}`, { status });
      logger.info(`Slot ${slotId} status updated successfully`);
      setSlots((prev) =>
        prev.map((s) => (s._id === slotId ? { ...s, status } : s))
      );
    } catch (err) {
      console.error(err);
      logger.error("Error updating slot:", err);
      alert("Update slot failed");
    }
  };

  const deleteSlot = async (slotId) => {
    if (!confirm("Delete slot?")) return;
    try {
      await API.delete(`/slots/${slotId}`);
      logger.info(`Slot ${slotId} deleted successfully`);
      setSlots((prev) => prev.filter((s) => s._id !== slotId));
    } catch (err) {
      console.error(err);
      logger.error("Error deleting slot:", err);
      alert("Delete slot failed");
    }
  };

  // === Booking status ===
  const updateBookingStatus = async (bookingId, status) => {
    try {
      await API.put(`/bookings/${bookingId}/status`, { status });
      logger.info(`Booking ${bookingId} status updated to ${status}`);
      setBookings((prev) =>
        prev.map((bk) => (bk._id === bookingId ? { ...bk, status } : bk))
      );
    } catch (err) {
      console.error(err);
      logger.error("Error updating booking:", err);
      alert("Update booking failed");
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Admin Dashboard</h1>

      {/* Create Bunk */}
      <div className="mb-6">
        <h2 className="font-semibold">Create New Bunk</h2>
        <div className="grid grid-cols-2 gap-2">
          <input
            className="border p-2"
            placeholder="Name"
            value={newBunk.name}
            onChange={(e) => setNewBunk({ ...newBunk, name: e.target.value })}
          />
          <input
            className="border p-2"
            placeholder="Address"
            value={newBunk.address}
            onChange={(e) => setNewBunk({ ...newBunk, address: e.target.value })}
          />
          <input
            className="border p-2"
            placeholder="Contact"
            value={newBunk.contact}
            onChange={(e) => setNewBunk({ ...newBunk, contact: e.target.value })}
          />
          <input
            className="border p-2"
            type="number"
            placeholder="Chargers"
            value={newBunk.chargers}
            onChange={(e) => setNewBunk({ ...newBunk, chargers: e.target.value })}
          />
          <input
            className="border p-2"
            type="number"
            placeholder="Pricing"
            value={newBunk.pricing}
            onChange={(e) => setNewBunk({ ...newBunk, pricing: e.target.value })}
          />
          <input
            className="border p-2"
            placeholder="Latitude"
            value={newBunk.lat}
            onChange={(e) => setNewBunk({ ...newBunk, lat: e.target.value })}
          />
          <input
            className="border p-2"
            placeholder="Longitude"
            value={newBunk.lng}
            onChange={(e) => setNewBunk({ ...newBunk, lng: e.target.value })}
          />
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 mt-2" onClick={createBunk}>
          Create
        </button>
      </div>

      {/* List Bunks */}
      <div>
        <h2 className="font-semibold mb-2">Manage Bunks</h2>
        {bunks.map((b) => (
          <div key={b._id} className="border p-3 mb-3 rounded">
            {editingBunkId === b._id ? (
              <div className="grid grid-cols-2 gap-2">
                <input
                  className="border p-2"
                  value={editBunk.name}
                  onChange={(e) => setEditBunk({ ...editBunk, name: e.target.value })}
                />
                <input
                  className="border p-2"
                  value={editBunk.address}
                  onChange={(e) => setEditBunk({ ...editBunk, address: e.target.value })}
                />
                <input
                  className="border p-2"
                  value={editBunk.contact}
                  onChange={(e) => setEditBunk({ ...editBunk, contact: e.target.value })}
                />
                <input
                  className="border p-2"
                  type="number"
                  value={editBunk.chargers}
                  onChange={(e) => setEditBunk({ ...editBunk, chargers: e.target.value })}
                />
                <input
                  className="border p-2"
                  type="number"
                  value={editBunk.pricing}
                  onChange={(e) => setEditBunk({ ...editBunk, pricing: e.target.value })}
                />
                <input
                  className="border p-2"
                  value={editBunk.lat}
                  onChange={(e) => setEditBunk({ ...editBunk, lat: e.target.value })}
                />
                <input
                  className="border p-2"
                  value={editBunk.lng}
                  onChange={(e) => setEditBunk({ ...editBunk, lng: e.target.value })}
                />
                <div className="col-span-2 flex gap-2">
                  <button
                    className="bg-green-600 text-white px-3 py-1"
                    onClick={() => saveBunk(b._id)}
                  >
                    Save
                  </button>
                  <button
                    className="bg-gray-400 text-white px-3 py-1"
                    onClick={() => setEditingBunkId(null)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row justify-between">
                <div>
                  <p className="font-bold">{b.name}</p>
                  <p>{b.address}</p>
                  <p>Contact: {b.contact}</p>
                </div>
                <div className="flex gap-2">
                  <button className="bg-yellow-500 px-3 py-1 text-white" onClick={() => startEditBunk(b)}>
                    Edit
                  </button>
                  <button className="bg-red-600 px-3 py-1 text-white" onClick={() => deleteBunk(b._id)}>
                    Delete
                  </button>
                  <button className="bg-blue-600 px-3 py-1 text-white" onClick={() => fetchBookings(b._id)}>
                    View
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Slots Section */}
      {selectedBunk && (
        <div className="mt-6">
          <h2 className="font-semibold mb-2">Slots</h2>
          <div className="flex gap-2 mb-3">
            <input
              type="datetime-local"
              value={newSlot.time}
              onChange={(e) => setNewSlot({ time: e.target.value })}
              className="border p-2"
            />
            <button className="bg-green-600 text-white px-3" onClick={addSlot}>
              Add Slot
            </button>
          </div>
          {slots.map((s) => (
            <div key={s._id} className="border p-2 mb-2 flex justify-between">
              <span>{new Date(s.time).toLocaleString()}</span>
              <div className="flex gap-2">
                <select
                  value={s.status}
                  onChange={(e) => updateSlotStatus(s._id, e.target.value)}
                  className="border p-1"
                >
                  {SLOT_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <button
                  className="bg-red-600 text-white px-2"
                  onClick={() => deleteSlot(s._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bookings Section */}
      {selectedBunk && (
        <div className="mt-6">
          <h2 className="font-semibold mb-2">Bookings</h2>
          {bookings.map((bk) => (
            <div key={bk._id} className="border p-2 mb-2 flex justify-between">
              <div>
                <p>User: {bk.userId?.name || "N/A"}</p>
                <p>Date: {new Date(bk.createdAt).toLocaleString()}</p>
              </div>
              <select
                value={bk.status}
                onChange={(e) => updateBookingStatus(bk._id, e.target.value)}
                className="border p-1"
              >
                {BOOKING_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
