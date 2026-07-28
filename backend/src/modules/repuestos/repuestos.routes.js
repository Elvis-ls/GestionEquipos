import { Router } from 'express';
import {
  getRepuestos,
  getRepuestoById,
  createRepuesto,
  updateRepuesto,
  deleteRepuesto
} from './repuestos.controller.js';

const router = Router();

router.get('/', getRepuestos);
router.get('/:id', getRepuestoById);
router.post('/', createRepuesto);
router.put('/:id', updateRepuesto);
router.delete('/:id', deleteRepuesto);

export default router;
