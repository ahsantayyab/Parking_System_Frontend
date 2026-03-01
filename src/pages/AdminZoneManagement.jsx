import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../utils/AuthContext';
import { useNavigate } from 'react-router-dom';
import { zonesAPI } from '../services/api';

const AdminZoneManagement = () => {
  const [zones, setZones] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showFloorModal, setShowFloorModal] = useState(false);
  const [selectedZone, setSelectedZone] = useState(null);
  const [loading, setLoading] = useState(true);

  const [zoneForm, setZoneForm] = useState({
    name: '',
    address: '',
    description: '',
    pricePerSlot: 100,
    totalFloors: 1
  });

  const [floorForm, setFloorForm] = useState({
    floor: 'G',
    slotsCount: 20
  });

  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchZones();
  }, [isAdmin, navigate]);

  const fetchZones = async () => {
    try {
      const response = await zonesAPI.getAllAdmin();
      setZones(response.data);
    } catch (err) {
      console.error('Failed to fetch zones');
    } finally {
      setLoading(false);
    }
  };

  const handleAddZone = async (e) => {
    e.preventDefault();
    try {
      await zonesAPI.create(zoneForm);
      alert('Zone created successfully!');
      setShowAddModal(false);
      setZoneForm({
        name: '',
        address: '',
        description: '',
        pricePerSlot: 100,
        totalFloors: 1
      });
      fetchZones();
    } catch (err) {
      alert('Failed to create zone: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleAddFloor = async (e) => {
    e.preventDefault();
    try {
      await zonesAPI.addFloor(selectedZone._id, floorForm);
      alert('Floor added successfully!');
      setShowFloorModal(false);
      setFloorForm({ floor: 'G', slotsCount: 20 });
      fetchZones();
    } catch (err) {
      alert('Failed to add floor: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDeleteZone = async (zoneId) => {
    if (!window.confirm('Are you sure? This will delete all slots in this zone!')) {
      return;
    }

    try {
      await zonesAPI.delete(zoneId);
      alert('Zone deleted successfully!');
      fetchZones();
    } catch (err) {
      alert('Failed to delete zone');
    }
  };

  const floorOptions = [
    { value: 'B3', label: 'Basement 3' },
    { value: 'B2', label: 'Basement 2' },
    { value: 'B1', label: 'Basement 1' },
    { value: 'G', label: 'Ground Floor' },
    { value: 'F1', label: 'Floor 1' },
    { value: 'F2', label: 'Floor 2' },
    { value: 'F3', label: 'Floor 3' },
    { value: 'F4', label: 'Floor 4' },
    { value: 'F5', label: 'Floor 5' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 py-8">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Zone Management</h1>
              <p className="text-purple-300">Manage parking zones and floors</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg hover:shadow-green-500/50 transition-all flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Add New Zone</span>
            </button>
          </div>
        </motion.div>

        {/* Zones Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {zones.map((zone, index) => (
            <motion.div
              key={zone._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-black bg-opacity-50 backdrop-blur-md rounded-2xl overflow-hidden border border-purple-500 shadow-2xl"
            >
              <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-6">
                <h3 className="text-2xl font-bold text-white mb-2">{zone.name}</h3>
                <p className="text-purple-100 text-sm">{zone.address}</p>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-purple-900 bg-opacity-30 rounded-lg p-3">
                    <div className="text-purple-300 text-xs">Total Slots</div>
                    <div className="text-2xl font-bold text-white">{zone.totalSlots}</div>
                  </div>
                  <div className="bg-blue-900 bg-opacity-30 rounded-lg p-3">
                    <div className="text-blue-300 text-xs">Price</div>
                    <div className="text-2xl font-bold text-white">PKR {zone.pricePerSlot}</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={() => {
                      setSelectedZone(zone);
                      setShowFloorModal(true);
                    }}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 rounded-lg font-semibold transition-all flex items-center justify-center space-x-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Add Floor</span>
                  </button>

                  <button
                    onClick={() => navigate(`/zone/${zone._id}`)}
                    className="w-full bg-purple-700 hover:bg-purple-800 text-white py-3 rounded-lg font-semibold transition-all"
                  >
                    View Details
                  </button>

                  <button
                    onClick={() => handleDeleteZone(zone._id)}
                    className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition-all"
                  >
                    Delete Zone
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {zones.length === 0 && !loading && (
          <div className="text-center py-20">
            <p className="text-gray-400 text-xl">No zones created yet.</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-4 text-purple-400 hover:text-purple-300"
            >
              Create your first zone
            </button>
          </div>
        )}

        {/* Add Zone Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 max-w-2xl w-full border border-purple-500 shadow-2xl"
            >
              <h2 className="text-3xl font-bold text-white mb-6">Add New Parking Zone</h2>
              
              <form onSubmit={handleAddZone} className="space-y-6">
                <div>
                  <label className="block text-purple-300 text-sm font-semibold mb-2">
                    Zone Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={zoneForm.name}
                    onChange={(e) => setZoneForm({...zoneForm, name: e.target.value})}
                    placeholder="e.g., Centaurus Mall, Giga Mall"
                    className="w-full bg-gray-800 border border-purple-500 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-purple-300 text-sm font-semibold mb-2">
                    Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={zoneForm.address}
                    onChange={(e) => setZoneForm({...zoneForm, address: e.target.value})}
                    placeholder="e.g., F-8 Markaz, Islamabad"
                    className="w-full bg-gray-800 border border-purple-500 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-purple-300 text-sm font-semibold mb-2">
                    Description
                  </label>
                  <textarea
                    value={zoneForm.description}
                    onChange={(e) => setZoneForm({...zoneForm, description: e.target.value})}
                    placeholder="Brief description of the parking facility"
                    rows="3"
                    className="w-full bg-gray-800 border border-purple-500 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-purple-300 text-sm font-semibold mb-2">
                      Price per Slot (PKR)
                    </label>
                    <input
                      type="number"
                      required
                      min="50"
                      value={zoneForm.pricePerSlot}
                      onChange={(e) => setZoneForm({...zoneForm, pricePerSlot: parseInt(e.target.value)})}
                      className="w-full bg-gray-800 border border-purple-500 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-purple-300 text-sm font-semibold mb-2">
                      Total Floors
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="10"
                      value={zoneForm.totalFloors}
                      onChange={(e) => setZoneForm({...zoneForm, totalFloors: parseInt(e.target.value)})}
                      className="w-full bg-gray-800 border border-purple-500 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-3 rounded-lg font-semibold transition-all"
                  >
                    Create Zone
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Add Floor Modal */}
        {showFloorModal && selectedZone && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 max-w-lg w-full border border-purple-500 shadow-2xl"
            >
              <h2 className="text-3xl font-bold text-white mb-2">Add Floor to {selectedZone.name}</h2>
              <p className="text-gray-400 mb-6">Configure the floor details</p>
              
              <form onSubmit={handleAddFloor} className="space-y-6">
                <div>
                  <label className="block text-purple-300 text-sm font-semibold mb-2">
                    Floor *
                  </label>
                  <select
                    required
                    value={floorForm.floor}
                    onChange={(e) => setFloorForm({...floorForm, floor: e.target.value})}
                    className="w-full bg-gray-800 border border-purple-500 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500"
                  >
                    {floorOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-purple-300 text-sm font-semibold mb-2">
                    Number of Slots *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="200"
                    value={floorForm.slotsCount}
                    onChange={(e) => setFloorForm({...floorForm, slotsCount: parseInt(e.target.value)})}
                    className="w-full bg-gray-800 border border-purple-500 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500"
                  />
                  <p className="text-gray-500 text-xs mt-1">
                    Slots will be numbered 1 to {floorForm.slotsCount}
                  </p>
                </div>

                <div className="bg-blue-900 bg-opacity-30 rounded-lg p-4">
                  <div className="text-blue-300 text-sm mb-1">Preview</div>
                  <div className="text-white font-semibold">
                    {selectedZone.name}-{floorForm.floor}-1 to {selectedZone.name}-{floorForm.floor}-{floorForm.slotsCount}
                  </div>
                </div>

                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 rounded-lg font-semibold transition-all"
                  >
                    Add Floor
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowFloorModal(false);
                      setSelectedZone(null);
                    }}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminZoneManagement;
