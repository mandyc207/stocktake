import express from 'express';
import { 
  getRooms, 
  createRoom, 
  updateRoom, 
  deleteRoom 
} from '../controllers/roomController.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(auth);

router.get('/', getRooms);
router.post('/', createRoom);
router.put('/:id', updateRoom);
router.delete('/:id', deleteRoom);

export default router;