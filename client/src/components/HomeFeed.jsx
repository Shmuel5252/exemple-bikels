import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const HomeFeed = ({ user }) => {
    const [feedData, setFeedData] = useState({
        recentRoutes: [],
        communityUpdates: [],
        marketplaceItems: []
    });
    const [myRides, setMyRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { t } = useLanguage();

    useEffect(() => {
        const fetchFeed = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/feed');
                setFeedData(res.data);
            } catch (err) {
                console.error("Error fetching feed:", err);
            } finally {
                setLoading(false);
            }
        };

        const fetchMyRides = async () => {
            try {
                const token = localStorage.getItem('token');
                if (token) {
                    const res = await axios.get('http://localhost:5000/api/rides/my-rides', {
                        headers: { 'x-auth-token': token }
                    });
                    setMyRides(res.data);
                }
            } catch (err) {
                console.error("Error fetching my rides:", err);
            }
        };

        fetchFeed();
        fetchMyRides();
    }, []);

    if (loading) return <div className="loading-spinner">Loading community feed...</div>;

    return (
        <div className="home-feed">
            {/* Hero Section */}
            <div className="hero-section">
                <h1>{t('welcome')}, {user ? user.username : t('rider')}!</h1>
                <p>{t('ready')}</p>
                {user && user.bike && <p className="current-bike">{t('ride')}: {user.bike}</p>}
            </div>

            {/* My Upcoming Rides Section */}
            {user && (
                <section className="feed-section">
                    <h2>🏍️ My Upcoming Rides</h2>
                    {myRides.length > 0 ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '15px' }}>
                            {myRides.map(ride => (
                                <div
                                    key={ride._id}
                                    style={{
                                        background: 'var(--surface-dark)',
                                        border: '1px solid #333',
                                        borderRadius: '12px',
                                        padding: '15px',
                                        borderLeft: `4px solid ${ride.category === 'Road' ? '#3b82f6' :
                                                ride.category === 'Off-road' ? '#92400e' : '#059669'
                                            }`,
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s',
                                    }}
                                    onClick={() => navigate('/group-rides')}
                                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                >
                                    <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem', color: 'white' }}>{ride.title}</h3>
                                    <div style={{ color: '#aaa', fontSize: '0.9rem', marginBottom: '8px' }}>
                                        <div>📅 {new Date(ride.date).toLocaleDateString()}</div>
                                        <div>🕐 {ride.time}</div>
                                        <div>📍 {ride.category}</div>
                                        <div>👥 {ride.participants.length}/{ride.maxParticipants} riders</div>
                                    </div>
                                    <button
                                        style={{
                                            background: 'var(--primary-color)',
                                            color: 'white',
                                            border: 'none',
                                            padding: '8px 16px',
                                            borderRadius: '6px',
                                            fontSize: '0.85rem',
                                            cursor: 'pointer',
                                            width: '100%',
                                            marginTop: '8px'
                                        }}
                                    >
                                        View Details
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            padding: '20px',
                            borderRadius: '8px',
                            textAlign: 'center',
                            color: '#aaa'
                        }}>
                            <p style={{ margin: 0 }}>No upcoming rides. <a href="/group-rides" style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>Check the calendar!</a></p>
                        </div>
                    )}
                </section>
            )}

            {/* Section A - Recent Routes */}
            <section className="feed-section">
                <h2>{t('recentRoutes')}</h2>
                <div className="horizontal-scroll-list">
                    {feedData.recentRoutes.map(route => (
                        <div key={route._id} className="route-card" onClick={() => navigate('/map')}>
                            <div className="route-card-header">
                                <h3>{route.name}</h3>
                            </div>
                            <div className="route-card-body">
                                <p className="route-desc">{route.description}</p>
                                <div className="route-details-row">
                                    <span className="route-detail-item">📍 {route.length} {t('km')}</span>
                                    <span className="route-detail-item">⚡ {t((route.difficulty || 'medium').toLowerCase())}</span>
                                </div>
                            </div>
                            <div className="route-card-footer">
                                <button
                                    className="action-btn"
                                    title={t('edit') || "Edit"}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        alert("Edit feature coming soon");
                                    }}
                                >
                                    ✏️
                                </button>
                                <button
                                    className="action-btn delete"
                                    title={t('delete') || "Delete"}
                                    onClick={async (e) => {
                                        e.stopPropagation();
                                        if (window.confirm("Are you sure you want to delete this route?")) {
                                            try {
                                                await axios.delete(`http://localhost:5000/api/routes/${route._id}`);
                                                setFeedData(prev => ({
                                                    ...prev,
                                                    recentRoutes: prev.recentRoutes.filter(r => r._id !== route._id)
                                                }));
                                            } catch (err) {
                                                console.error("Error deleting route:", err);
                                                alert("Failed to delete route");
                                            }
                                        }
                                    }}
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>
                    ))}
                    {feedData.recentRoutes.length === 0 && <p>{t('noRoutes')}</p>}
                </div>
            </section>

            {/* Section B - Community Updates */}
            <section className="feed-section">
                <h2>{t('communityUpdates')}</h2>
                <div className="updates-list">
                    {feedData.communityUpdates.map((update, idx) => (
                        <div key={update.id || idx} className="update-item">
                            <span className="update-dot"></span>
                            <p>{update.text}</p>
                            <span className="update-date">{new Date(update.date).toLocaleDateString()}</span>
                        </div>
                    ))}
                    {feedData.communityUpdates.length === 0 && <p>{t('noUpdates')}</p>}
                </div>
            </section>

            {/* Floating Action Button */}
            <div className="fab-container">
                <button className="fab" onClick={() => navigate('/map')}>
                    <span className="fab-icon">+</span>
                    <span className="fab-text">{t('planRoute')}</span>
                </button>
            </div>
        </div>
    );
};

export default HomeFeed;
