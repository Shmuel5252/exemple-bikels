import React from 'react';

const ServiceHistory = ({ logs, onDelete, onEdit }) => {
    return (
        <div className="history-list" style={{ marginTop: '20px' }}>
            <h3 style={{ marginTop: 0, borderBottom: '1px solid #333', paddingBottom: '10px', marginBottom: '20px' }}>Service History</h3>

            {logs.length === 0 ? (
                <div style={{
                    textAlign: 'center',
                    padding: '40px',
                    background: '#252525',
                    borderRadius: '12px',
                    color: '#888',
                    border: '1px dashed #444'
                }}>
                    <span style={{ fontSize: '2rem', display: 'block', marginBottom: '10px' }}>🔧</span>
                    No service records yet. <br /> Add your first service above!
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {logs.map(log => (
                        <div key={log._id} className="history-card" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                            {log.imageUrl && (
                                <div style={{ width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #333', flexShrink: 0 }}>
                                    <img src={log.imageUrl} alt="Service" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                            )}

                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '5px' }}>
                                    <strong style={{ fontSize: '1.1rem', color: 'white' }}>{log.type}</strong>
                                    <span style={{
                                        background: '#333',
                                        padding: '2px 8px',
                                        borderRadius: '4px',
                                        fontSize: '0.8rem',
                                        color: '#aaa'
                                    }}>
                                        {new Date(log.date).toLocaleDateString()}
                                    </span>
                                </div>
                                <p style={{ margin: '5px 0', fontSize: '0.95rem', color: '#ccc' }}>{log.description}</p>
                                {log.garage && <div style={{ fontSize: '0.85rem', color: '#888' }}>📍 {log.garage}</div>}
                            </div>

                            <div style={{ textAlign: 'right', minWidth: '120px' }}>
                                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                                    ${log.cost}
                                </div>
                                <div style={{ fontSize: '0.9rem', color: '#888', marginBottom: '10px' }}>
                                    {log.mileage} km
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                    <button
                                        onClick={() => onEdit(log)}
                                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.1rem', padding: '5px' }}
                                        title="Edit"
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        onClick={() => onDelete(log._id)}
                                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.1rem', padding: '5px' }}
                                        title="Delete"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ServiceHistory;
