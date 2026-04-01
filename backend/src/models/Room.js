import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Room name is required'],
    trim: true,
    maxlength: [50, 'Room name cannot exceed 50 characters']
  },
  icon: {
    type: String,
    default: '📦'
  }
}, {
  timestamps: true
});

// Index for efficient querying
roomSchema.index({ userId: 1, name: 1 });

const Room = mongoose.model('Room', roomSchema);

export default Room;