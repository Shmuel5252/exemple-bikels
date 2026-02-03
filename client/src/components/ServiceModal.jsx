import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ServiceModal = ({ isOpen, onClose, onLogAdded, editingLog }) => {
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        type: 'General Checkup',
        description: '',
        mileage: '',
        cost: '',
        garage: ''
    });
    const [selectedFile, setSelectedFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Pre-fill form if editing
    useEffect(() => {
        if (editingLog) {
            setFormData({
                date: new Date(editingLog.date).toISOString().split('T')[0],
                type: editingLog.type,
                description: editingLog.description,
                mileage: editingLog.mileage,
                cost: editingLog.cost,
                garage: editingLog.garage || ''
            });
            setImagePreview(editingLog.imageUrl || null);
        } else {
            setFormData({
                date: new Date().toISOString().split('T')[0],
                type: 'General Checkup',
                description: '',
                mileage: '',
                cost: '',
                garage: ''
            });
            setSelectedFile(null);
            setImagePreview(null);
        }
    }, [editingLog, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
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
            const data = new FormData();
            data.append('date', formData.date);
            data.append('type', formData.type);
            data.append('description', formData.description);
            data.append('mileage', Number(formData.mileage));
            data.append('cost', Number(formData.cost));
            data.append('garage', formData.garage);

            if (selectedFile) {
                data.append('image', selectedFile);
            }

            let res;
            if (editingLog) {
                res = await axios.put(`http://localhost:5000/api/services/${editingLog._id}`, data);
            } else {
                res = await axios.post('http://localhost:5000/api/services', data);
            }

            onLogAdded(res.data);
            onClose();

            // Reset form
            setFormData({
                date: new Date().toISOString().split('T')[0],
                type: 'General Checkup',
                description: '',
                mileage: '',
                cost: '',
                garage: ''
            });
            setSelectedFile(null);
            setImagePreview(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add log');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content auth-modal">
                <h2 style={{ marginTop: 0, color: 'var(--primary-color)' }}>Add Service Log</h2>
                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Date</label>
                        <input type="date" name="date" className="form-input" value={formData.date} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Type</label>
                        <select name="type" className="form-select" value={formData.type} onChange={handleChange}>
                            <option>General Checkup</option>
                            <option>Oil Change</option>
                            <option>Tires</option>
                            <option>Brakes</option>
                            <option>Chain/Sprockets</option>
                            <option>Modifications</option>
                            <option>Other</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea name="description" className="form-textarea" rows="2" value={formData.description} onChange={handleChange} required placeholder="Details..." />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Mileage</label>
                        <input type="number" name="mileage" className="form-input" value={formData.mileage} onChange={handleChange} required placeholder="km" />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Cost</label>
                        <input type="number" name="cost" className="form-input" value={formData.cost} onChange={handleChange} required placeholder="$" />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Garage (Optional)</label>
                        <input type="text" name="garage" className="form-input" value={formData.garage} onChange={handleChange} placeholder="DIY or Shop Name" />
                    </div>

                    <div className="form-group">
                        <label className="form-label">📷 Photo (Invoice or Work)</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                style={{
                                    background: '#1a1a1a',
                                    border: '1px solid #444',
                                    padding: '8px',
                                    borderRadius: '8px',
                                    width: '100%'
                                }}
                            />
                            {imagePreview && (
                                <div style={{
                                    width: '100%',
                                    height: '150px',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    border: '1px solid #333'
                                }}>
                                    <img
                                        src={imagePreview}
                                        alt="Preview"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-cancel" style={{ padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', background: 'transparent', color: '#aaa', border: '1px solid #555' }} onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
                            {loading ? 'Saving...' : (editingLog ? 'Update Log' : 'Add Log')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ServiceModal;
