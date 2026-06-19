import express from 'express';
import { bookAppointment, getAppointments, updateAppointment, deleteAppointment, getAdminAnalytics } from '../controllers/appointmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, bookAppointment);
router.get('/', protect, getAppointments);
router.get('/analytics', protect, authorize('ADMIN'), getAdminAnalytics);
router.put('/:id', protect, updateAppointment);
router.delete('/:id', protect, deleteAppointment);

export default router;
