import React, { useState, useEffect } from 'react';

const RouteForm = ({ newRouteCoords, onSave, onCancel, initialData }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        difficulty: 'Medium',
        category: 'Road',
        length: initialData?.length || ''
    });
    const [selectedFile, setSelectedFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);

    // Update length if it arrives from parent
    useEffect(() => {
        if (initialData?.length) {
            setFormData(prev => ({ ...prev, length: initialData.length }));
        }
    }, [initialData?.length]);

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

        // Create FormData for multipart/form-data
        const data = new FormData();
        data.append('name', formData.name);
        data.append('description', formData.description);
        data.append('difficulty', formData.difficulty);
        data.append('category', formData.category);
        data.append('length', Number(formData.length));
        data.append('location', JSON.stringify(newRouteCoords));
        data.append('pathData', initialData?.pathData || '');

        if (selectedFile) {
            data.append('image', selectedFile);
        }

        await onSave(data);
        setLoading(false);
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '500px' }}>
                <h2 style={{ marginTop: 0, color: 'var(--primary-color)' }}>Add New Route</h2>
                <p style={{ color: '#aaa', fontSize: '0.9rem', marginBottom: '20px' }}>
                    Road-snapped path generated: {formData.length ? `${formData.length} km` : 'calculating...'}
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Route Name</label>
                        <input
                            type="text"
                            name="name"
                            className="form-input"
                            placeholder="e.g. Desert Run"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea
                            name="description"
                            className="form-textarea"
                            placeholder="Describe the scenery, road conditions..."
                            rows="2"
                            value={formData.description}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '15px' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label className="form-label">Difficulty</label>
                            <select
                                name="difficulty"
                                className="form-select"
                                value={formData.difficulty}
                                onChange={handleChange}
                            >
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                                <option value="Expert">Expert</option>
                            </select>
                        </div>

                        <div className="form-group" style={{ flex: 1 }}>
                            <label className="form-label">Category</label>
                            <select
                                name="category"
                                className="form-select"
                                value={formData.category}
                                onChange={handleChange}
                            >
                                <option value="Road">Road</option>
                                <option value="Off-road">Off-road</option>
                                <option value="Adventure">Adventure</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Length (km)</label>
                        <input
                            type="number"
                            name="length"
                            className="form-input"
                            placeholder="Calculating..."
                            value={formData.length}
                            onChange={handleChange}
                            required
                            min="0"
                            step="0.1"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Route Image (optional)</label>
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
                        <button type="button" className="btn-primary btn-cancel" onClick={onCancel} disabled={loading}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Saving...' : 'Save Route'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RouteForm;
