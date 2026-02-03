import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AddItemModal = ({ isOpen, onClose, onItemAdded, initialData }) => {
    const [formData, setFormData] = useState({
        title: '',
        price: '',
        description: '',
        category: 'Motorcycles'
    });
    const [selectedFile, setSelectedFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // Pre-fill form if initialData is provided
    useEffect(() => {
        if (initialData) {
            setFormData({
                title: initialData.title || '',
                price: initialData.price || '',
                description: initialData.description || '',
                category: initialData.category || 'Motorcycles'
            });
            if (initialData.imageUrl) {
                setImagePreview(initialData.imageUrl);
            }
        }
    }, [initialData]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('You must be logged in to add items. Redirecting to login...');
                setTimeout(() => {
                    onClose();
                    navigate('/');
                }, 1500);
                setLoading(false);
                return;
            }

            // Create FormData for multipart/form-data
            const data = new FormData();
            data.append('title', formData.title);
            data.append('price', Number(formData.price));
            data.append('description', formData.description);
            data.append('category', formData.category);

            if (selectedFile) {
                data.append('image', selectedFile);
            }

            const response = await axios.post(
                'http://localhost:5000/api/marketplace',
                data,
                {
                    headers: {
                        'x-auth-token': token,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            console.log('Item added successfully:', response.data);

            // Reset form
            setFormData({
                title: '',
                price: '',
                description: '',
                category: 'Motorcycles'
            });
            setSelectedFile(null);
            setImagePreview(null);

            // Notify parent container to refresh items
            if (onItemAdded) {
                onItemAdded(response.data);
            }

            // Close modal
            onClose();
        } catch (err) {
            console.error('Error adding item:', err);
            if (err.response?.status === 401) {
                setError('Session expired. Redirecting to login...');
                setTimeout(() => {
                    onClose();
                    navigate('/');
                }, 1500);
            } else {
                setError(err.response?.data?.msg || 'Failed to add item. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ margin: 0 }}>Add Item to Marketplace</h2>
                    <button
                        className="btn-close"
                        onClick={onClose}
                        style={{ margin: 0, fontSize: '1.5rem', lineHeight: '1', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}
                    >
                        ×
                    </button>
                </div>

                {error && (
                    <div style={{
                        background: '#3e1b1b',
                        color: '#ff5252',
                        padding: '12px',
                        borderRadius: '8px',
                        marginBottom: '20px',
                        border: '1px solid #ff5252'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Title *</label>
                        <input
                            type="text"
                            name="title"
                            className="form-input"
                            placeholder="e.g. Yamaha R1 2020"
                            value={formData.title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Price ($) *</label>
                        <input
                            type="number"
                            name="price"
                            className="form-input"
                            placeholder="e.g. 5000"
                            value={formData.price}
                            onChange={handleChange}
                            required
                            min="0"
                            step="0.01"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Category *</label>
                        <select
                            name="category"
                            className="form-select"
                            value={formData.category}
                            onChange={handleChange}
                            required
                        >
                            <option value="Motorcycles">Motorcycles</option>
                            <option value="Helmets">Helmets</option>
                            <option value="Jackets">Jackets</option>
                            <option value="Parts">Parts</option>
                            <option value="Bikes">Bikes</option>
                            <option value="Gear">Gear</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    {/* Motorcycle-specific fields - Only show for Motorcycles or Bikes */}
                    {(formData.category === 'Motorcycles' || formData.category === 'Bikes') && (
                        <>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Make</label>
                                    <input
                                        type="text"
                                        name="make"
                                        className="form-input"
                                        placeholder="e.g. Yamaha"
                                        value={formData.make || ''}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Model</label>
                                    <input
                                        type="text"
                                        name="model"
                                        className="form-input"
                                        placeholder="e.g. R1"
                                        value={formData.model || ''}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Year</label>
                                    <input
                                        type="number"
                                        name="year"
                                        className="form-input"
                                        placeholder="e.g. 2020"
                                        value={formData.year || ''}
                                        onChange={handleChange}
                                        min="1900"
                                        max={new Date().getFullYear() + 1}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Kilometers</label>
                                    <input
                                        type="number"
                                        name="kilometers"
                                        className="form-input"
                                        placeholder="e.g. 15000"
                                        value={formData.kilometers || ''}
                                        onChange={handleChange}
                                        min="0"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Hand (Ownership)</label>
                                <select
                                    name="hand"
                                    className="form-select"
                                    value={formData.hand || '1'}
                                    onChange={handleChange}
                                >
                                    <option value="1">1st Hand</option>
                                    <option value="2">2nd Hand</option>
                                    <option value="3">3rd Hand</option>
                                    <option value="4+">4+ Hand</option>
                                </select>
                            </div>
                        </>
                    )}

                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea
                            name="description"
                            className="form-textarea"
                            placeholder="Describe your item, condition, features..."
                            rows="4"
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Item Image (optional)</label>
                        <input
                            type="file"
                            accept="image/*"
                            className="form-input"
                            onChange={handleFileChange}
                            style={{ padding: '8px' }}
                        />
                        {imagePreview && (
                            <div style={{ marginTop: '10px', textAlign: 'center' }}>
                                <img
                                    src={imagePreview}
                                    alt="Preview"
                                    style={{
                                        maxWidth: '100%',
                                        maxHeight: '200px',
                                        borderRadius: '8px',
                                        border: '2px solid #333'
                                    }}
                                />
                            </div>
                        )}
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn-primary btn-cancel"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Adding...' : 'Add Item'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddItemModal;
