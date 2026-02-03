import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const Navbar = ({ token, onLogout, onAuthClick }) => {
    const navigate = useNavigate();
    const { language, toggleLanguage, t } = useLanguage();

    const handleLogout = () => {
        onLogout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="nav-brand" style={{ textDecoration: 'none' }}>
                Moto-Route
            </Link>
            <div className="nav-links">
                <Link to="/" className="nav-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>{t('home')}</Link>
                <Link to="/map" className="nav-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>{t('map')}</Link>
                <Link to="/group-rides" className="nav-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>🏍️ Group Rides</Link>
                <Link to="/marketplace" className="nav-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>{t('marketplace')}</Link>
                {token ? (
                    <>
                        <Link to="/my-bike" className="nav-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>{t('myGarage')}</Link>
                        <button className="nav-btn btn-outline" onClick={handleLogout}>{t('logout')}</button>
                    </>
                ) : (
                    <>
                        <button className="nav-btn" onClick={() => onAuthClick('login')}>{t('login')}</button>
                        <button className="nav-btn btn-primary" onClick={() => onAuthClick('register')}>{t('register')}</button>
                    </>
                )}
                {/* Language Toggle */}
                <span style={{ cursor: 'pointer', marginLeft: '10px', fontSize: '1.2rem' }} onClick={() => toggleLanguage('he')}>🇮🇱</span>
                <span style={{ cursor: 'pointer', marginLeft: '5px', fontSize: '1.2rem' }} onClick={() => toggleLanguage('en')}>🇺🇸</span>
            </div>
        </nav>
    );
};

export default Navbar;
