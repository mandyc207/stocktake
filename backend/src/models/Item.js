import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    default: null
  },
  barcode: {
    type: String,
    trim: true,
    default: null
  },
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
    maxlength: [100, 'Item name cannot exceed 100 characters']
  },
  quantity: {
    type: Number,
    required: true,
    default: 0,
    min: [0, 'Quantity cannot be negative']
  },
  imageUrl: {
    type: String,
    default: null
  },
  category: {
    type: String,
    trim: true,
    default: 'Uncategorized'
  },
  minStock: {
    type: Number,
    default: 5,
    min: [0, 'Minimum stock cannot be negative']
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
itemSchema.index({ userId: 1, barcode: 1 });
itemSchema.index({ userId: 1, roomId: 1 });
itemSchema.index({ userId: 1, name: 'text' });

const Item = mongoose.model('Item', itemSchema);

export default Item;