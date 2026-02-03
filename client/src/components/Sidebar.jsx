import React from 'react';

const Sidebar = ({ routes, onRouteClick, onAddRouteClick, onDeleteRoute }) => {

    const handleDelete = (e, routeId) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this route?")) {
            onDeleteRoute(routeId);
        }
    };
    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <h2>Moto-Route</h2>
                <p>{routes.length} Routes Available</p>
                <button className="btn-primary" onClick={onAddRouteClick} style={{ width: '100%' }}>
                    + Add New Route
                </button>
            </div>

            <div className="routes-list">
                {routes.length === 0 ? (
                    <p style={{ padding: '20px', color: '#888' }}>No routes yet. Add one!</p>
                ) : (
                    routes.map(route => (
                        <div key={route._id} className="route-card" onClick={() => onRouteClick(route)}>
                            <div className="route-card-header">
                                <h3>{route.name}</h3>
                            </div>
                            <div className="route-card-body">
                                <p className="route-desc">{route.description}</p>
                                <div className="route-details-row">
                                    <span className="route-detail-item">📍 {route.length} km</span>
                                    <span className="route-detail-item">⚡ {route.difficulty}</span>
                                </div>
                            </div>
                            <div className="route-card-footer">
                                <button
                                    className="action-btn"
                                    title="Edit Route"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        alert("Edit feature coming soon");
                                    }}
                                >
                                    ✏️
                                </button>
                                <button
                                    className="action-btn delete"
                                    title="Delete Route"
                                    onClick={(e) => handleDelete(e, route._id)}
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div >
        </div >
    );
};

export default Sidebar;
