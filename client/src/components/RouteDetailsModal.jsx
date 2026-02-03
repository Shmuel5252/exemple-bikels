import React, { useState, useEffect } from 'react';
import axios from 'axios';

const RouteDetailsModal = ({ isOpen, onClose, route }) => {
    const [weatherAlert, setWeatherAlert] = useState(null);
    const [checkingWeather, setCheckingWeather] = useState(false);

    useEffect(() => {
        if (isOpen && route) {
            checkRouteSafety();
        } else {
            setWeatherAlert(null); // Reset on close/change
        }
    }, [isOpen, route]);

    const checkRouteSafety = async () => {
        setCheckingWeather(true);
        // Simulate end point for now (or use route data if it had multiple points)
        // Assuming route.location is Start. Let's make up an End point slightly offset for demo
        // In real app, route would have waypoints.
        const start = { lat: route.location.lat, lon: route.location.lng };
        const end = { lat: route.location.lat + 0.1, lon: route.location.lng + 0.1 };

        try {
            const res = await axios.post('http://localhost:5000/api/weather', { start, end });
            setWeatherAlert(res.data);
        } catch (err) {
            console.error("Failed to check route weather", err);
        } finally {
            setCheckingWeather(false);
        }
    };

    if (!isOpen || !route) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h2 style={{ marginTop: 0, color: 'var(--primary-color)' }}>{route.name}</h2>
                    <button className="btn-close" onClick={onClose} style={{ margin: 0, fontSize: '1.5rem', lineHeight: '1' }}>×</button>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                    <span className={`difficulty-badge ${route.difficulty.toLowerCase()}`}>{route.difficulty}</span>
                    <span style={{ color: '#aaa' }}>{route.length} km</span>
                </div>

                <div style={{ background: '#252525', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
                    <h4 style={{ marginTop: 0, color: '#ddd' }}>Route Description</h4>
                    <p style={{ color: '#bbb', lineHeight: '1.5' }}>{route.description}</p>
                </div>

                {/* Weather Alert Section */}
                <div style={{
                    background: checkingWeather ? '#333' : (weatherAlert?.rainAlert ? '#3e1b1b' : '#1b3e20'),
                    padding: '15px',
                    borderRadius: '8px',
                    borderLeft: `5px solid ${checkingWeather ? '#666' : (weatherAlert?.rainAlert ? '#ff5252' : '#4caf50')}`
                }}>
                    <h4 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {checkingWeather ? 'Checking Weather...' : (weatherAlert?.rainAlert ? '⚠️ Weather Alert' : '✅ Route Safe')}
                    </h4>

                    {!checkingWeather && weatherAlert && (
                        <p style={{ margin: 0, fontSize: '0.95rem' }}>
                            {weatherAlert.message}
                        </p>
                    )}
                </div>

                {/* Placeholder for Comments */}
                <div style={{ marginTop: '30px', borderTop: '1px solid #333', paddingTop: '20px' }}>
                    <h4 style={{ marginTop: 0, color: '#888' }}>Rider Comments</h4>
                    <p style={{ fontStyle: 'italic', color: '#666' }}>No comments yet. Be the first to review!</p>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                        <input type="text" placeholder="Add a comment..." className="form-input" />
                        <button className="btn-primary">Post</button>
                    </div>
                </div>

                <div style={{ marginTop: '20px', textAlign: 'right' }}>
                    <button className="btn-primary full-width" onClick={() => alert('Start Navigation Feature Coming Soon!')}>
                        Start Navigation
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RouteDetailsModal;
