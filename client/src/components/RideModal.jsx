import React, { useState, useEffect } from 'react';
import axios from 'axios';

const RideModal = ({ ride, isCreating, onClose, onRideUpdated }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        date: '',
        time: '',
        meetingPoint: { lat: 32.0853, lng: 34.7818 }, // Default Tel Aviv
        routeId: '',
        category: 'Road',
        maxParticipants: 20
    });
    const [routes, setRoutes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [currentUserId, setCurrentUserId] = useState(null);

    useEffect(() => {
        fetchRoutes();
        fetchCurrentUser();

        if (ride && !isCreating) {
            setFormData({
                title: ride.title || '',
                description: ride.description || '',
                date: ride.date ? ride.date.split('T')[0] : '',
                time: ride.time || '',
                meetingPoint: ride.meetingPoint || { lat: 32.0853, lng: 34.7818 },
                routeId: ride.routeId?._id || '',
                category: ride.category || 'Road',
                maxParticipants: ride.maxParticipants || 20
            });
        }
    }, [ride, isCreating]);

    const fetchCurrentUser = async () => {
        try {
            const token = localStorage.getItem('token');
            if (token) {
                const res = await axios.get('http://localhost:5000/api/auth/me', {
                    headers: { 'x-auth-token': token }
                });
                setCurrentUserId(res.data._id);
            }
        } catch (err) {
            console.error('Error fetching user:', err);
        }
    };

    const fetchRoutes = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/routes');
            setRoutes(res.data);
        } catch (err) {
            console.error('Error fetching routes:', err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Please login to create a ride');
                setLoading(false);
                return;
            }

            if (isCreating) {
                await axios.post('http://localhost:5000/api/rides', formData, {
                    headers: { 'x-auth-token': token }
                });
            } else if (ride) {
                await axios.put(`http://localhost:5000/api/rides/${ride._id}`, formData, {
                    headers: { 'x-auth-token': token }
                });
            }

            onRideUpdated();
        } catch (err) {
            setError(err.response?.data?.message || 'Error saving ride');
            setLoading(false);
        }
    };

    const handleJoinRide = async () => {
        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            await axios.post(`http://localhost:5000/api/rides/${ride._id}/join`, {}, {
                headers: { 'x-auth-token': token }
            });
            onRideUpdated();
        } catch (err) {
            setError(err.response?.data?.message || 'Error joining ride');
            setLoading(false);
        }
    };

    const handleLeaveRide = async () => {
        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            await axios.post(`http://localhost:5000/api/rides/${ride._id}/leave`, {}, {
                headers: { 'x-auth-token': token }
            });
            onRideUpdated();
        } catch (err) {
            setError(err.response?.data?.message || 'Error leaving ride');
            setLoading(false);
        }
    };

    const handleDeleteRide = async () => {
        if (!window.confirm('Are you sure you want to delete this ride?')) return;

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/rides/${ride._id}`, {
                headers: { 'x-auth-token': token }
            });
            onRideUpdated();
        } catch (err) {
            setError(err.response?.data?.message || 'Error deleting ride');
            setLoading(false);
        }
    };

    const isOrganizer = ride && currentUserId && ride.organizer._id === currentUserId;
    const isParticipant = ride && currentUserId && ride.participants.some(p => p._id === currentUserId);
    const isFull = ride && ride.participants.length >= ride.maxParticipants;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content ride-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>×</button>

                <h2>{isCreating ? '🏍️ Create Group Ride' : ride?.title}</h2>

                {/* Organizer Edit/Delete Controls - Small buttons in corner */}
                {!isCreating && isOrganizer && ride && (
                    <div style={{
                        position: 'absolute',
                        top: '60px',
                        right: '20px',
                        display: 'flex',
                        gap: '10px'
                    }}>
                        <button
                            onClick={() => {
                                // Switch to edit mode by setting form data (simplified - reuse create modal)
                                alert('Edit feature: Please delete and recreate for now');
                            }}
                            style={{
                                background: '#3b82f6',
                                color: 'white',
                                border: 'none',
                                padding: '6px 12px',
                                borderRadius: '6px',
                                fontSize: '0.85rem',
                                cursor: 'pointer'
                            }}
                        >
                            ✏️ Edit
                        </button>
                        <button
                            onClick={handleDeleteRide}
                            style={{
                                background: '#ef4444',
                                color: 'white',
                                border: 'none',
                                padding: '6px 12px',
                                borderRadius: '6px',
                                fontSize: '0.85rem',
                                cursor: 'pointer'
                            }}
                            disabled={loading}
                        >
                            🗑️ Delete
                        </button>
                    </div>
                )}

                {error && <div className="error-message">{error}</div>}

                {/* Participant Summary - Show for all views when ride exists */}
                {!isCreating && ride && (
                    <div style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        padding: '12px 20px',
                        borderRadius: '8px',
                        marginBottom: '20px',
                        textAlign: 'center',
                        color: 'white'
                    }}>
                        <strong>📊 Signed up: {ride.participants.length} / {ride.maxParticipants}</strong>
                        {ride.participants.length >= ride.maxParticipants && (
                            <span style={{ marginLeft: '10px', background: '#ef4444', padding: '2px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>FULL</span>
                        )}
                    </div>
                )}

                {isCreating ? (
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Ride Title *</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                placeholder="Sunday Morning Cruise"
                            />
                        </div>

                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Tell riders what to expect..."
                                rows="3"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Date *</label>
                                <input
                                    type="date"
                                    name="date"
                                    value={formData.date}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Time *</label>
                                <input
                                    type="time"
                                    name="time"
                                    value={formData.time}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Category *</label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="Road">🏍️ Road</option>
                                    <option value="Off-road">🏔️ Off-road</option>
                                    <option value="Adventure">🌄 Adventure</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Max Participants</label>
                                <input
                                    type="number"
                                    name="maxParticipants"
                                    value={formData.maxParticipants}
                                    onChange={handleChange}
                                    min="2"
                                    max="100"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Route (Optional)</label>
                            <select
                                name="routeId"
                                value={formData.routeId}
                                onChange={handleChange}
                            >
                                <option value="">Select a route...</option>
                                {routes.map(route => (
                                    <option key={route._id} value={route._id}>
                                        {route.name} ({route.category} - {route.length}km)
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="modal-actions">
                            <button type="button" onClick={onClose} className="btn-secondary">
                                Cancel
                            </button>
                            <button type="submit" disabled={loading} className="btn-primary">
                                {loading ? 'Saving...' : isCreating ? 'Create Ride' : 'Update Ride'}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="ride-details-view">
                        {/* Spots Left Badge */}
                        {ride && (
                            <div style={{
                                background: ride.participants.length >= ride.maxParticipants
                                    ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                                    : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                padding: '12px 20px',
                                borderRadius: '8px',
                                marginBottom: '20px',
                                textAlign: 'center',
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: '1.1rem'
                            }}>
                                {ride.participants.length >= ride.maxParticipants
                                    ? '🚫 EVENT FULL - No spots available'
                                    : `✅ ${ride.maxParticipants - ride.participants.length} spot${ride.maxParticipants - ride.participants.length !== 1 ? 's' : ''} left!`
                                }
                            </div>
                        )}

                        <div className="ride-info-section">
                            <div className="info-row">
                                <span className="info-label">📅 Date:</span>
                                <span>{new Date(ride.date).toLocaleDateString()} at {ride.time}</span>
                            </div>

                            <div className="info-row">
                                <span className="info-label">📍 Category:</span>
                                <span className={`category-badge ${ride.category.toLowerCase()}`}>
                                    {ride.category}
                                </span>
                            </div>

                            <div className="info-row">
                                <span className="info-label">👥 Participants:</span>
                                <span>{ride.participants.length} / {ride.maxParticipants}</span>
                            </div>

                            <div className="info-row">
                                <span className="info-label">👤 Organizer:</span>
                                <span>{ride.organizer.username}</span>
                            </div>

                            {ride.routeId && (
                                <div className="info-row">
                                    <span className="info-label">🗺️ Route:</span>
                                    <span>{ride.routeId.name} ({ride.routeId.length}km)</span>
                                </div>
                            )}

                            {ride.description && (
                                <div className="ride-description">
                                    <p>{ride.description}</p>
                                </div>
                            )}
                        </div>

                        <div className="participants-list">
                            <h3>Riders ({ride.participants.length})</h3>
                            <div className="participants-grid">
                                {ride.participants.map(participant => (
                                    <div key={participant._id} className="participant-item">
                                        <span>{participant.username}</span>
                                        {participant.bikeDetails?.category && (
                                            <span className="bike-category-small">
                                                {participant.bikeDetails.category}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="modal-actions">
                            {/* Join/Leave buttons for ALL users (including organizer) */}
                            {isParticipant ? (
                                <button onClick={handleLeaveRide} className="btn-secondary" disabled={loading}>
                                    {loading ? 'Leaving...' : 'Leave Ride'}
                                </button>
                            ) : (
                                <button
                                    onClick={handleJoinRide}
                                    className={isFull ? 'btn-disabled' : 'btn-primary'}
                                    disabled={loading || isFull}
                                    style={isFull ? {
                                        background: '#6b7280',
                                        cursor: 'not-allowed',
                                        opacity: 0.6
                                    } : {}}
                                >
                                    {loading ? 'Joining...' : isFull ? '🚫 EVENT FULL' : 'Join Ride'}
                                </button>
                            )}

                            <button onClick={onClose} className="btn-secondary">
                                Close
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RideModal;
