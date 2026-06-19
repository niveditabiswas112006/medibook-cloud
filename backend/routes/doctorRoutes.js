import express from 'express';
import { getDoctors, getDoctorById, createDoctor, updateDoctor, deleteDoctor } from '../controllers/doctorController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.post('/', protect, authorize('ADMIN'), createDoctor);
router.put('/:id', protect, updateDoctor);
router.delete('/:id', protect, authorize('ADMIN'), deleteDoctor);

export default router;
