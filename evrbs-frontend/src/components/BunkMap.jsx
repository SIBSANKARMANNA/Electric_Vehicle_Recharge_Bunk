import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import { useEffect, useState } from "react";
import API from "../api/axios";
import L from "leaflet";
import logger from "../utils/logger";

// Default marker fix for Leaflet
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
//   iconUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
//   shadowUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
// });

// Component to recenter map when position updates
function RecenterMap({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView(position, 13);
    }
  }, [position, map]);
  return null;
}

// Component: handle click to set location
function LocationMarker({ setPosition }) {
  const map = useMap();
  useEffect(() => {
    const handleClick = (e) => {
      const { lat, lng } = e.latlng;
      console.log("📍 Clicked location:", lat, lng);
      setPosition([lat, lng]);
    };
    map.on("click", handleClick);
    return () => {
      map.off("click", handleClick);
    };
  }, [map, setPosition]);
  return null;
}

function BunkMap() {
  const [bunks, setBunks] = useState([]);
  const [position, setPosition] = useState([21.479662, 86.387773]); // default
  const [radius, setRadius] = useState(5000); // 5km default
  const [search, setSearch] = useState("");

  const fetchBunks = async (lat, lng, rad) => {
    try {
      const res = await API.get(`/bunks/search/nearby?lat=${lat}&lng=${lng}&radius=${rad}`);
      console.log("fetched bunks:", res.data.bunks);
      logger.info(`Fetched ${res.data.bunks.length} bunks near [${lat}, ${lng}] within ${rad} meters`);
      setBunks(res.data.bunks);
    } catch (err) {
      console.error("Error fetching bunks:",err);
      logger.error("Error fetching bunks:", err);
    }
  };

  // Try geolocation first
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const userPos = [pos.coords.latitude, pos.coords.longitude];
          setPosition(userPos);
          logger.info(`User location obtained via geolocation: ${userPos}`);
          fetchBunks(pos.coords.latitude, pos.coords.longitude, radius);
        },
        (err) => {
          console.warn("❌ Geolocation failed, using default or manual input:", err);
          logger.warn("Geolocation failed, using default or manual input:", err);
          fetchBunks(position[0], position[1], radius);
        }
      );
    } else {
      fetchBunks(position[0], position[1], radius);
    }
  }, [radius]);

  // Search by place name → get coords via Nominatim API
  // const fetchCoordinates = async (placeName) => {
  //   try {
  //     const res = await fetch(
  //       `https://nominatim.openstreetmap.org/search?format=json&q=${placeName}`
  //     );
  //     const data = await res.json();
  //     if (data.length > 0) {
  //       const { lat, lon } = data[0];
  //       const coords = [parseFloat(lat), parseFloat(lon)];
  //       setPosition(coords);
  //       fetchBunks(lat, lon, radius);
  //     } else {
  //       alert("❌ Location not found!");
  //     }
  //   } catch (err) {
  //     console.error("Geocoding error:", err);
  //   }
  // };
  const fetchCoordinates = async (placeName) => {
      try {
        if (!placeName.trim()) {
          alert("❌ Please enter a valid bunk name or address!");
          return;
        }

        // Convert input to lowercase for case-insensitive match
        const query = placeName.toLowerCase();

        // Try to find a bunk by name or address
        const matchedBunk =await bunks.find(
          (b) =>
            // b.name.toLowerCase().includes(query) ||
            b.address.toLowerCase() === query
        );
        console.log("Matched bunk:", matchedBunk);
        if (matchedBunk) {
          const [lng, lat] = matchedBunk.location.coordinates; // GeoJSON format
          // console.log("📍 Found bunk coordinates:", lat, lng);
          const coords = [parseFloat(lat), parseFloat(lng)];
          setPosition(coords);
          // logger.info(
          //   `📍 Found bunk "${matchedBunk.name}" at [${lat}, ${lng}] via local search`
          // );
          fetchBunks(lat, lng, radius);
        } else {
          alert("❌ No matching bunk found for the given name or address!");
          logger.warn(`No matching bunk found for query: ${placeName}`);
        }
      } catch (err) {
        console.error("Search error:", err);
        logger.error("Search error:", err);
      }
    };


  return (
    <div className="h-[85vh] w-full flex flex-col gap-2">
      {/* Controls */}
      <div className="p-2 bg-gray-100 flex items-center gap-4">
        {/* Radius filter */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold">Radius (meters):</label>
          <select
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="border px-2 py-1 rounded text-sm"
          >
            <option value={1000}>1 km</option>
            <option value={3000}>3 km</option>
            <option value={5000}>5 km</option>
            <option value={10000}>10 km</option>
            <option value={20000}>20 km</option>
            <option value={50000}>50 km</option>
            <option value={100000}>100 km</option>
            <option value={200000}>200 km</option>
            <option value={500000}>500 km</option>
          </select>
        </div>

        {/* Search box */}
        <input
          type="text"
          placeholder="Enter Bunk name or Address"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") fetchCoordinates(search);
          }}
          className="border px-2 py-1 rounded text-sm w-48"
        />
        <button
          onClick={() => fetchCoordinates(search)}
          className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
        >
          Search
        </button>
      </div>

      {/* Map */}
      <MapContainer center={position} zoom={13} className="h-full w-full">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        <RecenterMap position={position} />
        <LocationMarker setPosition={setPosition} />

        {/* User marker */}
        <Marker position={position}>
          <Popup>
            <div>
              <h1>📍 Latitude: {position[0]}, Longitude: {position[1]}</h1>
              <h2 className="font-bold text-blue-600">You are here</h2>
            </div>
          </Popup>
        </Marker>
        <Circle center={position} radius={radius} color="blue" />

        {/* Show bunks */}
        {bunks.map((bunk) => (
          <Marker
            key={bunk._id}
            position={[bunk.location.coordinates[1], bunk.location.coordinates[0]]}
          >
            <Popup>
              <div>
                <h2 className="font-bold">{bunk.name}</h2>
                <p>{bunk.address}</p>
                <p className="text-sm">📞 {bunk.contact}</p>
                <p className="text-sm">Slots Available: {bunk.chargers}</p>
                <p className="text-sm">Charging Cost: {bunk.pricing} Rs</p>
                <button
                  className="mt-2 px-3 py-1 bg-blue-500 text-white rounded text-sm"
                  onClick={() => (window.location.href = `/bunk/${bunk._id}`)}
                >
                  View Slots
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default BunkMap;
