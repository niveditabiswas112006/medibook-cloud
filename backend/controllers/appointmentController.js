import pool from '../config/db.js';

// @desc    Book an appointment
// @route   POST /api/appointments
// @access  Private (Patient/Admin)
export const bookAppointment = async (req, res) => {
  const { doctorId, appointmentDate, appointmentTime } = req.body;

  if (!doctorId || !appointmentDate || !appointmentTime) {
    return res.status(400).json({ message: 'Please provide doctorId, appointmentDate, and appointmentTime' });
  }

  try {
    // If not Admin, patientId must be the logged-in user id
    let patientId = req.user.id;
    if (req.user.role === 'ADMIN' && req.body.patientId) {
      patientId = req.body.patientId;
    }

    // Verify doctor exists
    const docQuery = await pool.query('SELECT id FROM doctors WHERE id = $1', [doctorId]);
    if (docQuery.rows.length === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Check if slot is already booked (same doctor, date, time)
    const slotCheck = await pool.query(
      'SELECT id FROM appointments WHERE doctor_id = $1 AND appointment_date = $2 AND appointment_time = $3 AND status != $4',
      [doctorId, appointmentDate, appointmentTime, 'CANCELLED']
    );

    if (slotCheck.rows.length > 0) {
      return res.status(400).json({ message: 'This slot is already booked with this doctor' });
    }

    // Book appointment
    const insertQuery = `
      INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status)
      VALUES ($1, $2, $3, $4, 'PENDING')
      RETURNING *
    `;
    const result = await pool.query(insertQuery, [patientId, doctorId, appointmentDate, appointmentTime]);

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment: result.rows[0],
    });
  } catch (error) {
    console.error('Error booking appointment:', error);
    res.status(500).json({ message: 'Server error booking appointment', error: error.message });
  }
};

// @desc    Get all appointments (Role dependent)
// @route   GET /api/appointments
// @access  Private
export const getAppointments = async (req, res) => {
  try {
    let queryText = '';
    let queryParams = [];

    if (req.user.role === 'PATIENT') {
      queryText = `
        SELECT a.id as appointment_id, a.appointment_date, a.appointment_time, a.status, a.created_at,
               d.id as doctor_id, d.specialization, du.name as doctor_name, du.email as doctor_email
        FROM appointments a
        JOIN doctors d ON a.doctor_id = d.id
        JOIN users du ON d.user_id = du.id
        WHERE a.patient_id = $1
        ORDER BY a.appointment_date DESC, a.appointment_time DESC
      `;
      queryParams = [req.user.id];
    } else if (req.user.role === 'DOCTOR') {
      // Find doctor details first
      const docResult = await pool.query('SELECT id FROM doctors WHERE user_id = $1', [req.user.id]);
      if (docResult.rows.length === 0) {
        return res.status(404).json({ message: 'Doctor profile not found' });
      }
      const doctorId = docResult.rows[0].id;

      queryText = `
        SELECT a.id as appointment_id, a.appointment_date, a.appointment_time, a.status, a.created_at,
               u.name as patient_name, u.email as patient_email
        FROM appointments a
        JOIN users u ON a.patient_id = u.id
        WHERE a.doctor_id = $1
        ORDER BY a.appointment_date DESC, a.appointment_time DESC
      `;
      queryParams = [doctorId];
    } else if (req.user.role === 'ADMIN') {
      queryText = `
        SELECT a.id as appointment_id, a.appointment_date, a.appointment_time, a.status, a.created_at,
               u.name as patient_name, u.email as patient_email, u.id as patient_id,
               d.id as doctor_id, d.specialization, du.name as doctor_name, du.email as doctor_email
        FROM appointments a
        JOIN users u ON a.patient_id = u.id
        JOIN doctors d ON a.doctor_id = d.id
        JOIN users du ON d.user_id = du.id
        ORDER BY a.appointment_date DESC, a.appointment_time DESC
      `;
    }

    const result = await pool.query(queryText, queryParams);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ message: 'Server error fetching appointments' });
  }
};

