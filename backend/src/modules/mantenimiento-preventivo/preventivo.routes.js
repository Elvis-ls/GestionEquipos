import { Router } from 'express';
import {
  getPreventivos,
  getPreventivoById,
  createPreventivo,
  updatePreventivo,
  deletePreventivo
} from './preventivo.controller.js';

const router = Router();

router.get('/', getPreventivos);
router.get('/:id', getPreventivoById);
router.post('/', createPreventivo);
router.put('/:id', updatePreventivo);
router.delete('/:id', deletePreventivo);

export default router;
