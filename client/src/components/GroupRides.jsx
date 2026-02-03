import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import RideModal from './RideModal';

const locales = {
    'en-US': enUS
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});

const GroupRides = () => {
    const [rides, setRides] = useState([]);
    const [filteredRides, setFilteredRides] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedRide, setSelectedRide] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [userBikeCategory, setUserBikeCategory] = useState(null);

    useEffect(() => {
        fetchRides();
        fetchUserProfile();
    }, []);

    useEffect(() => {
        filterRides();
    }, [rides, selectedCategory]);

    const fetchUserProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            if (token) {
                const res = await axios.get('http://localhost:5000/api/auth/me', {
                    headers: { 'x-auth-token': token }
                });
                setUserBikeCategory(res.data.bikeDetails?.category);
            }
        } catch (err) {
            console.error('Error fetching user profile:', err);
        }
    };

    const fetchRides = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/rides');
            setRides(res.data);
        } catch (err) {
            console.error('Error fetching rides:', err);
        }
    };

    const filterRides = () => {
        if (selectedCategory === 'All') {
            setFilteredRides(rides);
        } else {
            setFilteredRides(rides.filter(ride => ride.category === selectedCategory));
        }
    };

    const handleSelectEvent = (event) => {
        setSelectedRide(event.rideData);
        setIsCreating(false);
        setShowModal(true);
    };

    const handleCreateRide = () => {
        setSelectedRide(null);
        setIsCreating(true);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedRide(null);
        setIsCreating(false);
    };

    const handleRideUpdated = () => {
        fetchRides();
        handleCloseModal();
    };

    // Transform rides into calendar events
    const events = filteredRides.map(ride => {
        const rideDate = new Date(ride.date);
        const [hours, minutes] = ride.time.split(':');
        rideDate.setHours(parseInt(hours), parseInt(minutes));

        // Check if this ride matches user's bike category
        const isMatchingCategory = userBikeCategory && ride.category === userBikeCategory;

        // Check if ride is full
        const isFull = ride.participants.length >= ride.maxParticipants;

        return {
            title: `${ride.title}${isFull ? ' [FULL]' : ''} (${ride.category})`,
            start: rideDate,
            end: new Date(rideDate.getTime() + 2 * 60 * 60 * 1000), // 2 hours duration
            rideData: ride,
            isMatchingCategory,
            isFull
        };
    });

    // Custom event styling
    const eventStyleGetter = (event) => {
        const categoryColors = {
            'Road': '#3b82f6',
            'Off-road': '#92400e',
            'Adventure': '#059669'
        };

        const backgroundColor = categoryColors[event.rideData.category] || '#3b82f6';
        const border = event.isMatchingCategory ? '3px solid #fbbf24' : 'none';

        return {
            style: {
                backgroundColor,
                borderRadius: '6px',
                opacity: event.isFull ? 0.6 : 0.9,
                color: 'white',
                border,
                display: 'block',
                fontWeight: event.isMatchingCategory ? 'bold' : 'normal',
                textDecoration: event.isFull ? 'line-through' : 'none'
            }
        };
    };

    return (
        <div className="group-rides-container">
            <div className="group-rides-header">
                <h1>🏍️ Group Rides</h1>
                <button className="create-ride-btn" onClick={handleCreateRide}>
                    + Create Ride
                </button>
            </div>

            {userBikeCategory && (
                <div className="personalization-notice">
                    ✨ Rides matching your <strong>{userBikeCategory}</strong> bike are highlighted
                </div>
            )}

            <div className="filter-bar">
                <button
                    className={selectedCategory === 'All' ? 'filter-btn active' : 'filter-btn'}
                    onClick={() => setSelectedCategory('All')}
                >
                    All Rides
                </button>
                <button
                    className={selectedCategory === 'Road' ? 'filter-btn active road' : 'filter-btn road'}
                    onClick={() => setSelectedCategory('Road')}
                >
                    🏍️ Road
                </button>
                <button
                    className={selectedCategory === 'Off-road' ? 'filter-btn active offroad' : 'filter-btn offroad'}
                    onClick={() => setSelectedCategory('Off-road')}
                >
                    🏔️ Off-road
                </button>
                <button
                    className={selectedCategory === 'Adventure' ? 'filter-btn active adventure' : 'filter-btn adventure'}
                    onClick={() => setSelectedCategory('Adventure')}
                >
                    🌄 Adventure
                </button>
            </div>

            <div className="calendar-wrapper">
                <Calendar
                    localizer={localizer}
                    events={events}
                    startAccessor="start"
                    endAccessor="end"
                    style={{ height: 600 }}
                    onSelectEvent={handleSelectEvent}
                    eventPropGetter={eventStyleGetter}
                    views={['month', 'week', 'day']}
                    defaultView="month"
                />
            </div>

            {showModal && (
                <RideModal
                    ride={selectedRide}
                    isCreating={isCreating}
                    onClose={handleCloseModal}
                    onRideUpdated={handleRideUpdated}
                />
            )}
        </div>
    );
};

export default GroupRides;
