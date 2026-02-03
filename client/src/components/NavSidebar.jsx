import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const NavSidebar = ({ token, onLogout, onAuthClick }) => {
    const location = useLocation();
    const isActive = (path) => location.pathname === path;

    return (
        <div className="nav-sidebar">
            <div className="nav-brand">
                <span style={{ color: 'white' }}>MOTO</span>ROUTE
            </div>

            <div className="nav-menu">
                <Link to="/" className={`nav-item ${isActive('/') ? 'active' : ''}`}>
                    <span>HOME</span>
                </Link>
                <Link to="/" className={`nav-item`}>
                    <span>MAP</span>
                </Link>

                {token && (
                    <Link to="/my-bike" className={`nav-item ${isActive('/my-bike') ? 'active' : ''}`}>
                        <span>MY BIKE</span>
                    </Link>
                )}

                <div className="nav-item">
                    <span>COMMUNITY</span>
                </div>
                <div className="nav-item">
                    <span>SETTINGS</span>
                </div>
            </div>

            <div className="nav-footer">
                {token ? (
                    <div onClick={onLogout} className="nav-item" style={{ color: '#ff4444' }}>
                        LOGOUT
                    </div>
                ) : (
                    <div onClick={() => onAuthClick('login')} className="nav-item">
                        LOGIN / REGISTER
                    </div>
                )}
            </div>
        </div>
    );
};

export default NavSidebar;
