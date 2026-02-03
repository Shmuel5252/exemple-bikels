import React, { useState } from 'react';
import NavSidebar from './NavSidebar';
import RightPanel from './RightPanel';
import MapComponent from './MapComponent';
import RouteDetailsModal from './RouteDetailsModal'; // New Import

const Dashboard = ({
    routes,
    token,
    onLogout,
    onAuthClick,
    isAddMode,
    onAddModeToggle,
    onMapClick
}) => {
    const [selectedRoute, setSelectedRoute] = useState(null); // For Flying and Modal
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleRouteClick = (route) => {
        setSelectedRoute(route);
        setIsModalOpen(true);
    };

    return (
        <div className="dashboard-layout">
            {/* Left Sidebar */}
            <NavSidebar token={token} onLogout={onLogout} onAuthClick={onAuthClick} />

            {/* Main Content (Map) */}
            <div className="main-content">
                <div className="map-container-full">
                    <MapComponent
                        routes={routes}
                        isAddMode={isAddMode}
                        onAddRouteClick={onMapClick}
                        selectedRoute={selectedRoute} // Pass to trigger FlyTo
                    />

                    {/* Glass Overlays */}
                    <div className="glass-overlay">
                        {/* Simple Legend / Status instead of Search (Map has its own search now) */}
                        <div className="glass-card">
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <button className="btn-accent" onClick={onAddModeToggle} style={{ minWidth: '120px' }}>
                                    {isAddMode ? 'CANCEL PIN' : '+ NEW ROUTE'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {isAddMode && (
                        <div className="add-mode-banner">
                            TAP MAP TO PIN LOCATION
                        </div>
                    )}
                </div>
            </div>

            {/* Right Panel */}
            <RightPanel routes={routes} onRouteClick={handleRouteClick} />

            {/* Details Modal */}
            <RouteDetailsModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setSelectedRoute(null); }}
                route={selectedRoute}
            />
        </div>
    );
};

export default Dashboard;
