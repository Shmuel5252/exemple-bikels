import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLanguage } from '../context/LanguageContext';
import { useLocation } from 'react-router-dom';
import AddItemModal from './AddItemModal';

const Marketplace = () => {
    const { t } = useLanguage();
    const location = useLocation();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [initialModalData, setInitialModalData] = useState(null);
    const [showPriceModal, setShowPriceModal] = useState(false);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchItems();

        // Check if coming from garage "Sell this Bike"
        if (location.state?.sellFromGarage && location.state?.initialData) {
            setInitialModalData(location.state.initialData);
            setShowAddModal(true);
        }
    }, [location]);

    const handleSellClick = () => {
        if (!token) {
            alert("Please login to sell items");
            return;
        }
        setShowAddModal(true);
    };

    const fetchItems = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/marketplace');
            setItems(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleItemAdded = (newItem) => {
        // Add the new item to the list and refresh
        fetchItems();
    };

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (!window.confirm("Delete this item?")) return;

        try {
            if (!token) return alert("Please login");

            await axios.delete(`http://localhost:5000/api/marketplace/${id}`);
            setItems(items.filter(item => item._id !== id));
        } catch (err) {
            alert("Failed to delete. You might not be the owner.");
        }
    };

    // Filter Logic
    const filteredItems = items.filter(item => {
        const matchSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchCategory = category ? item.category === category : true;
        const matchMin = minPrice ? item.price >= Number(minPrice) : true;
        const matchMax = maxPrice ? item.price <= Number(maxPrice) : true;
        return matchSearch && matchCategory && matchMin && matchMax;
    });

    // Check current user for delete permissions (simple check, backend enforces security)
    const currentUser = JSON.parse(localStorage.getItem('user'));

    return (
        <div className="marketplace-page responsive-container" style={{ padding: '30px 20px', color: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
                <h1 style={{ margin: 0 }}>{t('marketplace')}</h1>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        className="btn-primary"
                        onClick={() => setShowPriceModal(true)}
                        style={{ padding: '10px 20px', fontSize: '0.9rem', background: '#2196f3' }}>
                        📋 Check Official Price List
                    </button>
                    <button className="btn-primary"
                        onClick={handleSellClick}
                        style={{ padding: '10px 20px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>+</span> {t('sellItem') || 'Sell Item'}
                    </button>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="filter-bar" style={{
                background: '#1e1e1e',
                padding: '20px',
                borderRadius: '12px',
                marginBottom: '30px',
                display: 'flex',
                gap: '15px',
                flexWrap: 'wrap',
                alignItems: 'center',
                border: '1px solid #333'
            }}>
                <input
                    type="text"
                    placeholder="Search gear..."
                    className="form-input"
                    style={{ flex: 2, minWidth: '200px' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                    className="form-select"
                    style={{ flex: 1, minWidth: '150px' }}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option value="">All Categories</option>
                    <option value="Motorcycles">Motorcycles</option>
                    <option value="Helmets">Helmets</option>
                    <option value="Jackets">Jackets</option>
                    <option value="Parts">Parts</option>
                    <option value="Bikes">Bikes</option>
                    <option value="Gear">Gear</option>
                </select>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input
                        type="number"
                        placeholder="Min Price"
                        className="form-input"
                        style={{ width: '100px' }}
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                    />
                    <span>-</span>
                    <input
                        type="number"
                        placeholder="Max Price"
                        className="form-input"
                        style={{ width: '100px' }}
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                    />
                </div>
            </div>

            {loading ? <p>Loading market...</p> : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px' }}>
                    {filteredItems.map(item => (
                        <div key={item._id} className="market-card" style={{
                            background: '#1e1e1e',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            border: '1px solid #333',
                            display: 'flex',
                            flexDirection: 'column',
                            position: 'relative',
                            transition: 'transform 0.2s',
                            boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                        }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div style={{ height: '200px', background: '#252525', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {/* Placeholder or Image */}
                                {item.imageUrl || item.image ? (
                                    <img src={item.imageUrl || item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <span style={{ fontSize: '3rem' }}>🏍️</span>
                                )}

                                <span style={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                    background: 'rgba(0,0,0,0.7)',
                                    color: 'white',
                                    padding: '4px 8px',
                                    borderRadius: '6px',
                                    fontSize: '0.8rem',
                                    textTransform: 'uppercase'
                                }}>{item.category}</span>
                            </div>

                            <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <h3 style={{ margin: '0 0 10px 0', color: 'white', fontSize: '1.2rem' }}>{item.title}</h3>
                                <p style={{ color: '#aaa', fontSize: '0.9rem', marginBottom: '15px', flex: 1 }}>{item.description || "No description provided."}</p>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', borderTop: '1px solid #333', paddingTop: '15px' }}>
                                    <div>
                                        <div style={{ color: '#ff5722', fontWeight: 'bold', fontSize: '1.4rem' }}>${item.price}</div>
                                        <div style={{ fontSize: '0.8rem', color: '#666' }}>Seller: {item.seller?.username || 'Unknown'}</div>
                                    </div>

                                    {/* Action Buttons for Owner */}
                                    {currentUser && item.seller && currentUser.id === item.seller._id && (
                                        <button
                                            onClick={(e) => handleDelete(e, item._id)}
                                            style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}
                                            title="Delete Item"
                                        >
                                            🗑️
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!loading && filteredItems.length === 0 && (
                <div style={{ textAlign: 'center', padding: '50px', color: '#777' }}>
                    <h3>No items found</h3>
                    <p>Try adjusting your search filters.</p>
                </div>
            )}

            {/* Add Item Modal */}
            <AddItemModal
                isOpen={showAddModal}
                onClose={() => {
                    setShowAddModal(false);
                    setInitialModalData(null); // Clear initial data when closing
                }}
                onItemAdded={handleItemAdded}
                initialData={initialModalData}
            />

            {/* Price Info Modal */}
            {showPriceModal && (
                <div className="modal-overlay" onClick={() => setShowPriceModal(false)}>
                    <div className="modal-content auth-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
                        <h2 style={{ color: 'var(--primary-color)', marginTop: 0 }}>Motorcycle Price Guides (Israel)</h2>
                        <p style={{ color: '#ccc', lineHeight: '1.6' }}>
                            For the most accurate market values in Israel, we recommend checking these professional sources:
                        </p>
                        <ul style={{ color: '#eee', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <li>
                                <a href="https://www.levi-itzhak.co.il/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 'bold' }}>
                                    מחירון לוי יצחק (Levi Itzhak)
                                </a>
                                <div style={{ fontSize: '0.8rem', color: '#888' }}>The industry standard for insurance and trade-ins.</div>
                            </li>
                            <li>
                                <a href="https://www.yad2.co.il/cars-price-list/motorcycles" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 'bold' }}>
                                    מחירון יד2 (Yad2 Price List)
                                </a>
                                <div style={{ fontSize: '0.8rem', color: '#888' }}>Real-time market listings and transactions.</div>
                            </li>
                        </ul>
                        <div className="form-actions" style={{ marginTop: '25px' }}>
                            <button className="btn-primary" onClick={() => setShowPriceModal(false)} style={{ width: '100%' }}>
                                Got it
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Marketplace;
