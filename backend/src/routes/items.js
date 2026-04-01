import express from 'express';
import { 
  getItems, 
  getItem, 
  getItemByBarcode,
  createItem, 
  updateItem, 
  updateQuantity,
  deleteItem,
  getStats 
} from '../controllers/itemController.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(auth);

router.get('/stats', getStats);
router.get('/barcode/:code', getItemByBarcode);
router.get('/:id', getItem);
router.get('/', getItems);
router.post('/', createItem);
router.put('/:id', updateItem);
router.patch('/:id/quantity', updateQuantity);
router.delete('/:id', deleteItem);

export default router;