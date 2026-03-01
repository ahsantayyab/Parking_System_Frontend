import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../utils/AuthContext';
import { useNavigate } from 'react-router-dom';
import { slotsAPI } from '../services/api';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const ProfessionalAdmin = () => {
  const [slots, setSlots] = useState([]);
  const [stats, setStats] = useState({ total: 0, empty: 0, occupied: 0, reserved: 0 });
  // Removed unused 'loading' variable
  const [activeTab, setActiveTab] = useState('overview');
  const [initForm, setInitForm] = useState({ totalSlots: 20, floors: 2, zones: 2 });
  
  const { isAdmin, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchSlots();
    const interval = setInterval(fetchSlots, 5000);
    return () => clearInterval(interval);
  }, [isAdmin, navigate]);

  const fetchSlots = async () => {
    try {
      const response = await slotsAPI.getAll();
      setSlots(response.data);
      
      const total = response.data.length;
      const empty = response.data.filter(s => s.status === 'empty').length;
      const occupied = response.data.filter(s => s.status === 'occupied').length;
      const reserved = response.data.filter(s => s.status === 'reserved').length;
      
      setStats({ total, empty, occupied, reserved });
    } catch (err) {
      console.error('Failed to fetch slots');
    }
  };

  const handleInitialize = async () => {
    if (!window.confirm(`Initialize ${initForm.totalSlots} parking slots?`)) return;
    
    try {
      await slotsAPI.initialize(initForm);
      alert('Slots initialized successfully!');
      fetchSlots();
    } catch (err) {
      alert('Failed to initialize slots');
    }
  };

  const COLORS = ['#10b981', '#eab308', '#ef4444'];

  const pieData = [
    { name: 'Available', value: stats.empty },
    { name: 'Reserved', value: stats.reserved },
    { name: 'Occupied', value: stats.occupied },
  ];

  const occupancyTrend = [
    { time: '00:00', occupancy: 20 },
    { time: '04:00', occupancy: 15 },
    { time: '08:00', occupancy: 65 },
    { time: '12:00', occupancy: 80 },
    { time: '16:00', occupancy: 70 },
    { time: '20:00', occupancy: 45 },
  ];

  const revenueData = [
    { month: 'Jan', revenue: 4000 },
    { month: 'Feb', revenue: 3000 },
    { month: 'Mar', revenue: 5000 },
    { month: 'Apr', revenue: 4500 },
    { month: 'May', revenue: 6000 },
    { month: 'Jun', revenue: 5500 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      {/* Admin Header */}
      <div className="bg-black bg-opacity-50 backdrop-blur-md border-b border-purple-500">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white">Admin Control Panel</h1>
              <p className="text-purple-300 text-sm">System Management & Analytics</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-purple-900 bg-opacity-50 px-4 py-2 rounded-lg border border-purple-500">
                <div className="text-white text-sm font-semibold">{user?.name}</div>
                <div className="text-purple-300 text-xs">Administrator</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Tab Navigation */}
        <div className="flex space-x-2 mb-8 bg-black bg-opacity-30 rounded-xl p-2">
          {['overview', 'slots', 'analytics', 'settings'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-purple-900 hover:bg-opacity-30'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 shadow-2xl border border-blue-400">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-blue-100 text-sm">Total Capacity</p>
                    <p className="text-4xl font-bold text-white mt-2">{stats.total}</p>
                  </div>
                  <div className="bg-blue-500 bg-opacity-30 p-3 rounded-lg">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                </div>
                <div className="flex items-center text-blue-200 text-sm">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  <span>100% Active</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-xl p-6 shadow-2xl border border-green-400">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-green-100 text-sm">Available</p>
                    <p className="text-4xl font-bold text-white mt-2">{stats.empty}</p>
                  </div>
                  <div className="bg-green-500 bg-opacity-30 p-3 rounded-lg">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="flex items-center text-green-200 text-sm">
                  <span>{((stats.empty / stats.total) * 100).toFixed(1)}% Available</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-yellow-600 to-yellow-700 rounded-xl p-6 shadow-2xl border border-yellow-400">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-yellow-100 text-sm">Reserved</p>
                    <p className="text-4xl font-bold text-white mt-2">{stats.reserved}</p>
                  </div>
                  <div className="bg-yellow-500 bg-opacity-30 p-3 rounded-lg">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="flex items-center text-yellow-200 text-sm">
                  <span>Active Bookings</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-xl p-6 shadow-2xl border border-red-400">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-red-100 text-sm">Occupied</p>
                    <p className="text-4xl font-bold text-white mt-2">{stats.occupied}</p>
                  </div>
                  <div className="bg-red-500 bg-opacity-30 p-3 rounded-lg">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                </div>
                <div className="flex items-center text-red-200 text-sm">
                  <span>{((stats.occupied / stats.total) * 100).toFixed(1)}% Full</span>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Occupancy Distribution */}
              <div className="bg-black bg-opacity-50 backdrop-blur-md rounded-xl p-6 border border-purple-500 shadow-2xl">
                <h3 className="text-xl font-bold text-white mb-4">Occupancy Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Occupancy Trend */}
              <div className="bg-black bg-opacity-50 backdrop-blur-md rounded-xl p-6 border border-purple-500 shadow-2xl">
                <h3 className="text-xl font-bold text-white mb-4">24h Occupancy Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={occupancyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                    <XAxis dataKey="time" stroke="#888" />
                    <YAxis stroke="#888" />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #6b21a8' }} />
                    <Legend />
                    <Line type="monotone" dataKey="occupancy" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Revenue Chart */}
            <div className="bg-black bg-opacity-50 backdrop-blur-md rounded-xl p-6 border border-purple-500 shadow-2xl">
              <h3 className="text-xl font-bold text-white mb-4">Monthly Revenue</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                  <XAxis dataKey="month" stroke="#888" />
                  <YAxis stroke="#888" />
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #6b21a8' }} />
                  <Legend />
                  <Bar dataKey="revenue" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* Slots Tab */}
        {activeTab === 'slots' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black bg-opacity-50 backdrop-blur-md rounded-xl p-6 border border-purple-500 shadow-2xl"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Parking Slots Management</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-purple-500">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-purple-300">Slot ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-purple-300">Location</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-purple-300">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-purple-300">Confidence</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-purple-300">Last Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {slots.map((slot, index) => (
                    <motion.tr
                      key={slot._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-gray-700 hover:bg-purple-900 hover:bg-opacity-20 transition"
                    >
                      <td className="px-6 py-4">
                        <span className="text-white font-semibold">{slot.slotId}</span>
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        {slot.location?.floor}, {slot.location?.zone}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          slot.status === 'empty' ? 'bg-green-500 text-white' :
                          slot.status === 'reserved' ? 'bg-yellow-500 text-white' :
                          'bg-red-500 text-white'
                        }`}>
                          {slot.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        {(slot.confidence * 100).toFixed(1)}%
                      </td>
                      <td className="px-6 py-4 text-gray-400 text-sm">
                        {new Date(slot.lastUpdated).toLocaleString()}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 gap-6"
          >
            <div className="bg-black bg-opacity-50 backdrop-blur-md rounded-xl p-6 border border-purple-500 shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-6">System Analytics</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-purple-900 bg-opacity-30 rounded-lg p-6">
                  <p className="text-purple-300 text-sm mb-2">Avg. Occupancy Rate</p>
                  <p className="text-4xl font-bold text-white">73.5%</p>
                  <p className="text-green-400 text-sm mt-2">↑ 5.2% from last week</p>
                </div>
                <div className="bg-purple-900 bg-opacity-30 rounded-lg p-6">
                  <p className="text-purple-300 text-sm mb-2">Peak Hours</p>
                  <p className="text-4xl font-bold text-white">12-2PM</p>
                  <p className="text-yellow-400 text-sm mt-2">Most busy period</p>
                </div>
                <div className="bg-purple-900 bg-opacity-30 rounded-lg p-6">
                  <p className="text-purple-300 text-sm mb-2">Total Bookings</p>
                  <p className="text-4xl font-bold text-white">1,247</p>
                  <p className="text-green-400 text-sm mt-2">This month</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black bg-opacity-50 backdrop-blur-md rounded-xl p-6 border border-purple-500 shadow-2xl"
          >
            <h2 className="text-2xl font-bold text-white mb-6">System Settings</h2>
            
            <div className="max-w-2xl">
              <div className="space-y-6">
                <div>
                  <label className="block text-purple-300 text-sm font-semibold mb-2">
                    Total Parking Slots
                  </label>
                  <input
                    type="number"
                    value={initForm.totalSlots}
                    onChange={(e) => setInitForm({...initForm, totalSlots: parseInt(e.target.value)})}
                    className="w-full bg-gray-900 border border-purple-500 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-purple-300 text-sm font-semibold mb-2">
                      Number of Floors
                    </label>
                    <input
                      type="number"
                      value={initForm.floors}
                      onChange={(e) => setInitForm({...initForm, floors: parseInt(e.target.value)})}
                      className="w-full bg-gray-900 border border-purple-500 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-purple-300 text-sm font-semibold mb-2">
                      Zones per Floor
                    </label>
                    <input
                      type="number"
                      value={initForm.zones}
                      onChange={(e) => setInitForm({...initForm, zones: parseInt(e.target.value)})}
                      className="w-full bg-gray-900 border border-purple-500 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <button
                  onClick={handleInitialize}
                  className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold py-3 px-6 rounded-lg transition-all shadow-lg"
                >
                  Initialize Parking System
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ProfessionalAdmin;
