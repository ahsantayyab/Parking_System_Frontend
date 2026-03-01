import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { zonesAPI, bookingsAPI } from '../services/api';
import io from 'socket.io-client';

const formatPKT = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleString('en-PK', {
    timeZone: 'Asia/Karachi',
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
};

const ZoneDetails = () => {
  const { zoneId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [zone, setZone] = useState(null);
  const [slotsByFloor, setSlotsByFloor] = useState({});
  const [selectedFloor, setSelectedFloor] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(true);

  // ONLY these two fields needed — NO arrivalTime
  const [duration, setDuration] = useState(60);
  const [vehicleNumber, setVehicleNumber] = useState(user?.vehicleNumber || '');
  const [bookingLoading, setBookingLoading] = useState(false);

  const fetchZoneDetails = useCallback(async () => {
    try {
      const response = await zonesAPI.getById(zoneId);
      setZone(response.data.zone);
      setSlotsByFloor(response.data.slotsByFloor);
      const floors = Object.keys(response.data.slotsByFloor);
      if (floors.length > 0) setSelectedFloor(prev => prev || floors[0]);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch zone details');
      setLoading(false);
    }
  }, [zoneId]);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    fetchZoneDetails();
    const socket = io('http://localhost:3001');
    socket.on('slotUpdate', (data) => {
      if (data.zoneId === zoneId) fetchZoneDetails();
    });
    return () => socket.disconnect();
  }, [zoneId, isAuthenticated, navigate, fetchZoneDetails]);

  const calculatePrice = (mins) => Math.ceil(parseInt(mins) / 30) * (zone?.pricePerSlot || 100);

  // Preview times shown to user (starts NOW)
  const getPreviewTimes = () => {
    const startMs = Date.now();
    const endMs   = startMs + parseInt(duration) * 60 * 1000;
    return { start: new Date(startMs), end: new Date(endMs) };
  };

  const handleSlotClick = (slot) => {
    if (slot.status === 'empty') setSelectedSlot(slot);
  };

  const handleBooking = async () => {
    if (!selectedSlot) { alert('Please select a slot first.'); return; }
    if (!vehicleNumber.trim()) { alert('Please enter your vehicle number.'); return; }
    if (!duration) { alert('Please select duration.'); return; }

    setBookingLoading(true);
    try {
      // ✅ Send ONLY these 4 fields — NO arrivalTime
      const payload = {
        slotId:        selectedSlot.slotId,
        parkingZone:   zoneId,
        duration:      parseInt(duration),
        vehicleNumber: vehicleNumber.trim().toUpperCase()
      };

      console.log('Sending booking payload:', payload); // debug

      const response = await bookingsAPI.create(payload);
      const { startPKT, endPKT, price } = response.data;

      alert(
        `✅ Slot Reserved!\n\n` +
        `📍 Slot: ${selectedSlot.slotId}\n` +
        `🕐 Booked at: ${startPKT} (PKT)\n` +
        `🕐 Valid until: ${endPKT} (PKT)\n` +
        `💰 Total: PKR ${price}\n\n` +
        `Your spot is guaranteed — no one else can park there!`
      );

      setSelectedSlot(null);
      fetchZoneDetails();
      navigate('/bookings');
    } catch (err) {
      alert(err.response?.data?.error || 'Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const getFloorLabel = (floor) => {
    const labels = { 'B3':'Basement 3','B2':'Basement 2','B1':'Basement 1','G':'Ground Floor','F1':'Floor 1','F2':'Floor 2','F3':'Floor 3','F4':'Floor 4','F5':'Floor 5' };
    return labels[floor] || floor;
  };

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
      <div className="text-white text-2xl">Loading...</div>
    </div>
  );

  if (!zone) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
      <div className="text-white text-2xl">Zone not found</div>
    </div>
  );

  const currentSlots = slotsByFloor[selectedFloor] || [];
  const availableSlots = currentSlots.filter(s => s.status === 'empty').length;
  const { start: previewStart, end: previewEnd } = getPreviewTimes();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 py-8">
      <div className="container mx-auto px-6">

        {/* Zone Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-black bg-opacity-50 backdrop-blur-md rounded-2xl p-8 mb-6 border border-blue-500">
          <div className="flex justify-between items-start">
            <div>
              <button onClick={() => navigate('/')} className="text-blue-400 hover:text-blue-300 mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Zones
              </button>
              <h1 className="text-4xl font-bold text-white mb-2">{zone.name}</h1>
              <p className="text-gray-300 flex items-center text-lg">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {zone.address}
              </p>
            </div>
            <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg px-6 py-4 text-right">
              <div className="text-green-100 text-sm">Available Slots</div>
              <div className="text-4xl font-bold text-white">{availableSlots}</div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="bg-blue-900 bg-opacity-30 rounded-lg p-4">
              <div className="text-blue-300 text-sm">Total Slots</div>
              <div className="text-3xl font-bold text-white">{zone.totalSlots}</div>
            </div>
            <div className="bg-purple-900 bg-opacity-30 rounded-lg p-4">
              <div className="text-purple-300 text-sm">Price per 30 min</div>
              <div className="text-3xl font-bold text-white">PKR {zone.pricePerSlot}</div>
            </div>
            <div className="bg-yellow-900 bg-opacity-30 rounded-lg p-4">
              <div className="text-yellow-300 text-sm">Total Floors</div>
              <div className="text-3xl font-bold text-white">{Object.keys(slotsByFloor).length}</div>
            </div>
          </div>
        </motion.div>

        {/* Info Banner */}
        <div className="bg-blue-900 bg-opacity-40 border border-blue-400 rounded-xl px-6 py-4 mb-6 flex items-start space-x-3">
          <span className="text-xl mt-0.5">ℹ️</span>
          <p className="text-blue-200 text-sm">
            <span className="font-bold text-white">Advance booking: </span>
            Your slot is locked <span className="text-yellow-300 font-semibold">immediately</span> for your chosen duration. Leave home now — your spot will be waiting!
          </p>
        </div>

        {/* Floor Tabs */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">Select Floor</h2>
          <div className="flex flex-wrap gap-4">
            {Object.keys(slotsByFloor).map((floor) => (
              <button key={floor} onClick={() => setSelectedFloor(floor)}
                className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all ${
                  selectedFloor === floor
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}>
                {getFloorLabel(floor)}
                <div className="text-sm mt-1">{slotsByFloor[floor].filter(s => s.status === 'empty').length} available</div>
              </button>
            ))}
          </div>
        </div>

        {/* Grid + Booking Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Slot Grid */}
          <div className="lg:col-span-2">
            <div className="bg-black bg-opacity-50 backdrop-blur-md rounded-2xl p-8 border border-blue-500">
              <h2 className="text-2xl font-bold text-white mb-6">{getFloorLabel(selectedFloor)} — Slots</h2>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                {currentSlots.map((slot) => (
                  <motion.button key={slot._id}
                    whileHover={{ scale: slot.status === 'empty' ? 1.1 : 1 }}
                    whileTap={{ scale: slot.status === 'empty' ? 0.95 : 1 }}
                    onClick={() => handleSlotClick(slot)}
                    disabled={slot.status !== 'empty'}
                    title={slot.status === 'reserved' ? 'Reserved' : slot.status === 'occupied' ? 'Occupied' : 'Click to book'}
                    className={`aspect-square rounded-lg font-bold text-sm transition-all
                      ${slot.status === 'empty' ? 'bg-green-600 hover:bg-green-500 cursor-pointer text-white'
                        : slot.status === 'reserved' ? 'bg-yellow-600 cursor-not-allowed text-white'
                        : 'bg-red-600 cursor-not-allowed text-white'}
                      ${selectedSlot?.slotId === slot.slotId ? 'ring-4 ring-blue-400 scale-105' : ''}`}>
                    {slot.slotNumber}
                  </motion.button>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap gap-6">
                <div className="flex items-center space-x-2"><div className="w-7 h-7 bg-green-600 rounded"></div><span className="text-gray-300 text-sm">Available</span></div>
                <div className="flex items-center space-x-2"><div className="w-7 h-7 bg-yellow-600 rounded"></div><span className="text-gray-300 text-sm">Reserved (advance booked)</span></div>
                <div className="flex items-center space-x-2"><div className="w-7 h-7 bg-red-600 rounded"></div><span className="text-gray-300 text-sm">Occupied</span></div>
              </div>
            </div>
          </div>

          {/* Booking Panel */}
          <div className="lg:col-span-1">
            <div className="bg-black bg-opacity-50 backdrop-blur-md rounded-2xl p-6 border border-blue-500 sticky top-8">
              <h2 className="text-2xl font-bold text-white mb-5">Book Your Slot</h2>

              {selectedSlot ? (
                <div className="space-y-5">

                  {/* Slot info */}
                  <div className="bg-blue-900 bg-opacity-40 rounded-lg p-4 border border-blue-400">
                    <div className="text-blue-300 text-xs mb-1">Selected Slot</div>
                    <div className="text-2xl font-bold text-white">{getFloorLabel(selectedSlot.floor)} — Slot {selectedSlot.slotNumber}</div>
                    <div className="text-blue-300 text-xs mt-1">{selectedSlot.slotId}</div>
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-gray-300 text-sm font-semibold mb-2">⏱ How long will you stay?</label>
                    <select value={duration} onChange={(e) => setDuration(e.target.value)}
                      className="w-full bg-gray-800 border border-blue-500 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-400">
                      <option value="30">30 minutes</option>
                      <option value="60">1 hour</option>
                      <option value="90">1.5 hours</option>
                      <option value="120">2 hours</option>
                      <option value="180">3 hours</option>
                      <option value="240">4 hours</option>
                      <option value="360">6 hours</option>
                      <option value="480">8 hours</option>
                    </select>
                  </div>

                  {/* Vehicle Number */}
                  <div>
                    <label className="block text-gray-300 text-sm font-semibold mb-2">🚗 Vehicle Number</label>
                    <input type="text" value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                      placeholder="e.g. ABC-123"
                      className="w-full bg-gray-800 border border-blue-500 rounded-lg px-4 py-3 text-white font-mono tracking-widest focus:ring-2 focus:ring-blue-400" />
                    <p className="text-gray-500 text-xs mt-1">One active booking per vehicle only</p>
                  </div>

                  {/* Live preview */}
                  <div className="bg-gray-800 rounded-lg p-4 border border-gray-600 space-y-2">
                    <div className="text-gray-300 font-semibold text-sm">📋 Booking Preview</div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Starts (now):</span>
                      <span className="text-green-300 font-semibold">{formatPKT(previewStart)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Expires at:</span>
                      <span className="text-yellow-300 font-semibold">{formatPKT(previewEnd)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Duration:</span>
                      <span className="text-white">{duration} min</span>
                    </div>
                    <div className="border-t border-gray-600 pt-2 flex justify-between">
                      <span className="text-gray-500 text-xs">Slot locked immediately on confirm</span>
                      <span className="text-green-400 text-xs font-bold">✓ GUARANTEED</span>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="bg-green-900 bg-opacity-30 rounded-lg p-4 border border-green-700">
                    <div className="text-green-300 text-sm">Total Price</div>
                    <div className="text-4xl font-bold text-white">PKR {calculatePrice(duration)}</div>
                    <div className="text-gray-400 text-xs mt-1">{Math.ceil(parseInt(duration) / 30)} × PKR {zone.pricePerSlot} per 30 min</div>
                  </div>

                  <button onClick={handleBooking} disabled={bookingLoading}
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white font-bold py-4 rounded-lg transition-all disabled:opacity-50 text-lg">
                    {bookingLoading ? '⏳ Reserving...' : '✅ Confirm & Reserve Now'}
                  </button>

                  <button onClick={() => setSelectedSlot(null)}
                    className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 rounded-lg transition-all">
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🅿️</div>
                  <p className="text-gray-300 text-lg font-semibold">Select a green slot</p>
                  <p className="text-gray-500 text-sm mt-2">Green = available</p>
                  <p className="text-gray-500 text-sm">Yellow = already reserved</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZoneDetails;