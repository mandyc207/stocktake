import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { itemsAPI, roomsAPI, uploadAPI } from '../utils/api';

export default function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [item, setItem] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    barcode: '',
    quantity: 0,
    roomId: '',
    category: '',
    minStock: 5,
    imageUrl: ''
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [itemRes, roomsRes] = await Promise.all([
        itemsAPI.getById(id),
        roomsAPI.getAll()
      ]);
      setItem(itemRes.data);
      setRooms(roomsRes.data);
      setFormData({
        name: itemRes.data.name,
        barcode: itemRes.data.barcode || '',
        quantity: itemRes.data.quantity,
        roomId: itemRes.data.roomId?._id || '',
        category: itemRes.data.category,
        minStock: itemRes.data.minStock,
        imageUrl: itemRes.data.imageUrl || ''
      });
      setImagePreview(itemRes.data.imageUrl);
    } catch (err) {
      console.error('Failed to fetch item:', err);
      navigate('/items');
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = async (action, value = 1) => {
    try {
      await itemsAPI.updateQuantity(id, { action, value });
      fetchData();
    } catch (err) {
      console.error('Failed to update quantity:', err);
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
    
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
    
    setUploading(true);
    try {
      const res = await uploadAPI.uploadImage(file);
      setFormData(prev => ({ ...prev, imageUrl: res.url }));
    } catch (err) {
      setError('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setError('');
    if (!formData.name.trim()) {
      setError('Item name is required');
      return;
    }

    setSaving(true);
    try {
      await itemsAPI.update(id, {
        ...formData,
        roomId: formData.roomId || null
      });
      setIsEditing(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await itemsAPI.delete(id);
      navigate('/items');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete item');
    }
  };

  const getStockStatus = () => {
    if (item.quantity === 0) return { status: 'out', label: 'Out of Stock', color: 'bg-red-100 text-red-600' };
    if (item.quantity <= item.minStock) return { status: 'low', label: 'Low Stock', color: 'bg-red-100 text-red-600' };
    if (item.quantity <= item.minStock * 1.5) return { status: 'warning', label: 'Warning', color: 'bg-amber-100 text-amber-600' };
    return { status: 'good', label: 'In Stock', color: 'bg-emerald-100 text-emerald-600' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-secondary border-t-transparent"></div>
      </div>
    );
  }

  const stockStatus = getStockStatus();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/items" className="p-2 hover:bg-slate-100 rounded-lg">
          <span className="text-2xl">←</span>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-primary">Item Details</h1>
        </div>
        <div className="flex gap-2">
          {!isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                ✏️ Edit
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
              >
                🗑️
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setImagePreview(item.imageUrl);
                  setFormData({
                    name: item.name,
                    barcode: item.barcode || '',
                    quantity: item.quantity,
                    roomId: item.roomId?._id || '',
                    category: item.category,
                    minStock: item.minStock,
                    imageUrl: item.imageUrl || ''
                  });
                }}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 bg-secondary text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-all"
              >
                {saving ? '...' : 'Save'}
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
          {error}
        </div>
      )}

      {isEditing ? (
        // Edit Mode
        <div className="space-y-6">
          {/* Image */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <h2 className="font-semibold text-primary mb-4">Item Photo</h2>
            <div 
              className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-secondary transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
              ) : (
                <div>
                  <div className="text-5xl mb-3">📷</div>
                  <p className="text-slate-600">Click to upload</p>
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
          </div>

          {/* Form */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Barcode</label>
              <input
                type="text"
                name="barcode"
                value={formData.barcode}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Min Stock</label>
              <input
                type="number"
                name="minStock"
                value={formData.minStock}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Room</label>
              <select
                name="roomId"
                value={formData.roomId}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary outline-none bg-white"
              >
                <option value="">Unassigned</option>
                {rooms.map(room => (
                  <option key={room._id} value={room._id}>{room.icon} {room.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      ) : (
        // View Mode
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Image & Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="h-64 bg-slate-100">
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-8xl">📦</div>
              )}
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${stockStatus.color}`}>
                  {stockStatus.label}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-primary mb-2">{item.name}</h2>
              {item.barcode && <p className="text-slate-500">📋 {item.barcode}</p>}
              <p className="text-slate-500">📂 {item.category}</p>
            </div>
          </div>

          {/* Quantity & Details */}
          <div className="space-y-6">
            {/* Quantity Card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-semibold text-primary mb-4">Quantity</h3>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => handleQuantityChange('decrement')}
                  disabled={item.quantity === 0}
                  className="w-16 h-16 rounded-xl bg-red-100 text-red-600 font-bold text-2xl hover:bg-red-200 disabled:opacity-50 transition-colors"
                >
                  −
                </button>
                <div className="text-center">
                  <p className="text-5xl font-bold text-primary">{item.quantity}</p>
                  <p className="text-sm text-slate-500">min: {item.minStock}</p>
                </div>
                <button
                  onClick={() => handleQuantityChange('increment')}
                  className="w-16 h-16 rounded-xl bg-emerald-100 text-emerald-600 font-bold text-2xl hover:bg-emerald-200 transition-colors"
                >
                  +
                </button>
              </div>
              <div className="flex justify-center gap-2 mt-4">
                <button
                  onClick={() => handleQuantityChange('remove', 10)}
                  disabled={item.quantity === 0}
                  className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 disabled:opacity-50 text-sm font-medium"
                >
                  -10
                </button>
                <button
                  onClick={() => handleQuantityChange('add', 10)}
                  className="px-4 py-2 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-200 text-sm font-medium"
                >
                  +10
                </button>
              </div>
            </div>

            {/* Details Card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-semibold text-primary mb-4">Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-500">Room</span>
                  <span className="font-medium">
                    {item.roomId ? `${item.roomId.icon} ${item.roomId.name}` : '📦 Unassigned'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Category</span>
                  <span className="font-medium">{item.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Min Stock</span>
                  <span className="font-medium">{item.minStock}</span>
                </div>
                {item.barcode && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Barcode</span>
                    <span className="font-mono">{item.barcode}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Last Updated</span>
                  <span className="font-medium">{new Date(item.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 animate-slide-up">
            <div className="text-center mb-4">
              <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center text-3xl">
                ⚠️
              </div>
              <h2 className="text-xl font-bold text-primary">Delete Item?</h2>
              <p className="text-slate-500 mt-2">
                Are you sure you want to delete "{item.name}"? This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 px-4 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-3 px-4 bg-danger hover:bg-red-600 text-white font-medium rounded-lg"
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