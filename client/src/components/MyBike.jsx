import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import ServiceModal from './ServiceModal';
import ServiceHistory from './ServiceHistory';

const MyBike = ({ token }) => {
    const [logs, setLogs] = useState([]);
    const [profile, setProfile] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPhoto, setEditingPhoto] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [marketValue, setMarketValue] = useState(null);
    const [editingBasePrice, setEditingBasePrice] = useState(false);
    const [basePriceInput, setBasePriceInput] = useState('');
    const [editingLog, setEditingLog] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        if (!token) {
            navigate('/');
            return;
        }
        fetchProfile();
        fetchLogs();
        fetchMarketValue();
    }, [token]);

    const fetchProfile = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/auth/me');
            setProfile(res.data);
        } catch (err) {
            console.error("Error fetching profile:", err);
        }
    };

    const fetchLogs = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/services');
            setLogs(res.data);
        } catch (err) {
            console.error("Error fetching logs:", err);
        }
    };

    const handleLogAdded = (newLog) => {
        if (editingLog) {
            setLogs(logs.map(l => l._id === newLog._id ? newLog : l));
        } else {
            setLogs([newLog, ...logs]);
        }
        setEditingLog(null);
        fetchMarketValue(); // Refresh market value when service added/updated
    };

    const handleDeleteLog = async (id) => {
        if (!window.confirm("Delete this service record?")) return;
        try {
            await axios.delete(`http://localhost:5000/api/services/${id}`);
            setLogs(logs.filter(l => l._id !== id));
            fetchMarketValue();
        } catch (err) {
            console.error('Error deleting log:', err);
            alert('Failed to delete log');
        }
    };

    const handleEditLog = (log) => {
        setEditingLog(log);
        setIsModalOpen(true);
    };

    const fetchMarketValue = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/auth/market-value', {
                headers: { 'x-auth-token': token }
            });
            setMarketValue(res.data);
        } catch (err) {
            console.error('Error fetching market value:', err);
        }
    };

    const handleUpdateBasePrice = async () => {
        try {
            await axios.put('http://localhost:5000/api/auth/me',
                { basePrice: Number(basePriceInput) },
                {
                    headers: {
                        'x-auth-token': token,
                        'Content-Type': 'application/json'
                    }
                }
            );
            setEditingBasePrice(false);
            fetchProfile();
            fetchMarketValue();
        } catch (err) {
            console.error('Error updating base price:', err);
            alert('Failed to update base price');
        }
    };

    const handleSellBike = () => {
        // Navigate to marketplace with pre-filled data
        navigate('/marketplace', {
            state: {
                sellFromGarage: true,
                initialData: {
                    title: profile.bikeDetails.model || 'My Motorcycle',
                    price: marketValue?.marketValue || profile.bikeDetails?.basePrice || 0,
                    category: 'Motorcycles',
                    description: `${profile.bikeDetails.year || ''} ${profile.bikeDetails.model || ''} - ${profile.bikeDetails.engineSize || ''}cc`,
                    imageUrl: displayImage
                }
            }
        });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        } else {
            setSelectedFile(null);
            setImagePreview(null);
        }
    };

    const handleUpdatePhoto = async () => {
        try {
            const formData = new FormData();
            if (selectedFile) {
                formData.append('bikePhoto', selectedFile);
            }

            await axios.put('http://localhost:5000/api/auth/me', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setEditingPhoto(false);
            setSelectedFile(null);
            setImagePreview(null);
            fetchProfile(); // refresh
        } catch (err) {
            console.error('Error updating photo:', err);
            if (err.response && err.response.status === 401) {
                alert('Session expired. Please login again.');
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/');
            } else {
                alert('Failed to update photo');
            }
        }
    };

    const totalCost = logs.reduce((acc, log) => acc + log.cost, 0);

    if (!profile || !profile.bikeDetails) {
        return <div style={{ padding: '40px', color: '#fff', textAlign: 'center' }}>Loading Profile...</div>;
    }

    // Use profileImageUrl if available, otherwise fall back to profileImage
    const displayImage = profile.profileImageUrl || profile.profileImage;

    return (
        <div className="my-bike-page responsive-container" style={{ padding: '30px 20px', color: 'white' }}>

            {/* Header Section: Flexbox for Photo + Stats */}
            <div className="bike-header" style={{ display: 'flex', flexWrap: 'wrap', gap: '30px', marginBottom: '40px' }}>

                {/* Left: Photo Area */}
                <div className="bike-photo-container" style={{ flex: '1 1 300px', maxWidth: '500px' }}>
                    <div style={{
                        position: 'relative',
                        width: '100%',
                        height: '300px',
                        background: '#252525',
                        borderRadius: '16px',
                        overflow: 'hidden',
                        border: '2px solid #333',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        {imagePreview ? (
                            <img src={imagePreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : displayImage ? (
                            <img src={displayImage} alt="My Bike" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <div style={{ textAlign: 'center', color: '#555' }}>
                                <span style={{ fontSize: '4rem' }}>🏍️</span>
                                <p>No Photo Added</p>
                            </div>
                        )}

                        {/* Edit Button Overlay */}
                        <button
                            onClick={() => {
                                setEditingPhoto(!editingPhoto);
                                if (editingPhoto) {
                                    setSelectedFile(null);
                                    setImagePreview(null);
                                }
                            }}
                            style={{
                                position: 'absolute',
                                bottom: '10px',
                                right: '10px',
                                background: 'rgba(0,0,0,0.7)',
                                border: '1px solid #555',
                                color: 'white',
                                padding: '5px 10px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '0.8rem'
                            }}
                        >
                            {editingPhoto ? 'Cancel' : '📷 Change Photo'}
                        </button>
                    </div>

                    {/* Edit Photo Input */}
                    {editingPhoto && (
                        <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <input
                                type="file"
                                accept="image/*"
                                className="form-input"
                                onChange={handleFileChange}
                                style={{ padding: '8px' }}
                            />
                            {selectedFile && (
                                <button className="btn-primary" onClick={handleUpdatePhoto}>
                                    Save Photo
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Right: Info & Stats */}
                <div className="bike-stats-container" style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <h1 style={{ margin: '0 0 5px 0', fontSize: '2.5rem', fontWeight: '800', letterSpacing: '1px', color: 'white' }}>
                        {profile.bikeDetails.model || 'Unknown Model'}
                    </h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
                        <span className="difficulty-badge medium" style={{ fontSize: '0.9rem' }}>Owning Since 2024</span>
                    </div>

                    <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="stat-card" style={{ background: '#252525', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #ff9800' }}>
                            <div style={{ color: '#888', fontSize: '0.8rem', textTransform: 'uppercase' }}>Year</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{profile.bikeDetails.year || 'N/A'}</div>
                        </div>
                        <div className="stat-card" style={{ background: '#252525', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #2196f3' }}>
                            <div style={{ color: '#888', fontSize: '0.8rem', textTransform: 'uppercase' }}>Engine</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{profile.bikeDetails.engineSize || 'N/A'} cc</div>
                        </div>
                        <div className="stat-card" style={{ background: '#252525', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #059669' }}>
                            <div style={{ color: '#888', fontSize: '0.8rem', textTransform: 'uppercase' }}>Category</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                                {profile.bikeDetails.category === 'Road' && '🏍️ Road'}
                                {profile.bikeDetails.category === 'Off-road' && '🏔️ Off-road'}
                                {profile.bikeDetails.category === 'Adventure' && '🌄 Adventure'}
                                {!profile.bikeDetails.category && 'Not set'}
                            </div>
                        </div>
                        <div className="stat-card" style={{ background: '#252525', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #9c27b0' }}>
                            <div style={{ color: '#888', fontSize: '0.8rem', textTransform: 'uppercase' }}>Base Price</div>
                            {editingBasePrice ? (
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '10px' }}>
                                    <input
                                        type="number"
                                        placeholder="Enter base price..."
                                        value={basePriceInput}
                                        onChange={(e) => setBasePriceInput(e.target.value)}
                                        style={{
                                            flex: 1,
                                            background: '#1a1a1a',
                                            border: '1px solid #444',
                                            color: 'white',
                                            padding: '8px',
                                            borderRadius: '6px',
                                            fontSize: '0.9rem'
                                        }}
                                    />
                                    <button
                                        onClick={handleUpdateBasePrice}
                                        style={{
                                            background: '#9c27b0',
                                            border: 'none',
                                            color: 'white',
                                            padding: '8px 12px',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            fontSize: '0.85rem'
                                        }}
                                    >
                                        Save
                                    </button>
                                    <button
                                        onClick={() => setEditingBasePrice(false)}
                                        style={{
                                            background: '#444',
                                            border: 'none',
                                            color: 'white',
                                            padding: '8px 12px',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            fontSize: '0.85rem'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            ) : (
                                <div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                                        ${profile.bikeDetails.basePrice?.toFixed(2) || '0.00'}
                                    </div>
                                    <button
                                        onClick={() => {
                                            setEditingBasePrice(true);
                                            setBasePriceInput(profile.bikeDetails.basePrice || 0);
                                        }}
                                        style={{
                                            marginTop: '8px',
                                            background: 'transparent',
                                            border: '1px solid #666',
                                            color: '#bbb',
                                            padding: '4px 8px',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            fontSize: '0.75rem'
                                        }}
                                    >
                                        ✏️ Edit
                                    </button>
                                </div>
                            )}
                        </div>
                        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px', borderRadius: '12px', border: '2px solid #8b5cf6' }}>
                            <div style={{ color: '#fff', fontSize: '0.8rem', textTransform: 'uppercase', opacity: 0.9 }}>💰 Estimated Market Value</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#fff' }}>
                                ${marketValue ? marketValue.marketValue.toFixed(2) : '0.00'}
                            </div>
                            {marketValue && (
                                <div style={{ fontSize: '0.75rem', color: '#e0e0e0', marginTop: '8px' }}>
                                    Base: ${marketValue.basePrice.toFixed(2)} + Service Bonus: ${marketValue.serviceBonus.toFixed(2)}
                                </div>
                            )}
                            <button
                                className="btn-primary"
                                onClick={handleSellBike}
                                style={{
                                    marginTop: '12px',
                                    background: '#fff',
                                    color: '#667eea',
                                    fontWeight: 'bold',
                                    width: '100%',
                                    padding: '10px',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontSize: '0.9rem'
                                }}
                            >
                                🏍️ Sell this Bike
                            </button>
                        </div>
                        <div className="stat-card" style={{ background: '#252525', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #4caf50', gridColumn: 'span 2' }}>
                            <div style={{ color: '#888', fontSize: '0.8rem', textTransform: 'uppercase' }}>Total Service Investment</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#4caf50' }}>${totalCost.toFixed(2)}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #333', paddingBottom: '10px', marginBottom: '20px' }}>
                <h2 style={{ margin: 0 }}>Service History</h2>
                <button
                    className="btn-primary"
                    onClick={() => setIsModalOpen(true)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 20px',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
                    }}
                >
                    <span>+</span> Add Service
                </button>
            </div>

            <ServiceHistory
                logs={logs}
                onDelete={handleDeleteLog}
                onEdit={handleEditLog}
            />

            <ServiceModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingLog(null);
                }}
                onLogAdded={handleLogAdded}
                editingLog={editingLog}
            />
        </div>
    );
};

export default MyBike;
