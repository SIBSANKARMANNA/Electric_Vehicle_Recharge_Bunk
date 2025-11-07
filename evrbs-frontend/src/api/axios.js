import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:4000/api", // backend base
});

// Attach token automatically if exists
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  // console.log('interceptor token',token);
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export default API;
