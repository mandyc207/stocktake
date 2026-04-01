import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { itemsAPI, roomsAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [recentItems, setRecentItems] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, itemsRes, roomsRes] = await Promise.all([
        itemsAPI.getStats(),
        itemsAPI.getAll({ lowStock: 'true' }),
        roomsAPI.getAll()
      ]);
      
      setStats(statsRes.data);
      setLowStockItems(itemsRes.data.slice(0, 5));
      setRooms(roomsRes.data);
      
      // Get recent items
      const allItems = await itemsAPI.getAll();
      setRecentItems(allItems.data.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-secondary border-t-transparent"></div>
      </div>
    );
  }

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-primary">
            {greeting()}, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-slate-500 mt-1">Here's your inventory overview</p>
        </div>
        <Link
          to="/items/add"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-secondary hover:bg-blue-600 text-white font-medium rounded-lg transition-all"
        >
          <span>➕</span>
          <span className="hidden sm:inline">Add Item</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center text-2xl">
              📦
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Items</p>
              <p className="text-2xl font-bold text-primary">{stats?.totalItems || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center text-2xl">
              📊
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Quantity</p>
              <p className="text-2xl font-bold text-primary">{stats?.totalQuantity || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center text-2xl">
              ⚠️
            </div>
            <div>
              <p className="text-sm text-slate-500">Low Stock</p>
              <p className="text-2xl font-bold text-warning">{stats?.lowStockItems || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center text-2xl">
              🏠
            </div>
            <div>
              <p className="text-sm text-slate-500">Rooms</p>
              <p className="text-2xl font-bold text-primary">{rooms.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          to="/scanner"
          className="bg-gradient-to-br from-secondary to-blue-600 text-white p-4 rounded-xl hover:shadow-lg transition-shadow"
        >
          <div className="text-3xl mb-2">📷</div>
          <p className="font-semibold">Scan Barcode</p>
        </Link>
        <Link
          to="/rooms"
          className="bg-white p-4 rounded-xl border border-slate-200 hover:border-secondary transition-colors"
        >
          <div className="text-3xl mb-2">🏠</div>
          <p className="font-semibold text-primary">Manage Rooms</p>
        </Link>
        <Link
          to="/items?lowStock=true"
          className="bg-white p-4 rounded-xl border border-slate-200 hover:border-warning transition-colors"
        >
          <div className="text-3xl mb-2">⚠️</div>
          <p className="font-semibold text-primary">Low Stock Items</p>
        </Link>
        <Link
          to="/items"
          className="bg-white p-4 rounded-xl border border-slate-200 hover:border-secondary transition-colors"
        >
          <div className="text-3xl mb-2">📋</div>
          <p className="font-semibold text-primary">View All Items</p>
        </Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Low Stock Alerts */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-primary flex items-center gap-2">
              <span className="text-warning">⚠️</span> Low Stock Alerts
            </h2>
            <Link to="/items?lowStock=true" className="text-sm text-secondary hover:underline">
              View All
            </Link>
          </div>
          <div className="p-4">
            {lowStockItems.length === 0 ? (
              <p className="text-slate-500 text-center py-4">🎉 No low stock items!</p>
            ) : (
              <div className="space-y-3">
                {lowStockItems.map(item => (
                  <Link
                    key={item._id}
                    to={`/items/${item._id}`}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    {item.imageUrl ? (
                      <img 
                        src={item.imageUrl} 
                        alt={item.name} 
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-xl">
                        📦
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-primary truncate">{item.name}</p>
                      <p className="text-sm text-slate-500">
                        {item.quantity} / {item.minStock} min
                      </p>
                    </div>
                    <span className="px-2 py-1 bg-red-100 text-red-600 text-xs font-medium rounded">
                      Low
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Items */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-primary flex items-center gap-2">
              <span className="text-secondary">🕐</span> Recent Items
            </h2>
            <Link to="/items" className="text-sm text-secondary hover:underline">
              View All
            </Link>
          </div>
          <div className="p-4">
            {recentItems.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-slate-500 mb-3">No items yet. Start adding inventory!</p>
                <Link 
                  to="/items/add" 
                  className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-white rounded-lg"
                >
                  <span>➕</span> Add First Item
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentItems.map(item => (
                  <Link
                    key={item._id}
                    to={`/items/${item._id}`}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    {item.imageUrl ? (
                      <img 
                        src={item.imageUrl} 
                        alt={item.name} 
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-xl">
                        📦
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-primary truncate">{item.name}</p>
                      <p className="text-sm text-slate-500">
                        {item.roomId?.name || 'Unassigned'} • Qty: {item.quantity}
                      </p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded ${
                      item.quantity <= item.minStock 
                        ? 'bg-red-100 text-red-600' 
                        : item.quantity <= item.minStock * 1.5
                          ? 'bg-amber-100 text-amber-600'
                          : 'bg-emerald-100 text-emerald-600'
                    }`}>
                      {item.quantity}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rooms Overview */}
      {rooms.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-primary flex items-center gap-2">
              <span className="text-accent">🏠</span> Your Rooms
            </h2>
            <Link to="/rooms" className="text-sm text-secondary hover:underline">
              Manage Rooms
            </Link>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {rooms.slice(0, 6).map(room => (
                <Link
                  key={room._id}
                  to={`/items?roomId=${room._id}`}
                  className="p-3 rounded-lg border border-slate-200 hover:border-secondary transition-colors text-center"
                >
                  <div className="text-2xl mb-1">{room.icon}</div>
                  <p className="font-medium text-primary text-sm truncate">{room.name}</p>
                  <p className="text-xs text-slate-500">{room.itemCount} items</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}