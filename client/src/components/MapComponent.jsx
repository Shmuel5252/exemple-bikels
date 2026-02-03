import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import { OpenStreetMapProvider } from 'leaflet-geosearch'; // Only Provider, not Control
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import axios from 'axios';
import 'polyline-encoded';

// Fix Leaflet marker icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { useLanguage } from '../context/LanguageContext';
import RouteForm from './RouteForm';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Search Component
const CustomSearchBox = ({ map }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const provider = new OpenStreetMapProvider();

    const handleSearch = async (e) => {
        setQuery(e.target.value);
        if (e.target.value.length > 2) {
            const results = await provider.search({ query: e.target.value });
            setResults(results);
        } else {
            setResults([]);
        }
    };

    const handleSelect = (result) => {
        setQuery(result.label);
        setResults([]);
        if (map) {
            map.flyTo([result.y, result.x], 13);
        }
    };

    return (
        <div style={{
            position: 'absolute',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '90%',
            maxWidth: '500px',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
        }}>
            <input
                type="text"
                value={query}
                onChange={handleSearch}
                placeholder="Search destination..."
                style={{
                    background: 'white',
                    borderRadius: '50px',
                    padding: '12px 25px',
                    border: 'none',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                    fontSize: '16px',
                    width: '100%',
                    outline: 'none',
                    color: '#333'
                }}
            />
            {results.length > 0 && (
                <ul style={{
                    listStyle: 'none',
                    background: 'white',
                    width: '100%',
                    padding: '0',
                    margin: '10px 0 0 0',
                    borderRadius: '12px',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                    maxHeight: '200px',
                    overflowY: 'auto'
                }}>
                    {results.map((result, idx) => (
                        <li
                            key={idx}
                            onClick={() => handleSelect(result)}
                            style={{
                                padding: '10px 15px',
                                borderBottom: '1px solid #eee',
                                cursor: 'pointer',
                                color: '#333'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                        >
                            {result.label}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

// Component to handle Locate Me
const LocateControl = () => {
    const map = useMap();
    const handleLocate = (e) => {
        e.stopPropagation();
        map.locate({ setView: true, maxZoom: 14 });
    };

    return (
        <div className="leaflet-bottom leaflet-right" style={{ marginBottom: '80px', marginRight: '10px', pointerEvents: 'auto', zIndex: 1000 }}>
            <div className="leaflet-control leaflet-bar">
                <a
                    href="#"
                    onClick={handleLocate}
                    title="Locate Me"
                    role="button"
                    style={{
                        width: '40px', height: '40px', lineHeight: '40px', fontSize: '20px',
                        borderRadius: '50%', boxShadow: '0 2px 5px rgba(0,0,0,0.3)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        backgroundColor: 'white', color: '#ff5722', textDecoration: 'none'
                    }}
                >
                    ⌖
                </a>
            </div>
        </div>
    );
};

// Map Controller to handle logic that needs the map instance
const MapController = ({ setMap, onMapClick, selectedRoute }) => {
    const map = useMap();

    useEffect(() => {
        setMap(map);
    }, [map, setMap]);

    useMapEvents({
        click(e) {
            onMapClick(e);
        }
    });

    // Zoom and Fit bounds when a route is selected
    useEffect(() => {
        if (selectedRoute && map) {
            if (selectedRoute.pathData) {
                try {
                    const polyline = L.Polyline.fromEncoded(selectedRoute.pathData);
                    const bounds = polyline.getBounds();
                    if (bounds.isValid()) {
                        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
                    }
                } catch (e) {
                    map.flyTo([selectedRoute.location.lat, selectedRoute.location.lng], 14);
                }
            } else {
                map.flyTo([selectedRoute.location.lat, selectedRoute.location.lng], 14);
            }
        }
    }, [selectedRoute, map]);

    return null;
};

const MapComponent = ({ routes, selectedRoute, isAddMode, onSaveRoute }) => {
    const { t } = useLanguage();
    const [startPoint, setStartPoint] = useState(null);
    const [endPoint, setEndPoint] = useState(null);
    const [mapInstance, setMapInstance] = useState(null);
    const [showRouteForm, setShowRouteForm] = useState(false);
    const [snappedPath, setSnappedPath] = useState([]); // Array of [lat, lng]
    const [encodedPolyline, setEncodedPolyline] = useState('');
    const [routeDistance, setRouteDistance] = useState(0);

    // Color mapping based on category
    const categoryColors = {
        'Road': '#2196F3',      // Blue
        'Off-road': '#795548',  // Brown
        'Adventure': '#FF9800'  // Orange
    };

    // Directions fetching logic and click handling remains internal to avoid passing too much state up
    const fetchDirections = async (start, end) => {
        try {
            const res = await axios.get('http://localhost:5000/api/routes/directions', {
                params: {
                    origin: `${start.lat},${start.lng}`,
                    destination: `${end.lat},${end.lng}`
                }
            });

            if (res.data.status === 'OK') {
                const route = res.data.routes[0];
                setEncodedPolyline(route.overview_polyline.points);
                setRouteDistance((route.legs[0].distance.value / 1000).toFixed(1)); // Convert to km

                // Generate points for display
                const points = L.Polyline.fromEncoded(route.overview_polyline.points).getLatLngs();
                setSnappedPath(points);
            } else {
                // Fallback to straight line if Directions API returns error (e.g. REQUEST_DENIED)
                setSnappedPath([start, end]);
                setRouteDistance((start.distanceTo(end) / 1000).toFixed(1));
            }
        } catch (error) {
            console.error('Error fetching directions:', error);
            // Fallback to straight line on network error or 500
            setSnappedPath([start, end]);
            setRouteDistance((start.distanceTo(end) / 1000).toFixed(1));
        }
    };

    // Handle Map Clicks for drawing
    const handleMapClickInternal = (e) => {
        if (!isAddMode) return;

        if (!startPoint) {
            setStartPoint(e.latlng);
        } else if (!endPoint) {
            setEndPoint(e.latlng);
            fetchDirections(startPoint, e.latlng);
        } else {
            // Reset and start new
            setStartPoint(e.latlng);
            setEndPoint(null);
            setSnappedPath([]);
            setEncodedPolyline('');
            setRouteDistance(0);
        }
    };

    const handleSaveRouteInternal = async (formData) => {
        try {
            if (onSaveRoute) {
                await onSaveRoute(formData);
            } else {
                await axios.post('http://localhost:5000/api/routes', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            // Reset
            setStartPoint(null);
            setEndPoint(null);
            setSnappedPath([]);
            setShowRouteForm(false);

            if (!onSaveRoute) window.location.reload();
        } catch (error) {
            console.error('Error saving route:', error);
            alert('Failed to save route');
        }
    };

    // When points are set, show form
    useEffect(() => {
        if (startPoint && endPoint && snappedPath.length > 0) {
            setShowRouteForm(true);
        }
    }, [startPoint, endPoint, snappedPath]);

    return (
        <div style={{ height: 'calc(100vh - 80px)', width: '100%', position: 'relative' }}>
            <CustomSearchBox map={mapInstance} />

            <div className="add-mode-banner" style={{
                position: 'absolute', top: '80px', left: '50%', transform: 'translateX(-50%)', zIndex: 999,
                background: 'rgba(0,0,0,0.6)', color: 'white', padding: '6px 12px', borderRadius: '20px',
                fontSize: '0.85rem', pointerEvents: 'none'
            }}>
                {isAddMode ? (
                    !startPoint ? "Click Map to Set Start" : !endPoint ? "Click Map to Set End" : "Snapped Route Ready"
                ) : "MotoRoute Explorers Map"}
            </div>

            {showRouteForm && (
                <RouteForm
                    newRouteCoords={{ lat: startPoint.lat, lng: startPoint.lng }}
                    initialData={{
                        length: routeDistance,
                        pathData: encodedPolyline
                    }}
                    onSave={handleSaveRouteInternal}
                    onCancel={() => setShowRouteForm(false)}
                />
            )}

            <MapContainer center={[31.0461, 34.8516]} zoom={8} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <MapController
                    setMap={setMapInstance}
                    onMapClick={handleMapClickInternal}
                    selectedRoute={selectedRoute}
                />
                <LocateControl />

                {/* Draft Path */}
                {startPoint && <Marker position={startPoint} />}
                {endPoint && <Marker position={endPoint} />}
                {snappedPath.length > 0 && (
                    <Polyline positions={snappedPath} color="#ff5722" weight={6} />
                )}

                {/* Saved Routes */}
                {routes.map((route) => {
                    const isSelected = selectedRoute?._id === route._id;
                    const color = categoryColors[route.category] || '#ff5722';

                    // Display polyline if pathData exists
                    const decodedPath = route.pathData ? L.Polyline.fromEncoded(route.pathData).getLatLngs() : [];

                    return (
                        <React.Fragment key={route._id}>
                            <Marker position={[route.location.lat, route.location.lng]}>
                                <Popup>
                                    <div style={{ minWidth: '150px' }}>
                                        <h3 style={{ borderBottom: `2px solid ${color}` }}>{route.name}</h3>
                                        <p>{route.description}</p>
                                        <strong>{route.length} km | {route.difficulty} | {route.category}</strong>
                                    </div>
                                </Popup>
                            </Marker>
                            {decodedPath.length > 0 && (
                                <Polyline
                                    positions={decodedPath}
                                    color={color}
                                    weight={isSelected ? 8 : 4}
                                    opacity={isSelected ? 1 : 0.6}
                                />
                            )}
                        </React.Fragment>
                    );
                })}
            </MapContainer>
        </div>
    );
};

export default MapComponent;
