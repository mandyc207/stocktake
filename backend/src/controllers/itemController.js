import Item from '../models/Item.js';

// Get all items for user with optional filters
export const getItems = async (req, res) => {
  try {
    const { roomId, lowStock, search } = req.query;
    const query = { userId: req.user._id };

    if (roomId) {
      query.roomId = roomId === 'unassigned' ? null : roomId;
    }

    if (lowStock === 'true') {
      query.$expr = { $lte: ['$quantity', '$minStock'] };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { barcode: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    const items = await Item.find(query)
      .populate('roomId', 'name icon')
      .sort({ updatedAt: -1 });

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single item
export const getItem = async (req, res) => {
  try {
    const item = await Item.findOne({ _id: req.params.id, userId: req.user._id })
      .populate('roomId', 'name icon');

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get item by barcode
export const getItemByBarcode = async (req, res) => {
  try {
    const { code } = req.params;
    const item = await Item.findOne({ barcode: code, userId: req.user._id })
      .populate('roomId', 'name icon');

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new item
export const createItem = async (req, res) => {
  try {
    const { barcode, name, quantity, roomId, imageUrl, category, minStock } = req.body;

    // Check if item with same barcode exists for this user
    if (barcode) {
      const existingItem = await Item.findOne({ barcode, userId: req.user._id });
      if (existingItem) {
        return res.status(400).json({ message: 'Item with this barcode already exists' });
      }
    }

    const item = new Item({
      userId: req.user._id,
      barcode: barcode || null,
      name,
      quantity: quantity || 0,
      roomId: roomId || null,
      imageUrl: imageUrl || null,
      category: category || 'Uncategorized',
      minStock: minStock || 5
    });

    await item.save();
    
    const populatedItem = await Item.findById(item._id).populate('roomId', 'name icon');
    res.status(201).json(populatedItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update item
export const updateItem = async (req, res) => {
  try {
    const { barcode, name, quantity, roomId, imageUrl, category, minStock } = req.body;
    const { id } = req.params;

    const item = await Item.findOne({ _id: id, userId: req.user._id });
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Check if new barcode already exists (excluding current item)
    if (barcode && barcode !== item.barcode) {
      const existingItem = await Item.findOne({ 
        barcode, 
        userId: req.user._id, 
        _id: { $ne: id } 
      });
      if (existingItem) {
        return res.status(400).json({ message: 'Item with this barcode already exists' });
      }
      item.barcode = barcode;
    }

    if (name) item.name = name;
    if (quantity !== undefined) item.quantity = Math.max(0, quantity);
    if (roomId !== undefined) item.roomId = roomId === 'unassigned' ? null : roomId;
    if (imageUrl !== undefined) item.imageUrl = imageUrl;
    if (category) item.category = category;
    if (minStock !== undefined) item.minStock = minStock;

    await item.save();
    
    const populatedItem = await Item.findById(item._id).populate('roomId', 'name icon');
    res.json(populatedItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update item quantity
export const updateQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, value } = req.body;

    const item = await Item.findOne({ _id: id, userId: req.user._id });
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (action === 'increment') {
      item.quantity += 1;
    } else if (action === 'decrement') {
      item.quantity = Math.max(0, item.quantity - 1);
    } else if (action === 'set') {
      item.quantity = Math.max(0, value || 0);
    } else if (action === 'add') {
      item.quantity += Math.max(0, value || 0);
    } else if (action === 'remove') {
      item.quantity = Math.max(0, item.quantity - Math.max(0, value || 0));
    }

    await item.save();
    
    const populatedItem = await Item.findById(item._id).populate('roomId', 'name icon');
    res.json(populatedItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete item
export const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    const item = await Item.findOne({ _id: id, userId: req.user._id });
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    await Item.findByIdAndDelete(id);
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get statistics
export const getStats = async (req, res) => {
  try {
    const totalItems = await Item.countDocuments({ userId: req.user._id });
    const totalQuantity = await Item.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: null, total: { $sum: '$quantity' } } }
    ]);
    const lowStockItems = await Item.countDocuments({
      userId: req.user._id,
      $expr: { $lte: ['$quantity', '$minStock'] }
    });
    const totalRooms = await Item.distinct('roomId', { userId: req.user._id, roomId: { $ne: null } });

    res.json({
      totalItems,
      totalQuantity: totalQuantity[0]?.total || 0,
      lowStockItems,
      roomsWithItems: totalRooms.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};