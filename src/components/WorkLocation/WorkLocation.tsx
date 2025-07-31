import React, { useEffect, useState } from 'react';
import axiosInstance from '../../services/axiosInstance';
import { HiHome, HiOfficeBuilding, HiLocationMarker } from 'react-icons/hi';
import { MdBusiness } from 'react-icons/md';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface WorkLocation {
  id: number;
  name: string;
  address_id: [number, string];
  location_type: 'home' | 'office' | 'other';
}

const WorkLocation: React.FC = () => {
  const [workLocations, setWorkLocations] = useState<WorkLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingLocation, setEditingLocation] = useState<WorkLocation | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    fetchWorkLocations();
  }, []);

  const fetchWorkLocations = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.work.location', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.work.location',
          method: 'search_read',
          args: [
            [], 
            [
              "id",
              "name",
              "address_id",
              "location_type"
            ]
          ],
          kwargs: {
            order: "name asc"
          }
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }
      setWorkLocations(response.data.result);
    } catch (err: any) {
      setError('Failed to fetch work locations. ' + (err.message || ''));
    } finally {
      setLoading(false);
    }
  };

  const getLocationIcon = (locationType: string) => {
    switch (locationType) {
      case 'home':
        return <HiHome className="w-6 h-6 text-blue-600" />;
      case 'office':
        return <HiOfficeBuilding className="w-6 h-6 text-green-600" />;
      case 'other':
        return <HiLocationMarker className="w-6 h-6 text-purple-600" />;
      default:
        return <MdBusiness className="w-6 h-6 text-gray-600" />;
    }
  };

  const getLocationTypeLabel = (locationType: string) => {
    switch (locationType) {
      case 'home':
        return 'Home';
      case 'office':
        return 'Office';
      case 'other':
        return 'Other';
      default:
        return 'Unknown';
    }
  };

  const getLocationTypeColor = (locationType: string) => {
    switch (locationType) {
      case 'home':
        return 'bg-blue-50';
      case 'office':
        return 'bg-green-50';
      case 'other':
        return 'bg-purple-50';
      default:
        return 'bg-gray-50';
    }
  };

  const handleEdit = (location: WorkLocation) => {
    setEditingLocation(location);
    setShowEditModal(true);
  };

  const handleDelete = async (locationId: number) => {
    if (!window.confirm('Are you sure you want to delete this work location?')) {
      return;
    }

    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.work.location', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.work.location',
          method: 'unlink',
          args: [[locationId]],
          kwargs: {}
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      toast.success('Work location deleted successfully!');
      fetchWorkLocations(); // Refresh the list
    } catch (err: any) {
      toast.error('Failed to delete work location: ' + (err.message || ''));
    }
  };

  const handleSaveEdit = async (updatedLocation: WorkLocation) => {
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.work.location', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.work.location',
          method: 'write',
          args: [[updatedLocation.id], {
            name: updatedLocation.name,
            location_type: updatedLocation.location_type
          }],
          kwargs: {}
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      toast.success('Work location updated successfully!');
      setShowEditModal(false);
      setEditingLocation(null);
      fetchWorkLocations(); // Refresh the list
    } catch (err: any) {
      toast.error('Failed to update work location: ' + (err.message || ''));
    }
  };

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading work locations...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Work Locations</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {workLocations.map((location) => {
          const topHalfBgColor = getLocationTypeColor(location.location_type);
          return (
            <div
              key={location.id}
              className="relative rounded-xl shadow-sm border border-gray-200 flex flex-col hover:shadow-md transition-shadow duration-200 overflow-hidden"
              style={{ minHeight: '120px' }}
            >
              {/* Top half background */}
              <div
                className={`absolute top-0 left-0 w-full h-1/2 rounded-t-xl ${topHalfBgColor}`}
              ></div>

              {/* Content within the card */}
              <div className="relative p-5 z-10 flex-grow flex flex-col justify-between">
                {/* Location Name and Options */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    {getLocationIcon(location.location_type)}
                    <span className="text-lg font-semibold text-gray-800" title={location.name}>
                      {location.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleEdit(location)}
                      className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                      title="Edit"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(location.id)}
                      className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                      title="Delete"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Location Type and Address */}
                <div className="flex flex-wrap items-center gap-2 mt-auto">
                  <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full shadow-xs border border-gray-200 text-sm text-gray-700">
                    <span className={`w-2 h-2 rounded-full ${
                      location.location_type === 'home' ? 'bg-blue-500' :
                      location.location_type === 'office' ? 'bg-green-500' :
                      'bg-purple-500'
                    }`}></span>
                    <span>{getLocationTypeLabel(location.location_type)}</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full shadow-xs border border-gray-200 text-sm text-gray-700">
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>{Array.isArray(location.address_id) ? location.address_id[1] : 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Modal */}
      {showEditModal && editingLocation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Work Location</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const updatedLocation = {
                ...editingLocation,
                name: formData.get('name') as string,
                location_type: formData.get('location_type') as 'home' | 'office' | 'other'
              };
              handleSaveEdit(updatedLocation);
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location Name</label>
                  <input
                    type="text"
                    name="name"
                    defaultValue={editingLocation.name}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location Type</label>
                  <select
                    name="location_type"
                    defaultValue={editingLocation.location_type}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="home">Home</option>
                    <option value="office">Office</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingLocation(null);
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkLocation;
