import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import '@/App.css';
import Home from './pages/Home';
import Search from './pages/Search';
import PropertyDetail from './pages/PropertyDetail';
import PublishProperty from './pages/PublishProperty';
import Favorites from './pages/Favorites';
import { Toaster } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const axiosInstance = axios.create({
  baseURL: API,
});

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('k2_token');
    const userId = localStorage.getItem('k2_user_id');
    
    if (token && userId) {
      axiosInstance.get(`/auth/me?user_id=${userId}`)
        .then(res => setCurrentUser(res.data))
        .catch(() => {
          localStorage.removeItem('k2_token');
          localStorage.removeItem('k2_user_id');
        });
    }
  }, []);

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home currentUser={currentUser} setCurrentUser={setCurrentUser} />} />
          <Route path="/search" element={<Search currentUser={currentUser} />} />
          <Route path="/property/:id" element={<PropertyDetail currentUser={currentUser} />} />
          <Route path="/publish" element={<PublishProperty currentUser={currentUser} />} />
          <Route path="/favorites" element={<Favorites currentUser={currentUser} />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;