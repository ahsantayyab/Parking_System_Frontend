import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { bookingsAPI } from '../services/api';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchBookings();
  }, [isAuthenticated, navigate]);

  const fetchBookings = async () => {
    try {
      const response = await bookingsAPI.getMyBookings();
      setBookings(response.data);
    } catch (err) {
      console.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await bookingsAPI.cancel(bookingId);
      alert('Booking cancelled successfully');
      fetchBookings();
    } catch (err) {
      alert('Failed to cancel booking');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
      case 'pending':
        return 'bg-green-500';
      case 'completed':
        return 'bg-blue-500';
      case 'cancelled':
        return 'bg-red-500';
      case 'expired':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getTimeRemaining = (endTime) => {
    const now = new Date();
    const end = new Date(endTime);
    const diff = end - now;
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m remaining`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 py-8">
      <div className="container mx-auto px-6 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button
            onClick={() => navigate('/')}
            className="text-blue-400 hover:text-blue-300 mb-4 flex items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </button>
          
          <h1 className="text-4xl font-bold text-white mb-2">My Bookings</h1>
          <p className="text-gray-300">View and manage your parking reservations</p>
        </motion.div>

        {bookings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black bg-opacity-50 backdrop-blur-md rounded-2xl p-12 text-center border border-blue-500"
          >
            <svg className="w-32 h-32 mx-auto mb-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="text-gray-400 text-xl mb-6">No bookings yet</p>
            <button
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all"
            >
              Book Your First Slot
            </button>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking, index) => (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-black bg-opacity-50 backdrop-blur-md rounded-2xl overflow-hidden border border-blue-500 shadow-2xl"
              >
                <div className="p-6">
                  <div className="flex flex-wrap justify-between items-start mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-white mb-1">
                        {booking.parkingZone?.name || 'Unknown Zone'}
                      </h3>
                      <p className="text-gray-400">
                        {booking.floor} - Slot {booking.slot?.slotNumber}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <span className={`${getStatusColor(booking.status)} text-white px-4 py-2 rounded-full text-sm font-semibold`}>
                        {booking.status.toUpperCase()}
                      </span>
                      {booking.status === 'active' && (
                        <button
                          onClick={() => handleCancelBooking(booking._id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div className="bg-blue-900 bg-opacity-30 rounded-lg p-4">
                      <div className="text-blue-300 text-xs mb-1">Vehicle</div>
                      <div className="text-white font-semibold">{booking.vehicleNumber}</div>
                    </div>
                    
                    <div className="bg-purple-900 bg-opacity-30 rounded-lg p-4">
                      <div className="text-purple-300 text-xs mb-1">Duration</div>
                      <div className="text-white font-semibold">{booking.duration} minutes</div>
                    </div>
                    
                    <div className="bg-green-900 bg-opacity-30 rounded-lg p-4">
                      <div className="text-green-300 text-xs mb-1">Price</div>
                      <div className="text-white font-semibold">PKR {booking.price}</div>
                    </div>
                    
                    <div className="bg-yellow-900 bg-opacity-30 rounded-lg p-4">
                      <div className="text-yellow-300 text-xs mb-1">Status</div>
                      <div className="text-white font-semibold">
                        {booking.status === 'active' ? getTimeRemaining(booking.endTime) : booking.status}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="text-gray-400">
                      <span className="font-semibold">Start:</span> {new Date(booking.startTime).toLocaleString()}
                    </div>
                    <div className="text-gray-400">
                      <span className="font-semibold">End:</span> {new Date(booking.endTime).toLocaleString()}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;