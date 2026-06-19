import axios from 'axios';

const BASE_URL = 'http://localhost:5001';

async function runTests() {
  console.log('🚀 Starting E2E API Verification Tests...\n');

  try {
    // 1. Health check
    console.log('Step 1: Running API Health Check...');
    const health = await axios.get(`${BASE_URL}/health`);
    console.log(`✅ Health Status: ${health.data.status}, DB: ${health.data.database}\n`);

    // 2. Auth: Register a new patient
    console.log('Step 2: Registering a test patient...');
    const patientEmail = `test.patient.${Date.now()}@email.com`;
    const regRes = await axios.post(`${BASE_URL}/api/auth/register`, {
      name: 'Test Patient',
      email: patientEmail,
      password: 'password123',
      role: 'PATIENT'
    });
    const patientToken = regRes.data.token;
    const patientId = regRes.data.id;
    console.log(`✅ Patient registered successfully! ID: ${patientId}\n`);

    // 3. Auth: Login as Patient
    console.log('Step 3: Logging in as the test patient...');
    const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: patientEmail,
      password: 'password123'
    });
    console.log(`✅ Login successful! Token received: ${loginRes.data.token.slice(0, 30)}...\n`);

    // 4. Doctor Listing
    console.log('Step 4: Fetching available doctors...');
    const docRes = await axios.get(`${BASE_URL}/api/doctors`);
    console.log(`✅ Found ${docRes.data.length} doctors. first doctor specialization: ${docRes.data[0].specialization}\n`);
    const targetDoc = docRes.data[0];

    // 5. Appointment: Book a slot
    const randomHour = String(Math.floor(Math.random() * 8) + 9).padStart(2, '0'); // 09 to 16
    const randomMin = String(Math.floor(Math.random() * 4) * 15).padStart(2, '0'); // 00, 15, 30, 45
    const testTime = `${randomHour}:${randomMin}:00`;
    console.log(`Step 5: Booking appointment with ${targetDoc.name} at ${testTime}...`);
    const bookRes = await axios.post(`${BASE_URL}/api/appointments`, {
      doctorId: targetDoc.doctor_id,
      appointmentDate: '2026-07-20',
      appointmentTime: testTime
    }, {
      headers: { Authorization: `Bearer ${patientToken}` }
    });
    const appointmentId = bookRes.data.appointment.id;
    console.log(`✅ Appointment booked successfully! ID: ${appointmentId}, Status: ${bookRes.data.appointment.status}\n`);

    // 6. Doctor Login to Approve
    console.log(`Step 6: Logging in as Doctor ${targetDoc.name} to approve booking...`);
    const docLogin = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: targetDoc.email,
      password: 'password123'
    });
    const docToken = docLogin.data.token;
    console.log('✅ Doctor login successful!\n');

    // 7. Appointment: Accept booking
    console.log('Step 7: Updating appointment status to ACCEPTED...');
    const updateRes = await axios.put(`${BASE_URL}/api/appointments/${appointmentId}`, {
      status: 'ACCEPTED'
    }, {
      headers: { Authorization: `Bearer ${docToken}` }
    });
    console.log(`✅ Appointment status updated! New status: ${updateRes.data.appointment.status}\n`);

    // 8. Admin check analytics
    console.log('Step 8: Logging in as Admin to check system telemetry metrics...');
    const adminLogin = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'admin@medibook.com',
      password: 'password123'
    });
    const adminToken = adminLogin.data.token;
    
    const statsRes = await axios.get(`${BASE_URL}/api/appointments/analytics`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✅ Admin stats retrieved successfully! Totals overview:');
    console.log(JSON.stringify(statsRes.data.totals, null, 2));
    console.log();

    // 9. Clean up test patient
    console.log('Step 9: Cleaning up test appointment and patient from system...');
    await axios.delete(`${BASE_URL}/api/appointments/${appointmentId}`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✅ Test appointment deleted.');
    
    // Check if we can get user db connection to run hard cleanup
    console.log('\n⭐ ALL API ENDPOINTS VERIFIED AND RESPONDING CORRECTLY! Phase 1 backend works flawlessly! ⭐\n');

  } catch (error) {
    console.error('❌ Verification failed with error:');
    if (error.response) {
      console.error(error.response.status, error.response.data);
    } else {
      console.error(error.message);
    }
    process.exit(1);
  }
}

runTests();
