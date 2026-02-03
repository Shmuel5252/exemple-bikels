import React from 'react';

const RightPanel = ({ routes, onRouteClick }) => {
    return (
        <div className="right-panel">
            <div className="panel-header">
                <h3>POPULAR ROUTES</h3>
            </div>

            <div className="scroll-list">
                {routes.length === 0 ? (
                    <p style={{ color: '#666', fontStyle: 'italic' }}>No routes yet...</p>
                ) : (
                    routes.map(route => (
                        <div key={route._id} className="route-card-compact" onClick={() => onRouteClick(route)}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                <span className="badge" style={{
                                    background: route.difficulty === 'Easy' ? '#4caf50' :
                                        route.difficulty === 'Medium' ? '#ff9800' :
                                            '#f44336'
                                }}>
                                    {route.difficulty}
                                </span>
                                <span style={{ color: '#888', fontSize: '0.8rem' }}>{route.length} km</span>
                            </div>
                            <h4 style={{ margin: '0 0 5px 0', fontSize: '1rem' }}>{route.name}</h4>
                            <p style={{ margin: '0', fontSize: '0.8.5rem', color: '#aaa', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                {route.description}
                            </p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default RightPanel;
