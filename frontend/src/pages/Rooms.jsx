import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { roomsAPI } from '../utils/api';

const ROOM_ICONS = ['📦', '🏠', '🛒', '🧹', '🍳', '🛏️', '🚗', '📚', '🎮', '👕', '💊', '🔧', '🪴', '🎨', '🎵', '🏋️'];

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [roomName, setRoomName] = useState('');
  const [roomIcon, setRoomIcon] = useState('📦');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await roomsAPI.getAll();
      setRooms(res.data);
    } catch (error) {
      console.error('Failed to fetch rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!roomName.trim()) {
      setError('Room name is required');
      return;
    }

    try {
      if (editingRoom) {
        await roomsAPI.update(editingRoom._id, { name: roomName.trim(), icon: roomIcon });
      } else {
        await roomsAPI.create({ name: roomName.trim(), icon: roomIcon });
      }
      
      setShowModal(false);
      setRoomName('');
      setRoomIcon('📦');
      setEditingRoom(null);
      fetchRooms();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save room');
    }
  };

  const handleEdit = (room) => {
    setEditingRoom(room);
    setRoomName(room.name);
    setRoomIcon(room.icon);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    try {
      await roomsAPI.delete(id);
      setDeleteConfirm(null);
      fetchRooms();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete room');
    }
  };

  const openAddModal = () => {
    setEditingRoom(null);
    setRoomName('');
    setRoomIcon('📦');
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-secondary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-primary">🏠 Rooms</h1>
          <p className="text-slate-500 mt-1">Organize your inventory by location</p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-secondary hover:bg-blue-600 text-white font-medium rounded-lg transition-all"
        >
          <span>➕</span>
          <span>Add Room</span>
        </button>
      </div>

      {/* Rooms Grid */}
      {rooms.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <div className="text-5xl mb-4">🏠</div>
          <h3 className="text-lg font-semibold text-primary mb-2">No rooms yet</h3>
          <p className="text-slate-500 mb-4">Create rooms to organize your inventory</p>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-white rounded-lg"
          >
            <span>➕</span> Create First Room
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {rooms.map((room, index) => (
            <div
              key={room._id}
              className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:border-secondary transition-all hover:shadow-md animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <Link to={`/items?roomId=${room._id}`} className="block">
                <div className="text-4xl mb-3 text-center">{room.icon}</div>
                <h3 className="font-semibold text-primary text-center truncate">{room.name}</h3>
                <p className="text-sm text-slate-500 text-center mt-1">
                  {room.itemCount} {room.itemCount === 1 ? 'item' : 'items'}
                </p>
              </Link>
              
              <div className="flex justify-center gap-2 mt-4 pt-4 border-t border-slate-100">
                <button
                  onClick={() => handleEdit(room)}
                  className="p-2 text-slate-500 hover:text-secondary hover:bg-slate-50 rounded-lg transition-colors"
                  title="Edit"
                >
                  ✏️
                </button>
                <button
                  onClick={() => setDeleteConfirm(room)}
                  className="p-2 text-slate-500 hover:text-danger hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-slide-up">
            <h2 className="text-xl font-bold text-primary mb-4">
              {editingRoom ? 'Edit Room' : 'Add New Room'}
            </h2>
            
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Room Name
                </label>
                <input
                  type="text"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                  placeholder="e.g., Kitchen, Garage, Office"
                  autoFocus
                />
              </div>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Icon
                </label>
                <div className="grid grid-cols-8 gap-2 max-h-40 overflow-y-auto p-2 border border-slate-200 rounded-lg">
                  {ROOM_ICONS.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setRoomIcon(icon)}
                      className={`p-2 text-xl rounded-lg transition-colors ${
                        roomIcon === icon 
                          ? 'bg-secondary text-white' 
                          : 'hover:bg-slate-100'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 px-4 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 bg-secondary hover:bg-blue-600 text-white font-medium rounded-lg transition-colors"
                >
                  {editingRoom ? 'Save Changes' : 'Add Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 animate-slide-up">
            <div className="text-center mb-4">
              <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center text-3xl">
                ⚠️
              </div>
              <h2 className="text-xl font-bold text-primary">Delete Room?</h2>
              <p className="text-slate-500 mt-2">
                Are you sure you want to delete "{deleteConfirm.name}"? 
                Items in this room will be moved to "Unassigned".
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-3 px-4 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm._id)}
                className="flex-1 py-3 px-4 bg-danger hover:bg-red-600 text-white font-medium rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}