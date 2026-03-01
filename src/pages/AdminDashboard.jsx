import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../utils/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { bookingsAPI, zonesAPI } from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalZones: 0,
    totalSlots: 0,
    activeBookings: 0,
    totalRevenue: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [cameraFeed, setCameraFeed] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchDashboardData();
  }, [isAdmin, navigate]);

  const fetchDashboardData = async () => {
    try {
      const [bookingsRes, zonesRes] = await Promise.all([
        bookingsAPI.getAllAdmin(),
        zonesAPI.getAllAdmin()
      ]);

      const bookings = bookingsRes.data;
      const zones = zonesRes.data;

      const totalSlots = zones.reduce((sum, zone) => sum + zone.totalSlots, 0);
      const activeBookings = bookings.filter(b => b.status === 'active' || b.status === 'pending').length;
      const totalRevenue = bookings
        .filter(b => b.status !== 'cancelled')
        .reduce((sum, b) => sum + b.price, 0);

      setStats({
        totalZones: zones.length,
        totalSlots,
        activeBookings,
        totalRevenue
      });

      setRecentBookings(bookings.slice(0, 5));
    } catch (err) {
      console.error('Failed to fetch dashboard data');
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 1280, height: 720 } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraFeed(stream);
      }
    } catch (err) {
      alert('Failed to access camera: ' + err.message);
    }
  };

  const stopCamera = () => {
    if (cameraFeed) {
      cameraFeed.getTracks().forEach(track => track.stop());
      setCameraFeed(null);
    }
  };

  const captureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    // Download snapshot
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `snapshot-${Date.now()}.jpg`;
      a.click();
    }, 'image/jpeg');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 py-8">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-purple-300">System overview and monitoring</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 shadow-2xl"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-blue-100 text-sm">Total Zones</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.totalZones}</p>
              </div>
              <div className="bg-blue-500 bg-opacity-30 p-3 rounded-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
            <Link to="/admin/zones" className="text-blue-200 text-sm hover:text-white">
              Manage Zones →
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-green-600 to-green-700 rounded-xl p-6 shadow-2xl"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-green-100 text-sm">Total Slots</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.totalSlots}</p>
              </div>
              <div className="bg-green-500 bg-opacity-30 p-3 rounded-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="text-green-200 text-sm">Across all zones</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-yellow-600 to-yellow-700 rounded-xl p-6 shadow-2xl"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-yellow-100 text-sm">Active Bookings</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.activeBookings}</p>
              </div>
              <div className="bg-yellow-500 bg-opacity-30 p-3 rounded-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="text-yellow-200 text-sm">Currently active</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl p-6 shadow-2xl"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-purple-100 text-sm">Total Revenue</p>
                <p className="text-4xl font-bold text-white mt-2">PKR {stats.totalRevenue}</p>
              </div>
              <div className="bg-purple-500 bg-opacity-30 p-3 rounded-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="text-purple-200 text-sm">All time</div>
          </motion.div>
        </div>

        {/* Live Camera & Recent Bookings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Live Camera */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-black bg-opacity-50 backdrop-blur-md rounded-2xl p-6 border border-purple-500 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-white">Live Camera</h2>
              <div className="flex space-x-2">
                {!cameraFeed ? (
                  <button
                    onClick={startCamera}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                  >
                    Start Camera
                  </button>
                ) : (
                  <>
                    <button
                      onClick={captureSnapshot}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                    >
                      Snapshot
                    </button>
                    <button
                      onClick={stopCamera}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                    >
                      Stop
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="relative bg-gray-900 rounded-lg overflow-hidden" style={{ height: '400px' }}>
              {cameraFeed ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                  <div className="absolute top-4 left-4 bg-red-600 px-3 py-1 rounded-full flex items-center space-x-2 animate-pulse">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-white text-sm font-semibold">LIVE</span>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center text-gray-400">
                    <svg className="w-24 h-24 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <p className="text-lg">Camera Offline</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Recent Bookings */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-black bg-opacity-50 backdrop-blur-md rounded-2xl p-6 border border-purple-500 shadow-2xl"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Recent Bookings</h2>
            
            <div className="space-y-4 max-h-[400px] overflow-y-auto">
              {recentBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="bg-purple-900 bg-opacity-30 rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-white font-semibold">{booking.parkingZone?.name}</p>
                      <p className="text-gray-400 text-sm">
                        {booking.floor} - Slot {booking.slot?.slotNumber}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      booking.status === 'active' ? 'bg-green-500 text-white' :
                      booking.status === 'completed' ? 'bg-blue-500 text-white' :
                      'bg-gray-500 text-white'
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">{booking.user?.name}</span>
                    <span className="text-green-400 font-semibold">PKR {booking.price}</span>
                  </div>
                </div>
              ))}

              {recentBookings.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  No recent bookings
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <Link
            to="/admin/zones"
            className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 shadow-2xl hover:shadow-blue-500/50 transition-all"
          >
            <div className="flex items-center space-x-4">
              <div className="bg-blue-500 bg-opacity-30 p-4 rounded-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <p className="text-white font-semibold text-lg">Manage Zones</p>
                <p className="text-blue-200 text-sm">Add, edit, or delete zones</p>
              </div>
            </div>
          </Link>

          <button
            onClick={fetchDashboardData}
            className="bg-gradient-to-br from-green-600 to-green-700 rounded-xl p-6 shadow-2xl hover:shadow-green-500/50 transition-all text-left"
          >
            <div className="flex items-center space-x-4">
              <div className="bg-green-500 bg-opacity-30 p-4 rounded-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <div>
                <p className="text-white font-semibold text-lg">Refresh Data</p>
                <p className="text-green-200 text-sm">Update statistics</p>
              </div>
            </div>
          </button>

          <Link
            to="/"
            className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl p-6 shadow-2xl hover:shadow-purple-500/50 transition-all"
          >
            <div className="flex items-center space-x-4">
              <div className="bg-purple-500 bg-opacity-30 p-4 rounded-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
              <div>
                <p className="text-white font-semibold text-lg">User View</p>
                <p className="text-purple-200 text-sm">See user interface</p>
              </div>
            </div>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
