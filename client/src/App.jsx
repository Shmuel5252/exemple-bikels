import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import MapComponent from './components/MapComponent';
import RouteForm from './components/RouteForm';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import MyBike from './components/MyBike';
import axios from 'axios';
import Marketplace from './components/Marketplace';
import HomeFeed from './components/HomeFeed';
import GroupRides from './components/GroupRides';
import './index.css';

function App() {
  const [routes, setRoutes] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [newRouteCoords, setNewRouteCoords] = useState(null);
  const [isAddMode, setIsAddMode] = useState(false);

  // Auth State
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [authModal, setAuthModal] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState(null);

  const navigate = useNavigate();

  // Axios Interceptor for automated token handling
  useEffect(() => {
    const interceptor = axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers['x-auth-token'] = token;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          // Instead of immediate redirect, we can trigger the login modal
          // if we are not already on the login page or if user exists but token is invalid
          console.error("Session expired or unauthorized");
          handleLogout();
          setAuthModal('login');
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(interceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  // Fetch routes on mount
  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/routes');
      setRoutes(res.data);
    } catch (err) {
      console.error("Error fetching routes:", err);
    }
  };

  // Auth Handlers
  const handleLogin = (newToken, newUser) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const handleAddModeToggle = () => {
    if (!token) {
      setAuthModal('login');
      return;
    }
    setIsAddMode(!isAddMode);
  };

  const handleMapClick = (latlng) => {
    if (isAddMode) {
      setNewRouteCoords(latlng);
      setIsFormOpen(true);
      setIsAddMode(false);
    }
  };

  const handleSaveRoute = async (routeData) => {
    try {
      console.log("Saving route data:", routeData);
      await axios.post('http://localhost:5000/api/routes', routeData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setIsFormOpen(false);
      setNewRouteCoords(null);
      fetchRoutes();
    } catch (err) {
      console.error("Error saving route:", err);
      if (err.response) {
        alert(`Failed to save: ${err.response.data.message}`);
      } else {
        alert("Failed to save route");
      }
    }
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setNewRouteCoords(null);
    setIsAddMode(false);
  };

  const handleDeleteRoute = async (routeId) => {
    try {
      await axios.delete(`http://localhost:5000/api/routes/${routeId}`);
      fetchRoutes(); // Refresh list
    } catch (err) {
      console.error("Error deleting route:", err);
      alert("Failed to delete route");
    }
  };

  return (
    <div className="app-layout">
      <Navbar
        token={token}
        onLogout={handleLogout}
        onAuthClick={setAuthModal}
      />

      <div className="app-container">
        <Routes>
          {/* Home Feed - New Landing Page */}
          <Route path="/" element={<HomeFeed user={user} />} />

          {/* Map View Route - Moved to /map */}
          <Route path="/map" element={
            <>
              <Sidebar
                routes={routes}
                onRouteClick={(r) => setSelectedRoute(r)}
                onAddRouteClick={handleAddModeToggle}
                onDeleteRoute={handleDeleteRoute}
              />

              <div className="map-wrapper">
                {isAddMode && (
                  <div className="add-mode-banner">
                    Click on map to place route location
                  </div>
                )}

                <MapComponent
                  routes={routes}
                  selectedRoute={selectedRoute}
                  isAddMode={isAddMode}
                  onSaveRoute={handleSaveRoute}
                />
              </div>
            </>
          } />

          {/* Marketplace Route */}
          <Route path="/marketplace" element={<Marketplace />} />

          {/* Group Rides Route */}
          <Route path="/group-rides" element={<GroupRides />} />

          {/* My Bike Route - Protected */}
          <Route path="/my-bike" element={
            token ? <MyBike user={user} token={token} /> : <div style={{ padding: 20 }}>Please login to view this page</div>
          } />
        </Routes>

        {isFormOpen && newRouteCoords && (
          <RouteForm
            newRouteCoords={newRouteCoords}
            onSave={handleSaveRoute}
            onCancel={handleCancel}
          />
        )}

        {authModal === 'login' && (
          <Login
            onLogin={handleLogin}
            onSwitchToRegister={() => setAuthModal('register')}
            onClose={() => setAuthModal(null)}
          />
        )}

        {authModal === 'register' && (
          <Register
            onLogin={handleLogin}
            onSwitchToLogin={() => setAuthModal('login')}
            onClose={() => setAuthModal(null)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
