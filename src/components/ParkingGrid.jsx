import React from 'react';

const ParkingGrid = ({ slots, onSlotClick }) => {
  const getSlotColor = (status) => {
    switch (status) {
      case 'empty':
        return 'bg-green-500 hover:bg-green-600';
      case 'occupied':
        return 'bg-red-500 cursor-not-allowed';
      case 'reserved':
        return 'bg-yellow-500 cursor-not-allowed';
      default:
        return 'bg-gray-300';
    }
  };

  const groupByFloor = (slots) => {
    return slots.reduce((acc, slot) => {
      const floor = slot.location?.floor || 'Unknown';
      if (!acc[floor]) acc[floor] = [];
      acc[floor].push(slot);
      return acc;
    }, {});
  };

  const groupedSlots = groupByFloor(slots);

  return (
    <div className="space-y-8">
      {Object.entries(groupedSlots).map(([floor, floorSlots]) => (
        <div key={floor} className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">{floor}</h2>
          
          <div className="grid grid-cols-5 gap-4">
            {floorSlots.map((slot) => (
              <div
                key={slot._id}
                onClick={() => slot.status === 'empty' && onSlotClick(slot)}
                className={`
                  ${getSlotColor(slot.status)}
                  rounded-lg p-4 text-white font-bold text-center
                  transition-all duration-200 transform hover:scale-105
                  ${slot.status === 'empty' ? 'cursor-pointer' : ''}
                `}
              >
                <div className="text-lg">{slot.slotId}</div>
                <div className="text-xs mt-1 capitalize">{slot.status}</div>
                {slot.location?.zone && (
                  <div className="text-xs mt-1">{slot.location.zone}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Legend */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4">Legend</h3>
        <div className="flex space-x-6">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-green-500 rounded"></div>
            <span>Available</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-yellow-500 rounded"></div>
            <span>Reserved</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-red-500 rounded"></div>
            <span>Occupied</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParkingGrid;
