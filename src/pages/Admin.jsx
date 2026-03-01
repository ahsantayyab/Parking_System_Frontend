import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { slotsAPI } from '../services/api';

const Admin = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initLoading, setInitLoading] = useState(false);
  const [totalSlots, setTotalSlots] = useState(20);
  const [floors, setFloors] = useState(2);
  const [zones, setZones] = useState(2);
  
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchSlots();
  }, [isAdmin, navigate]);

  const fetchSlots = async () => {
    try {
      const response = await slotsAPI.getAll();
      setSlots(response.data);
    } catch (err) {
      console.error('Failed to fetch slots');
    } finally {
      setLoading(false);
    }
  };

  const handleInitializeSlots = async () => {
    if (!window.confirm(`This will create ${totalSlots} new slots. Continue?`)) {
      return;
    }

    setInitLoading(true);
    try {
      await slotsAPI.initialize({ totalSlots, floors, zones });
      alert('Slots initialized successfully!');
      fetchSlots();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to initialize slots');
    } finally {
      setInitLoading(false);
    }
  };

  const stats = {
    total: slots.length,
    empty: slots.filter(s => s.status === 'empty').length,
    occupied: slots.filter(s => s.status === 'occupied').length,
    reserved: slots.filter(s => s.status === 'reserved').length,
    occupancyRate: slots.length > 0 
      ? ((slots.filter(s => s.status !== 'empty').length / slots.length) * 100).toFixed(1)
      : 0,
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">Admin Dashboard</h1>
          <span className="bg-yellow-500 text-white px-4 py-2 rounded-lg font-semibold">
            Administrator
          </span>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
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
          <div className="bg-blue-500 rounded-lg shadow-lg p-6 text-white">
            <div className="text-blue-100 text-sm">Occupancy</div>
            <div className="text-3xl font-bold">{stats.occupancyRate}%</div>
          </div>
        </div>

        {/* Initialize Slots Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Initialize Parking Slots</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Slots
              </label>
              <input
                type="number"
                value={totalSlots}
                onChange={(e) => setTotalSlots(parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                min="1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Floors
              </label>
              <input
                type="number"
                value={floors}
                onChange={(e) => setFloors(parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                min="1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Zones per Floor
              </label>
              <input
                type="number"
                value={zones}
                onChange={(e) => setZones(parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                min="1"
              />
            </div>
          </div>

          <button
            onClick={handleInitializeSlots}
            disabled={initLoading}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-blue-300"
          >
            {initLoading ? 'Initializing...' : 'Initialize Slots'}
          </button>
        </div>

        {/* Slots Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-4 bg-gray-50 border-b">
            <h2 className="text-xl font-bold text-gray-800">All Parking Slots</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                    Slot ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                    Last Updated
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {slots.map((slot) => (
                  <tr key={slot._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap font-semibold">
                      {slot.slotId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {slot.location?.floor}, {slot.location?.zone}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          slot.status === 'empty'
                            ? 'bg-green-100 text-green-800'
                            : slot.status === 'reserved'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {slot.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(slot.lastUpdated).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