// @desc    Update appointment details or status
// @route   PUT /api/appointments/:id
// @access  Private
export const updateAppointment = async (req, res) => {
  const { id } = req.params;
  const { status, appointmentDate, appointmentTime } = req.body;

  try {
    // Fetch current appointment details
    const appQuery = await pool.query(
      'SELECT a.*, d.user_id as doctor_user_id FROM appointments a JOIN doctors d ON a.doctor_id = d.id WHERE a.id = $1',
      [id]
    );

    if (appQuery.rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const appointment = appQuery.rows[0];

    // Authorization checks:
    // Patient can cancel (status = CANCELLED) or reschedule (date/time change) their own appointment
    // Doctor can update status (ACCEPTED, REJECTED) or reschedule (date/time change) their own appointment
    // Admin can update anything
    const isOwnerPatient = req.user.role === 'PATIENT' && req.user.id === appointment.patient_id;
    const isOwnerDoctor = req.user.role === 'DOCTOR' && req.user.id === appointment.doctor_user_id;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isOwnerPatient && !isOwnerDoctor && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to update this appointment' });
    }

    // Role-specific status restriction
    if (status) {
      const allowedStatus = ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED'];
      if (!allowedStatus.includes(status.toUpperCase())) {
        return res.status(400).json({ message: 'Invalid status value' });
      }

      if (req.user.role === 'PATIENT' && status.toUpperCase() !== 'CANCELLED') {
        return res.status(400).json({ message: 'Patients can only set status to CANCELLED' });
      }
    }

    // If rescheduling, check slot availability
    if (appointmentDate || appointmentTime) {
      const newDate = appointmentDate || appointment.appointment_date;
      const newTime = appointmentTime || appointment.appointment_time;

      const slotCheck = await pool.query(
        'SELECT id FROM appointments WHERE doctor_id = $1 AND appointment_date = $2 AND appointment_time = $3 AND id != $4 AND status != $5',
        [appointment.doctor_id, newDate, newTime, id, 'CANCELLED']
      );

      if (slotCheck.rows.length > 0) {
        return res.status(400).json({ message: 'The requested slot is already booked' });
      }
    }

    const updateQuery = `
      UPDATE appointments
      SET status = COALESCE($1, status),
          appointment_date = COALESCE($2, appointment_date),
          appointment_time = COALESCE($3, appointment_time)
      WHERE id = $4
      RETURNING *
    `;

    const result = await pool.query(updateQuery, [
      status ? status.toUpperCase() : null,
      appointmentDate || null,
      appointmentTime || null,
      id
    ]);

    res.json({
      message: 'Appointment updated successfully',
      appointment: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ message: 'Server error updating appointment', error: error.message });
  }
};

// @desc    Delete/Cancel an appointment
// @route   DELETE /api/appointments/:id
// @access  Private
export const deleteAppointment = async (req, res) => {
  const { id } = req.params;

  try {
    const appQuery = await pool.query(
      'SELECT a.*, d.user_id as doctor_user_id FROM appointments a JOIN doctors d ON a.doctor_id = d.id WHERE a.id = $1',
      [id]
    );

    if (appQuery.rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const appointment = appQuery.rows[0];
    const isOwnerPatient = req.user.role === 'PATIENT' && req.user.id === appointment.patient_id;
    const isOwnerDoctor = req.user.role === 'DOCTOR' && req.user.id === appointment.doctor_user_id;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isOwnerPatient && !isOwnerDoctor && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this appointment' });
    }

    // Perform hard delete
    await pool.query('DELETE FROM appointments WHERE id = $1', [id]);

    res.json({ message: 'Appointment deleted successfully from system' });
  } catch (error) {
    console.error('Error deleting appointment:', error);
    res.status(500).json({ message: 'Server error deleting appointment' });
  }
};

// @desc    Get dashboard analytics (Admin only)
// @route   GET /api/admin/analytics
// @access  Private (Admin)
export const getAdminAnalytics = async (req, res) => {
  try {
    const totalPatients = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'PATIENT'");
    const totalDoctors = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'DOCTOR'");
    const totalAppointments = await pool.query("SELECT COUNT(*) FROM appointments");
    const pendingAppointments = await pool.query("SELECT COUNT(*) FROM appointments WHERE status = 'PENDING'");
    const acceptedAppointments = await pool.query("SELECT COUNT(*) FROM appointments WHERE status = 'ACCEPTED'");
    const cancelledAppointments = await pool.query("SELECT COUNT(*) FROM appointments WHERE status = 'CANCELLED'");

    // Fetch monthly booking stats
    const monthlyStats = await pool.query(`
      SELECT TO_CHAR(appointment_date, 'Month') as month, COUNT(*) as bookings
      FROM appointments
      GROUP BY TO_CHAR(appointment_date, 'Month'), EXTRACT(MONTH FROM appointment_date)
      ORDER BY EXTRACT(MONTH FROM appointment_date)
    `);

    // Fetch counts by doctor specialization
    const specializationStats = await pool.query(`
      SELECT d.specialization, COUNT(a.id) as bookings
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      GROUP BY d.specialization
    `);

    res.json({
      totals: {
        patients: parseInt(totalPatients.rows[0].count),
        doctors: parseInt(totalDoctors.rows[0].count),
        appointments: parseInt(totalAppointments.rows[0].count),
        pending: parseInt(pendingAppointments.rows[0].count),
        accepted: parseInt(acceptedAppointments.rows[0].count),
        cancelled: parseInt(cancelledAppointments.rows[0].count),
      },
      monthly: monthlyStats.rows,
      specialization: specializationStats.rows,
    });
  } catch (error) {
    console.error('Error fetching admin analytics:', error);
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
};
