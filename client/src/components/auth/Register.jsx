import React, { useState } from 'react';
import axios from 'axios';

const Register = ({ onLogin, onSwitchToLogin, onClose }) => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        whatsappNumber: '',
        bikeModel: '',
        bikeYear: '',
        bikeEngine: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const payload = {
            username: formData.username,
            email: formData.email,
            password: formData.password,
            whatsappNumber: formData.whatsappNumber,
            bikeDetails: {
                model: formData.bikeModel,
                year: Number(formData.bikeYear),
                engineSize: formData.bikeEngine
            }
        };

        try {
            const res = await axios.post('http://localhost:5000/api/auth/register', payload);
            onLogin(res.data.token, res.data.user);
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content auth-modal">
                <h2>Register</h2>
                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <input type="text" name="username" className="form-input" value={formData.username} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input type="email" name="email" className="form-input" value={formData.email} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input type="password" name="password" className="form-input" value={formData.password} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label">WhatsApp Number</label>
                        <input type="text" name="whatsappNumber" className="form-input" value={formData.whatsappNumber} onChange={handleChange} />
                    </div>

                    <h3>Bike Details</h3>
                    <div className="form-row">
                        <input type="text" name="bikeModel" placeholder="Model" className="form-input" value={formData.bikeModel} onChange={handleChange} />
                        <input type="number" name="bikeYear" placeholder="Year" className="form-input" value={formData.bikeYear} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <input type="text" name="bikeEngine" placeholder="Engine Size (cc)" className="form-input" value={formData.bikeEngine} onChange={handleChange} />
                    </div>

                    <button type="submit" className="btn-primary full-width" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Register'}
                    </button>
                </form>

                <p className="auth-switch">
                    Already have an account? <span onClick={onSwitchToLogin}>Login</span>
                </p>
                <button className="btn-close" onClick={onClose}>Close</button>
            </div>
        </div>
    );
};

export default Register;
