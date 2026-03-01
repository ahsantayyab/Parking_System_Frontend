import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { slotsAPI, bookingsAPI } from '../services/api';
import ParkingGrid from '../components/ParkingGrid';

const Dashboard = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingVehicle, setBookingVehicle] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchSlots();
    
    // Refresh slots every 10 seconds
    const interval = setInterval(fetchSlots, 10000);
    return () => clearInterval(interval);
  }, [isAuthenticated, navigate]);

  const fetchSlots = async () => {
    try {
      const response = await slotsAPI.getAll();
      setSlots(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch parking slots');
    } finally {
      setLoading(false);
    }
  };

  const handleSlotClick = (slot) => {
    setSelectedSlot(slot);
    setBookingVehicle(user?.vehicleNumber || '');
  };

  const handleBooking = async () => {
    if (!bookingVehicle.trim()) {
      alert('Please enter vehicle number');
      return;
    }

    setBookingLoading(true);
    try {
      await bookingsAPI.create({
        slotId: selectedSlot.slotId,
        vehicleNumber: bookingVehicle,
      });
      
      alert(`Slot ${selectedSlot.slotId} booked successfully!`);
      setSelectedSlot(null);
      fetchSlots();
    } catch (err) {
      alert(err.response?.data?.error || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  const stats = {
    total: slots.length,
    empty: slots.filter(s => s.status === 'empty').length,
    occupied: slots.filter(s => s.status === 'occupied').length,
    reserved: slots.filter(s => s.status === 'reserved').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-2xl font-semibold text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Parking Dashboard</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-gray-600 text-sm">Total Slots</div>
            <div className="text-3xl font-bold text-gray-800">{stats.total}</div>
          </div>
          <div className="bg-green-500 rounded-lg shadow-lg p-6 text-white">
            <div className="text-green-100 text-sm">Available</div>
            <div className="text-3xl font-bold">{stats.empty}</div>
          </div>
          <div className="bg-yellow-500 rounded-lg shadow-lg p-6 text-white">
            <div className="text-yellow-100 text-sm">Reserved</div>
            <div className="text-3xl font-bold">{stats.reserved}</div>
          </div>
          <div className="bg-red-500 rounded-lg shadow-lg p-6 text-white">
            <div className="text-red-100 text-sm">Occupied</div>
            <div className="text-3xl font-bold">{stats.occupied}</div>
          </div>
        </div>

        {/* Parking Grid */}
        <ParkingGrid slots={slots} onSlotClick={handleSlotClick} />

        {/* Booking Modal */}
        {selectedSlot && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
              <h2 className="text-2xl font-bold mb-4">Book Slot {selectedSlot.slotId}</h2>
              
              <div className="mb-4">
                <p className="text-gray-600">Location: {selectedSlot.location?.floor}, {selectedSlot.location?.zone}</p>
                <p className="text-gray-600">Status: <span className="text-green-600 font-semibold">Available</span></p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vehicle Number
                </label>
                <input
                  type="text"
                  value={bookingVehicle}
                  onChange={(e) => setBookingVehicle(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="ABC-123"
                />
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={handleBooking}
                  disabled={bookingLoading}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-300"
                >
                  {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                </button>
                <button
                  onClick={() => setSelectedSlot(null)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
