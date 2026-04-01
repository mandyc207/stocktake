import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { itemsAPI, roomsAPI } from '../utils/api';

export default function Items() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const selectedRoomId = searchParams.get('roomId') || '';
  const showLowStock = searchParams.get('lowStock') === 'true';

  useEffect(() => {
    fetchData();
  }, [selectedRoomId, showLowStock]);

  const fetchData = async () => {
    try {
      const [itemsRes, roomsRes] = await Promise.all([
        itemsAPI.getAll({ 
          roomId: selectedRoomId,
          lowStock: showLowStock ? 'true' : undefined
        }),
        roomsAPI.getAll()
      ]);
      setItems(itemsRes.data);
      setRooms(roomsRes.data);
    } catch (error) {
      console.error('Failed to fetch items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = async (itemId, action, value = 1) => {
    try {
      await itemsAPI.updateQuantity(itemId, { action, value });
      fetchData();
    } catch (error) {
      console.error('Failed to update quantity:', error);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const res = await itemsAPI.getAll({ search: searchQuery });
      setItems(res.data);
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  const filterByRoom = (roomId) => {
    if (roomId === selectedRoomId) {
      setSearchParams({});
    } else {
      setSearchParams({ roomId });
    }
  };

  const getStockStatus = (item) => {
    if (item.quantity === 0) return 'out';
    if (item.quantity <= item.minStock) return 'low';
    if (item.quantity <= item.minStock * 1.5) return 'warning';
    return 'good';
  };

  const filteredItems = searchQuery 
    ? items.filter(item => 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.barcode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : items;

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
          <h1 className="text-2xl sm:text-3xl font-bold text-primary">📦 Inventory</h1>
          <p className="text-slate-500 mt-1">{filteredItems.length} items</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/scanner"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
          >
            <span>📷</span>
            <span className="hidden sm:inline">Scan</span>
          </Link>
          <Link
            to="/items/add"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-secondary hover:bg-blue-600 text-white font-medium rounded-lg transition-all"
          >
            <span>➕</span>
            <span>Add Item</span>
          </Link>
        </div>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search items by name, barcode, or category..."
          className="w-full px-4 py-3 pl-12 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
        />
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
      </form>

      {/* Room Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSearchParams({})}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            !selectedRoomId && !showLowStock
              ? 'bg-secondary text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:border-secondary'
          }`}
        >
          All Items
        </button>
        <button
          onClick={() => setSearchParams({ lowStock: 'true' })}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            showLowStock
              ? 'bg-warning text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:border-warning'
          }`}
        >
          ⚠️ Low Stock
        </button>
        {rooms.map(room => (
          <button
            key={room._id}
            onClick={() => filterByRoom(room._id)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedRoomId === room._id
                ? 'bg-secondary text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-secondary'
            }`}
          >
            {room.icon} {room.name}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <div className="text-5xl mb-4">📦</div>
          <h3 className="text-lg font-semibold text-primary mb-2">No items found</h3>
          <p className="text-slate-500 mb-4">
            {searchQuery ? 'Try a different search term' : 'Start adding inventory to track your stock'}
          </p>
          <Link 
            to="/items/add" 
            className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-white rounded-lg"
          >
            <span>➕</span> Add First Item
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item, index) => {
            const status = getStockStatus(item);
            return (
              <div
                key={item._id}
                className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow animate-slide-up"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                {/* Item Image */}
                <Link to={`/items/${item._id}`} className="block">
                  <div className="h-40 bg-slate-100 relative">
                    {item.imageUrl ? (
                      <img 
                        src={item.imageUrl} 
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-6xl">
                        📦
                      </div>
                    )}
                    {status === 'out' && (
                      <div className="absolute top-2 right-2 px-2 py-1 bg-red-500 text-white text-xs font-bold rounded">
                        OUT OF STOCK
                      </div>
                    )}
                  </div>
                </Link>

                {/* Item Details */}
                <div className="p-4">
                  <Link to={`/items/${item._id}`}>
                    <h3 className="font-semibold text-primary truncate">{item.name}</h3>
                  </Link>
                  {item.barcode && (
                    <p className="text-sm text-slate-500 mt-1">📋 {item.barcode}</p>
                  )}
                  <p className="text-sm text-slate-500">
                    {item.roomId ? `${item.roomId.icon} ${item.roomId.name}` : '📦 Unassigned'}
                  </p>

                  {/* Quantity Controls */}
                  <div className="flex items-center justify-between mt-4">
                    <div className={`px-2 py-1 rounded text-xs font-medium ${
                      status === 'out' ? 'bg-red-100 text-red-600' :
                      status === 'low' ? 'bg-red-100 text-red-600' :
                      status === 'warning' ? 'bg-amber-100 text-amber-600' :
                      'bg-emerald-100 text-emerald-600'
                    }`}>
                      {status === 'out' ? 'Out of Stock' :
                       status === 'low' ? 'Low Stock' :
                       status === 'warning' ? 'Warning' : 'In Stock'}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleQuantityChange(item._id, 'decrement')}
                        disabled={item.quantity === 0}
                        className="w-10 h-10 rounded-lg bg-red-100 text-red-600 font-bold text-xl hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        −
                      </button>
                      <span className="w-12 text-center font-bold text-lg text-primary">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(item._id, 'increment')}
                        className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 font-bold text-xl hover:bg-emerald-200 transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}