import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();

// Helper to generate JWT
const generateToken = (id, role, email) => {
  return jwt.sign({ id, role, email }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user (Patient or Doctor)
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  const { name, email, password, role, specialization, experience, availableDays, availableTimeStart, availableTimeEnd } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Please provide name, email, password, and role' });
  }

  if (!['PATIENT', 'DOCTOR', 'ADMIN'].includes(role.toUpperCase())) {
    return res.status(400).json({ message: 'Invalid role' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check if user exists
    const userExistResult = await client.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    if (userExistResult.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user
    const newUserResult = await client.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at',
      [name, email.toLowerCase(), hashedPassword, role.toUpperCase()]
    );

    const user = newUserResult.rows[0];

    // If role is DOCTOR, insert into doctors table
    if (role.toUpperCase() === 'DOCTOR') {
      const spec = specialization || 'General Medicine';
      const exp = experience || 1;
      const days = availableDays || 'Monday, Tuesday, Wednesday, Thursday, Friday';
      const timeStart = availableTimeStart || '09:00:00';
      const timeEnd = availableTimeEnd || '17:00:00';

      await client.query(
        'INSERT INTO doctors (user_id, specialization, experience, available_days, available_time_start, available_time_end) VALUES ($1, $2, $3, $4, $5, $6)',
        [user.id, spec, exp, days, timeStart, timeEnd]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user.id, user.role, user.email),
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  } finally {
    client.release();
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  try {
    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    
    if (userResult.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = userResult.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // If doctor, fetch doctor detail id
    let doctorProfile = null;
    if (user.role === 'DOCTOR') {
      const docResult = await pool.query('SELECT id, specialization FROM doctors WHERE user_id = $1', [user.id]);
      if (docResult.rows.length > 0) {
        doctorProfile = docResult.rows[0];
      }
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      doctorId: doctorProfile ? doctorProfile.id : null,
      token: generateToken(user.id, user.role, user.email),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};
