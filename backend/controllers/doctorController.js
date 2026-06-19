import pool from '../config/db.js';
import bcrypt from 'bcrypt';

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Public
export const getDoctors = async (req, res) => {
  try {
    const queryText = `
      SELECT d.id as doctor_id, d.specialization, d.experience, d.available_days, 
             d.available_time_start, d.available_time_end, u.id as user_id, u.name, u.email
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      ORDER BY u.name ASC
    `;
    const result = await pool.query(queryText);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).json({ message: 'Server error fetching doctors' });
  }
};

// @desc    Get doctor details by doctor id
// @route   GET /api/doctors/:id
// @access  Public
export const getDoctorById = async (req, res) => {
  const { id } = req.params;
  try {
    const queryText = `
      SELECT d.id as doctor_id, d.specialization, d.experience, d.available_days, 
             d.available_time_start, d.available_time_end, u.id as user_id, u.name, u.email
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      WHERE d.id = $1
    `;
    const result = await pool.query(queryText, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching doctor details:', error);
    res.status(500).json({ message: 'Server error fetching doctor details' });
  }
};

// @desc    Create doctor profile (Admin only)
// @route   POST /api/doctors
// @access  Private (Admin)
export const createDoctor = async (req, res) => {
  const { name, email, password, specialization, experience, availableDays, availableTimeStart, availableTimeEnd } = req.body;

  if (!name || !email || !password || !specialization) {
    return res.status(400).json({ message: 'Please enter name, email, password, and specialization' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check if email already registered
    const emailCheck = await client.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (emailCheck.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const userResult = await client.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
      [name, email.toLowerCase(), hashedPassword, 'DOCTOR']
    );
    const user = userResult.rows[0];

    // Create doctor
    const days = availableDays || 'Monday, Tuesday, Wednesday, Thursday, Friday';
    const exp = experience || 1;
    const timeStart = availableTimeStart || '09:00:00';
    const timeEnd = availableTimeEnd || '17:00:00';

    const doctorResult = await client.query(
      'INSERT INTO doctors (user_id, specialization, experience, available_days, available_time_start, available_time_end) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, specialization, experience, available_days, available_time_start, available_time_end',
      [user.id, specialization, exp, days, timeStart, timeEnd]
    );

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Doctor created successfully',
      user,
      doctor: doctorResult.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating doctor:', error);
    res.status(500).json({ message: 'Server error creating doctor', error: error.message });
  } finally {
    client.release();
  }
};

// @desc    Update doctor profile (Admin or the Doctor themselves)
// @route   PUT /api/doctors/:id
// @access  Private (Admin or Owner Doctor)
export const updateDoctor = async (req, res) => {
  const { id } = req.params; // doctor_id
  const { specialization, experience, availableDays, availableTimeStart, availableTimeEnd, name } = req.body;

  try {
    // Fetch doctor user_id
    const docQuery = await pool.query('SELECT user_id FROM doctors WHERE id = $1', [id]);
    if (docQuery.rows.length === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    const doc = docQuery.rows[0];

    // Check permissions (Admin or target Doctor user_id)
    if (req.user.role !== 'ADMIN' && req.user.id !== doc.user_id) {
      return res.status(403).json({ message: 'Not authorized to update this profile' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Update users table (name) if provided
      if (name) {
        await client.query('UPDATE users SET name = $1 WHERE id = $2', [name, doc.user_id]);
      }

      // Update doctors details
      const updateDocQuery = `
        UPDATE doctors
        SET specialization = COALESCE($1, specialization),
            experience = COALESCE($2, experience),
            available_days = COALESCE($3, available_days),
            available_time_start = COALESCE($4, available_time_start),
            available_time_end = COALESCE($5, available_time_end)
        WHERE id = $6
        RETURNING *
      `;
      const updateResult = await client.query(updateDocQuery, [
        specialization,
        experience,
        availableDays,
        availableTimeStart,
        availableTimeEnd,
        id
      ]);

      await client.query('COMMIT');
      res.json({
        message: 'Doctor profile updated successfully',
        doctor: updateResult.rows[0]
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error updating doctor:', error);
    res.status(500).json({ message: 'Server error updating doctor' });
  }
};

// @desc    Delete doctor profile (Admin only)
// @route   DELETE /api/doctors/:id
// @access  Private (Admin)
export const deleteDoctor = async (req, res) => {
  const { id } = req.params; // doctor_id
  try {
    // Fetch doctor's user_id first to delete from users table
    const docQuery = await pool.query('SELECT user_id FROM doctors WHERE id = $1', [id]);
    if (docQuery.rows.length === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    const user_id = docQuery.rows[0].user_id;

    // Delete user (cascade will delete doctor and appointments)
    await pool.query('DELETE FROM users WHERE id = $1', [user_id]);

    res.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    console.error('Error deleting doctor:', error);
    res.status(500).json({ message: 'Server error deleting doctor' });
  }
};
