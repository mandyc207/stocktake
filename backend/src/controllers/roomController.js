import Room from '../models/Room.js';
import Item from '../models/Item.js';

// Get all rooms for user
export const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ userId: req.user._id }).sort({ createdAt: -1 });
    
    // Add item count to each room
    const roomsWithCount = await Promise.all(
      rooms.map(async (room) => {
        const itemCount = await Item.countDocuments({ roomId: room._id, userId: req.user._id });
        return {
          ...room.toObject(),
          itemCount
        };
      })
    );

    res.json(roomsWithCount);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new room
export const createRoom = async (req, res) => {
  try {
    const { name, icon } = req.body;

    // Check if room name already exists for this user
    const existingRoom = await Room.findOne({ userId: req.user._id, name });
    if (existingRoom) {
      return res.status(400).json({ message: 'Room with this name already exists' });
    }

    const room = new Room({
      userId: req.user._id,
      name,
      icon: icon || '📦'
    });

    await room.save();
    res.status(201).json({ ...room.toObject(), itemCount: 0 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update room
export const updateRoom = async (req, res) => {
  try {
    const { name, icon } = req.body;
    const { id } = req.params;

    const room = await Room.findOne({ _id: id, userId: req.user._id });
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Check if new name already exists (excluding current room)
    if (name && name !== room.name) {
      const existingRoom = await Room.findOne({ userId: req.user._id, name, _id: { $ne: id } });
      if (existingRoom) {
        return res.status(400).json({ message: 'Room with this name already exists' });
      }
      room.name = name;
    }

    if (icon) room.icon = icon;
    await room.save();

    const itemCount = await Item.countDocuments({ roomId: room._id, userId: req.user._id });
    res.json({ ...room.toObject(), itemCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete room
export const deleteRoom = async (req, res) => {
  try {
    const { id } = req.params;

    const room = await Room.findOne({ _id: id, userId: req.user._id });
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Move items to unassigned (roomId: null)
    await Item.updateMany(
      { roomId: id, userId: req.user._id },
      { $set: { roomId: null } }
    );

    await Room.findByIdAndDelete(id);
    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};