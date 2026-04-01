import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { itemsAPI, roomsAPI, uploadAPI } from '../utils/api';

export default function AddItem() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    name: '',
    barcode: searchParams.get('barcode') || '',
    quantity: 0,
    roomId: '',
    category: 'Uncategorized',
    minStock: 5,
    imageUrl: ''
  });
  
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await roomsAPI.getAll();
      setRooms(res.data);
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 0 : value
    }));
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
    
    // Upload to server
    setUploading(true);
    try {
      const res = await uploadAPI.uploadImage(file);
      setFormData(prev => ({ ...prev, imageUrl: res.url }));
    } catch (err) {
      setError('Failed to upload image');
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Item name is required');
      return;
    }

    setLoading(true);
    
    try {
      await itemsAPI.create({
        ...formData,
        roomId: formData.roomId || null
      });
      navigate('/items');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create item');
    } finally {
      setLoading(false);
    }
  };

  const handleBarcodeScan = (code) => {
    setFormData(prev => ({ ...prev, barcode: code }));
    setShowScanner(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/items" className="p-2 hover:bg-slate-100 rounded-lg">
          <span className="text-2xl">←</span>
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-primary">➕ Add New Item</h1>
          <p className="text-slate-500 mt-1">Add item to your inventory</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h2 className="font-semibold text-primary mb-4">Item Photo</h2>
          
          <div 
            className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-secondary transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            {imagePreview || formData.imageUrl ? (
              <div className="relative inline-block">
                <img 
                  src={imagePreview || formData.imageUrl} 
                  alt="Preview" 
                  className="max-h-48 rounded-lg"
                />
                <p className="text-sm text-slate-500 mt-2">Click to change photo</p>
              </div>
            ) : (
              <div>
                <div className="text-5xl mb-3">📷</div>
                <p className="text-slate-600 font-medium">Click to upload photo</p>
                <p className="text-sm text-slate-500 mt-1">or take a photo with camera</p>
              </div>
            )}
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageSelect}
            className="hidden"
          />
          
          {uploading && (
            <div className="mt-4 flex items-center justify-center gap-2 text-slate-500">
              <span className="w-5 h-5 border-2 border-slate-300 border-t-secondary rounded-full animate-spin"></span>
              Uploading...
            </div>
          )}
        </div>

        {/* Basic Info */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h2 className="font-semibold text-primary mb-4">Basic Information</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Item Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                placeholder="Enter item name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Barcode
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  name="barcode"
                  value={formData.barcode}
                  onChange={handleChange}
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                  placeholder="Enter or scan barcode"
                />
                <button
                  type="button"
                  onClick={() => navigate('/scanner')}
                  className="px-4 py-3 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  📷
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Category
              </label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                placeholder="e.g., Electronics, Food, Tools"
              />
            </div>
          </div>
        </div>

        {/* Quantity & Room */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h2 className="font-semibold text-primary mb-4">Quantity & Location</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Initial Quantity
              </label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, quantity: Math.max(0, prev.quantity - 1) }))}
                  className="w-12 h-12 rounded-lg bg-red-100 text-red-600 font-bold text-xl hover:bg-red-200 transition-colors"
                >
                  −
                </button>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  min="0"
                  className="w-24 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none text-center font-bold text-xl"
                />
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, quantity: prev.quantity + 1 }))}
                  className="w-12 h-12 rounded-lg bg-emerald-100 text-emerald-600 font-bold text-xl hover:bg-emerald-200 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Minimum Stock Level
              </label>
              <input
                type="number"
                name="minStock"
                value={formData.minStock}
                onChange={handleChange}
                min="0"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                placeholder="Alert when below this amount"
              />
              <p className="text-sm text-slate-500 mt-1">You'll see a warning when quantity falls below this</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Room
              </label>
              <select
                name="roomId"
                value={formData.roomId}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none bg-white"
              >
                <option value="">No Room (Unassigned)</option>
                {rooms.map(room => (
                  <option key={room._id} value={room._id}>
                    {room.icon} {room.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate('/items')}
            className="flex-1 py-3 px-4 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || uploading}
            className="flex-1 py-3 px-4 bg-secondary hover:bg-blue-600 text-white font-medium rounded-lg disabled:opacity-50 transition-all"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Saving...
              </span>
            ) : (
              'Save Item'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}