import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../utils/AuthContext';
import { useNavigate } from 'react-router-dom';
import { slotsAPI } from '../services/api';
import io from 'socket.io-client';

const ProfessionalDashboard = () => {
  const [slots, setSlots] = useState([]);
  const [stats, setStats] = useState({ total: 0, empty: 0, occupied: 0, reserved: 0 });
  const [cameraFeed, setCameraFeed] = useState(null);
  const [detectionActive, setDetectionActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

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

  // Use useCallback to memoize stopCamera
  const stopCamera = useCallback(() => {
    if (cameraFeed) {
      cameraFeed.getTracks().forEach(track => track.stop());
      setCameraFeed(null);
      setDetectionActive(false);
    }
  }, [cameraFeed]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    fetchSlots();
    
    // Setup Socket.io for real-time updates
    socketRef.current = io('http://localhost:3001');
    
    socketRef.current.on('slotUpdate', (data) => {
      console.log('Real-time slot update:', data);
      fetchSlots();
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      stopCamera();
    };
  }, [isAuthenticated, navigate, stopCamera]); // Added stopCamera to dependencies

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 1280, height: 720 } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraFeed(stream);
        setDetectionActive(true);
      }
    } catch (err) {
      alert('Failed to access camera: ' + err.message);
    }
  };

  const captureAndDetect = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    // Convert canvas to blob and send to detection service
    canvas.toBlob(async (blob) => {
      const formData = new FormData();
      formData.append('image', blob, 'frame.jpg');
      
      try {
        const response = await fetch('http://localhost:5000/detect', {
          method: 'POST',
          body: formData
        });
        
        const data = await response.json();
        console.log('Detection result:', data);
        
        // Draw bounding boxes
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 3;
        ctx.font = '16px Arial';
        ctx.fillStyle = '#00ff00';
        
        if (data.detections) {
          data.detections.forEach(det => {
            const { x1, y1, x2, y2 } = det.bbox;
            ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
            ctx.fillText(
              `${det.class} ${(det.confidence * 100).toFixed(1)}%`,
              x1, y1 - 5
            );
          });
        }
      } catch (err) {
        console.error('Detection failed:', err);
      }
    }, 'image/jpeg');
  };

  useEffect(() => {
    let interval;
    if (detectionActive) {
      interval = setInterval(captureAndDetect, 2000); // Detect every 2 seconds
    }
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detectionActive]); // captureAndDetect doesn't need to be in deps as it uses refs

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      {/* Header */}
      <div className="bg-black bg-opacity-50 backdrop-blur-md border-b border-blue-500">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white">Smart Parking Management</h1>
              <p className="text-blue-300 text-sm">Real-time AI-Powered Detection System</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-white font-semibold">System Status</div>
                <div className="flex items-center space-x-2 text-green-400 text-sm">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span>LIVE</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Statistics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 shadow-2xl border border-blue-400"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Capacity</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.total}</p>
              </div>
              <div className="bg-blue-500 bg-opacity-30 p-3 rounded-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-green-600 to-green-700 rounded-xl p-6 shadow-2xl border border-green-400"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-green-100 text-sm font-medium">Available</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.empty}</p>
                <p className="text-green-200 text-xs mt-1">{((stats.empty / stats.total) * 100).toFixed(0)}% Free</p>
              </div>
              <div className="bg-green-500 bg-opacity-30 p-3 rounded-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-yellow-600 to-yellow-700 rounded-xl p-6 shadow-2xl border border-yellow-400"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-yellow-100 text-sm font-medium">Reserved</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.reserved}</p>
              </div>
              <div className="bg-yellow-500 bg-opacity-30 p-3 rounded-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-red-600 to-red-700 rounded-xl p-6 shadow-2xl border border-red-400"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-red-100 text-sm">Occupied</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.occupied}</p>
                <p className="text-red-200 text-xs mt-1">{((stats.occupied / stats.total) * 100).toFixed(0)}% Full</p>
              </div>
              <div className="bg-red-500 bg-opacity-30 p-3 rounded-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Camera Feed */}
          <div className="lg:col-span-2">
            <div className="bg-black bg-opacity-50 backdrop-blur-md rounded-xl p-6 border border-blue-500 shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-white">Live Camera Feed</h2>
                <div className="flex space-x-2">
                  {!cameraFeed ? (
                    <button
                      onClick={startCamera}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span>Start Camera</span>
                    </button>
                  ) : (
                    <button
                      onClick={stopCamera}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                      </svg>
                      <span>Stop Camera</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="relative bg-gray-900 rounded-lg overflow-hidden" style={{ height: '500px' }}>
                {cameraFeed ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    <canvas
                      ref={canvasRef}
                      className="absolute top-0 left-0 w-full h-full"
                    />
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
                      <p className="text-lg">Camera Inactive</p>
                      <p className="text-sm">Click "Start Camera" to begin detection</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Parking Grid Visualization */}
          <div className="lg:col-span-1">
            <div className="bg-black bg-opacity-50 backdrop-blur-md rounded-xl p-6 border border-blue-500 shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-4">Parking Layout</h2>
              
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {slots.map((slot) => (
                  <motion.div
                    key={slot._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`p-4 rounded-lg border-2 ${
                      slot.status === 'empty'
                        ? 'bg-green-900 bg-opacity-30 border-green-500'
                        : slot.status === 'reserved'
                        ? 'bg-yellow-900 bg-opacity-30 border-yellow-500'
                        : 'bg-red-900 bg-opacity-30 border-red-500'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-white font-bold text-lg">{slot.slotId}</p>
                        <p className="text-gray-300 text-sm">{slot.location?.floor}, {slot.location?.zone}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        slot.status === 'empty'
                          ? 'bg-green-500 text-white'
                          : slot.status === 'reserved'
                          ? 'bg-yellow-500 text-white'
                          : 'bg-red-500 text-white'
                      }`}>
                        {slot.status.toUpperCase()}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfessionalDashboard;
