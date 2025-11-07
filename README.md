# ⚡ Electric Vehicle Charging Slot Booking System

A full-stack **EV Charging Slot Booking** web application built with **React.js**, **TailwindCSS**, **Node.js**, **MongoDB**, **JWT**, and **Bcrypt.js**.  
This project aims to provide a seamless way for EV owners to discover, book, and manage charging slots at nearby charging stations while helping administrators manage EV bunk operations efficiently.

---

## 🚗 Overview

As electric vehicles (EVs) become a cornerstone of future smart cities, efficient management of charging stations is essential.  
This system allows users to **search for nearby EV charging stations**, **book charging slots**, and **view their booking history**, while admins can manage **charging stations, slots, and order statuses**.

The project integrates **Google Maps API** for location-based search and bunk visualization.

---

## 🎯 Features

### 👤 **User Features**
- 📝 **Register & Login** using JWT authentication (secured with bcrypt.js).  
- 🔍 **Search Nearby EV Bunks** using a distance range filter (in kilometers).  
- 📍 **View Bunk Details** such as name, address, contact number, and location on Google Maps.  
- ⚡ **View Available Slots** and make bookings in real-time.  
- 🧾 **View Booking History** with status updates.  
- 👤 **View and update profile** information.

### 🧑‍💼 **Admin Features**
- 🔐 **Admin Login** for secure access.  
- 🏭 **Create and Manage EV Bunk Locations** (Add, Edit, Delete).  
- ⚙️ **Manage Recharge Slots** — Add, update, and remove slots.  
- 🗂️ **View and Update Order/Slot Status** (e.g., booked, available, completed).  
- 🧭 **Dashboard** overview of all bookings and charging stations.

### 🌐 **General Features**
- 📍 Google Maps integration for displaying bunk locations.  
- 🧱 Role-based access control (User/Admin).  
- 💾 Data stored and managed in MongoDB.  
- 📱 Responsive and modern UI using TailwindCSS.

---

## 🧩 Tech Stack

| Layer | Technology Used |
|-------|------------------|
| Frontend | React.js, TailwindCSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT (JSON Web Token), Bcrypt.js |
| Mapping | Google Maps API |
| Package Manager | npm |

---

## 📂 Project Structure

```
ev-charging-slot-booking/
│
├── backend/
│   ├── server.js
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   └── config/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/your-username/ev-charging-slot-booking.git
cd ev-charging-slot-booking
```

### 2️⃣ Backend Setup
```bash
cd backend
npm install
npm start
```
> Backend runs on default port `5000` (or as configured in `.env`).

### 3️⃣ Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
> Frontend runs on default port `5173` (Vite).

### 4️⃣ Environment Variables
Create a `.env` file in the backend directory and configure the following:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_MAPS_API_KEY=your_api_key
PORT=5000
```

---

## 🧭 Walkthrough

### 🏠 **Home Page**
- Displays a welcome message with navigation links for **Register** and **Login**.

### 👤 **User Flow**
1. **Register** with name, email, and password.  
2. **Login** using email and password.  
3. **Dashboard** shows:  
   - 🔍 Search bar with distance filter (in KM).  
   - 🗺️ Google Map with nearby EV bunk markers.  
4. **Click on a Marker** to view bunk details:  
   - Name, address, mobile number, slot availability, and location.  
5. **Book a Slot** — Select an available slot and confirm booking.  
6. **My Bookings Page** — View all previous and current bookings with status updates.  
7. **Profile Page** — View or update personal information.

### 🧑‍💼 **Admin Flow**
1. **Login as Admin**.  
2. Access **Admin Dashboard**:  
   - 🏭 Create and manage EV bunk locations.  
   - ⚡ Manage slot details and update their status.  
   - 🧾 Update or change booking/order statuses.  

---

## 🧠 Data Model Overview

### 👤 User Schema
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "hashedpassword",
  "role": "user",
  "createdAt": "2025-11-06T10:00:00Z"
}
```

### 🏭 Bunk Schema
```json
{
  "name": "Tesla Supercharge Center",
  "address": "Sector 22, New Delhi",
  "mobile": "9876543210",
  "location": {
    "lat": 28.6139,
    "lng": 77.2090
  },
  "slots": [
    { "slotId": "A1", "status": "available" },
    { "slotId": "A2", "status": "booked" }
  ]
}
```

### ⚡ Booking Schema
```json
{
  "userId": "66f1b0c3",
  "bunkId": "66f1d3c2",
  "slotId": "A1",
  "status": "booked",
  "bookingDate": "2025-11-06T09:30:00Z"
}
```

---

## 🧰 Example Commands

| Command | Description |
|----------|-------------|
| `npm start` | Start the backend server |
| `npm run dev` | Start the frontend development server |
| `npm install` | Install dependencies |
| `npm run build` | Build the frontend for production |

---

## 🧑‍💻 Author

**👋 [Your Name]**  
Full Stack Developer | React.js | Node.js | MongoDB | TailwindCSS  

- 🌐 GitHub:  https://github.com/SIBSANKARMANNA
- 💼 LinkedIn: https://www.linkedin.com/in/sibsankarmanna/

---

## 🏁 Future Enhancements

- 🚗 Add real-time slot status updates via WebSocket.  
- 📱 Develop a mobile app version (React Native).  
- 🔋 Integrate payment gateway for online booking.  
- 🌍 Add directions and navigation feature via Google Maps API.  


---

### ⚡ Book your EV charging slot with ease — anytime, anywhere!
