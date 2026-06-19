import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Activity, ShieldAlert, LogOut, Users, Calendar, Stethoscope, Plus, Trash2, Heart, Cpu, Database, CheckCircle, RefreshCw } from 'lucide-react';

export default function AdminDashboard() {
  const { user, logout, getAuthHeaders, api } = useAuth();
  
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [activeTab, setActiveTab] = useState('doctors'); // doctors, patients, appointments, health
  
  // Create Doctor Form States
  const [docName, setDocName] = useState('');
  const [docEmail, setDocEmail] = useState('');
  const [docPassword, setDocPassword] = useState('');
  const [docSpecialization, setDocSpecialization] = useState('Cardiology');
  const [docExperience, setDocExperience] = useState('');
  const [docDays, setDocDays] = useState('Monday, Wednesday, Friday');
  const [docTimeStart, setDocTimeStart] = useState('09:00');
  const [docTimeEnd, setDocTimeEnd] = useState('17:00');

  const [message, setMessage] = useState({ text: '', type: '' });
  const [isSubmittingDoc, setIsSubmittingDoc] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const authHeaders = { headers: getAuthHeaders() };
      
      const doctorsRes = await api.get('/api/doctors');
      setDoctors(doctorsRes.data);
      
      const appointmentsRes = await api.get('/api/appointments', authHeaders);
      setAppointments(appointmentsRes.data);
      
      const analyticsRes = await api.get('/api/appointments/analytics', authHeaders);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    }
  };

  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    if (!docName || !docEmail || !docPassword || !docExperience) {
      return showMsg('Please complete all doctor fields', 'error');
    }

    setIsSubmittingDoc(true);
    try {
      const payload = {
        name: docName,
        email: docEmail,
        password: docPassword,
        specialization: docSpecialization,
        experience: parseInt(docExperience) || 1,
        availableDays: docDays,
        availableTimeStart: docTimeStart + ':00',
        availableTimeEnd: docTimeEnd + ':00'
      };

      await api.post('/api/doctors', payload, { headers: getAuthHeaders() });
      showMsg('Doctor profile created successfully!');
      
      // Clear fields
      setDocName('');
      setDocEmail('');
      setDocPassword('');
      setDocExperience('');
      
      fetchAdminData();
    } catch (error) {
      showMsg(error.response?.data?.message || 'Error creating doctor profile', 'error');
    } finally {
      setIsSubmittingDoc(false);
    }
  };

  const handleDeleteDoctor = async (doctorId) => {
    if (!window.confirm('Are you sure you want to delete this doctor? All appointments associated will be removed.')) return;
    try {
      await api.delete(`/api/doctors/${doctorId}`, { headers: getAuthHeaders() });
      showMsg('Doctor deleted successfully.');
      fetchAdminData();
    } catch (error) {
      showMsg('Error deleting doctor profile.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex flex-col justify-between selection:bg-brand-teal selection:text-white">
      {/* Top Navbar */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-tr from-brand-teal to-brand-cyan rounded-xl">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
            MediBook Admin Portal
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-gray-300 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
            <Users className="h-4 w-4 text-indigo-400" />
            <span className="text-sm font-medium">Administrator</span>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 px-4 py-2 rounded-xl transition border border-rose-500/20 text-sm"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 space-y-8">
        
        {/* Banner messages */}
        {message.text && (
          <div className={`p-4 rounded-xl flex items-center gap-3 border animate-fade-in ${
            message.type === 'error' 
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
          }`}>
            <ShieldAlert className="h-5 w-5" />
            <span>{message.text}</span>
          </div>
        )}

        {/* Analytics Highlights */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl glass-panel space-y-2">
            <div className="flex justify-between items-center text-gray-400 text-xs uppercase tracking-wider font-semibold">
              Total Patients
              <Users className="h-5 w-5 text-teal-400" />
            </div>
            <div className="text-3xl font-extrabold text-white">{analytics?.totals?.patients || 0}</div>
            <p className="text-[10px] text-gray-500">Active Patient database profiles</p>
          </div>

          <div className="p-6 rounded-2xl glass-panel space-y-2">
            <div className="flex justify-between items-center text-gray-400 text-xs uppercase tracking-wider font-semibold">
              Total Doctors
              <Stethoscope className="h-5 w-5 text-cyan-400" />
            </div>
            <div className="text-3xl font-extrabold text-white">{analytics?.totals?.doctors || 0}</div>
            <p className="text-[10px] text-gray-500">Qualified medical providers</p>
          </div>

          <div className="p-6 rounded-2xl glass-panel space-y-2">
            <div className="flex justify-between items-center text-gray-400 text-xs uppercase tracking-wider font-semibold">
              Total Appointments
              <Calendar className="h-5 w-5 text-indigo-400" />
            </div>
            <div className="text-3xl font-extrabold text-white">{analytics?.totals?.appointments || 0}</div>
            <p className="text-[10px] text-gray-500">Scheduled clinical bookings</p>
          </div>

          <div className="p-6 rounded-2xl glass-panel space-y-2">
            <div className="flex justify-between items-center text-gray-400 text-xs uppercase tracking-wider font-semibold">
              Pending Requests
              <RefreshCw className="h-5 w-5 text-amber-400 animate-spin" />
            </div>
            <div className="text-3xl font-extrabold text-white">{analytics?.totals?.pending || 0}</div>
            <p className="text-[10px] text-gray-500">Awaiting doctor confirmation</p>
          </div>
        </section>

        {/* Tab Selection */}
        <div className="flex border-b border-white/5 pb-px">
          {['doctors', 'appointments', 'health'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 border-b-2 text-sm font-semibold capitalize transition ${
                activeTab === tab 
                  ? 'border-brand-teal text-teal-400 bg-white/2' 
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              {tab === 'health' ? 'System Health (Telemetry)' : tab}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="grid md:grid-cols-3 gap-8 items-start">
          
          {activeTab === 'doctors' && (
            <>
              {/* Doctor Form - Left side */}
              <div className="p-6 rounded-3xl glass-panel space-y-4">
                <h3 className="text-lg font-bold text-teal-400 flex items-center gap-2">
                  <Plus className="h-5 w-5" /> Add Doctor Profile
                </h3>
                
                <form onSubmit={handleCreateDoctor} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400 block font-semibold">Doctor Name</label>
                    <input
                      type="text"
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                      placeholder="Dr. Gregory House"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-brand-teal transition"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-gray-400 block font-semibold">Email Address</label>
                    <input
                      type="email"
                      value={docEmail}
                      onChange={(e) => setDocEmail(e.target.value)}
                      placeholder="house@medibook.com"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-brand-teal transition"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-gray-400 block font-semibold">Password</label>
                    <input
                      type="password"
                      value={docPassword}
                      onChange={(e) => setDocPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-brand-teal transition"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-gray-400 block font-semibold">Specialization</label>
                      <select
                        value={docSpecialization}
                        onChange={(e) => setDocSpecialization(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-brand-teal transition"
                      >
                        <option value="Cardiology">Cardiology</option>
                        <option value="Neurology">Neurology</option>
                        <option value="Pediatrics">Pediatrics</option>
                        <option value="Orthopedics">Orthopedics</option>
                        <option value="Dermatology">Dermatology</option>
                        <option value="General Medicine">General Medicine</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-gray-400 block font-semibold">Experience (Yrs)</label>
                      <input
                        type="number"
                        value={docExperience}
                        onChange={(e) => setDocExperience(e.target.value)}
                        placeholder="8"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-brand-teal transition"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-gray-400 block font-semibold">Availability Days</label>
                    <input
                      type="text"
                      value={docDays}
                      onChange={(e) => setDocDays(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-brand-teal transition"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingDoc}
                    className="w-full py-2.5 bg-gradient-to-r from-brand-teal to-brand-cyan text-white text-xs font-semibold rounded-xl hover:brightness-110 transition disabled:opacity-50"
                  >
                    {isSubmittingDoc ? 'Creating...' : 'Save Doctor'}
                  </button>
                </form>
              </div>

              {/* Doctors List - Right side */}
              <div className="md:col-span-2 space-y-4">
                <h3 className="text-lg font-bold text-gray-200">Doctor Directory</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {doctors.map(doc => (
                    <div key={doc.doctor_id} className="p-4 rounded-xl bg-white/5 border border-white/5 flex justify-between items-start">
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-white">{doc.name}</h4>
                        <p className="text-[11px] text-cyan-400 font-semibold">{doc.specialization} • {doc.experience} Yrs</p>
                        <p className="text-[10px] text-gray-500">{doc.email}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteDoctor(doc.doctor_id)}
                        className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'appointments' && (
            <div className="md:col-span-3 space-y-4">
              <h3 className="text-lg font-bold text-gray-200">System Appointment Auditing</h3>
              {appointments.length === 0 ? (
                <div className="p-8 text-center text-gray-600 border border-white/5 rounded-2xl text-sm">
                  No appointments records are on the system.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-white/5 bg-white/2">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-white/5 text-gray-400 text-xs font-bold uppercase border-b border-white/5">
                        <th className="p-4">Patient</th>
                        <th className="p-4">Doctor</th>
                        <th className="p-4">Specialty</th>
                        <th className="p-4">Date/Time</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map(app => (
                        <tr key={app.appointment_id} className="border-b border-white/5 hover:bg-white/2">
                          <td className="p-4 font-semibold text-white">{app.patient_name}</td>
                          <td className="p-4">{app.doctor_name}</td>
                          <td className="p-4 text-xs text-teal-400">{app.specialization}</td>
                          <td className="p-4 text-xs text-gray-300">
                            {new Date(app.appointment_date).toLocaleDateString()} at {app.appointment_time.slice(0, 5)}
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              app.status === 'ACCEPTED' 
                                ? 'bg-emerald-500/10 text-emerald-400' 
                                : app.status === 'REJECTED' 
                                ? 'bg-rose-500/10 text-rose-400' 
                                : app.status === 'CANCELLED' 
                                ? 'bg-gray-500/10 text-gray-400' 
                                : 'bg-amber-500/10 text-amber-400'
                            }`}>
                              {app.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'health' && (
            <div className="md:col-span-3 grid md:grid-cols-3 gap-6">
              {/* Telemetry metrics widgets */}
              <div className="p-6 rounded-2xl glass-panel space-y-4">
                <div className="flex items-center gap-2 text-teal-400 font-bold">
                  <Cpu className="h-5 w-5" /> CPU Utilization
                </div>
                {/* Visual grid chart using pure CSS/Tailwind */}
                <div className="h-28 flex items-end gap-1.5 pt-4">
                  {[23, 45, 34, 56, 78, 65, 43, 30, 21, 35, 48, 59, 70].map((val, idx) => (
                    <div
                      key={idx}
                      className="flex-1 bg-gradient-to-t from-brand-teal to-brand-cyan rounded-t-sm"
                      style={{ height: `${val}%` }}
                    ></div>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-500 pt-2">
                  <span>Usage: 70%</span>
                  <span>Limits: 2.0 Cores</span>
                </div>
              </div>

              <div className="p-6 rounded-2xl glass-panel space-y-4">
                <div className="flex items-center gap-2 text-cyan-400 font-bold">
                  <Database className="h-5 w-5" /> Memory Allocation
                </div>
                <div className="h-28 flex items-end gap-1.5 pt-4">
                  {[45, 47, 48, 48, 50, 52, 53, 55, 55, 56, 58, 60, 60].map((val, idx) => (
                    <div
                      key={idx}
                      className="flex-1 bg-gradient-to-t from-brand-cyan to-indigo-500 rounded-t-sm"
                      style={{ height: `${val}%` }}
                    ></div>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-500 pt-2">
                  <span>Usage: 60% (1.2 GB)</span>
                  <span>Limits: 2.0 GB</span>
                </div>
              </div>

              <div className="p-6 rounded-2xl glass-panel space-y-4">
                <div className="flex items-center gap-2 text-indigo-400 font-bold">
                  <Activity className="h-5 w-5" /> Network Ingress (API Requests)
                </div>
                <div className="h-28 flex items-end gap-1.5 pt-4">
                  {[12, 18, 15, 26, 40, 48, 30, 15, 23, 30, 44, 52, 65].map((val, idx) => (
                    <div
                      key={idx}
                      className="flex-1 bg-gradient-to-t from-brand-indigo to-purple-500 rounded-t-sm"
                      style={{ height: `${val}%` }}
                    ></div>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-500 pt-2">
                  <span>Ingress: 65 req/sec</span>
                  <span>P99 latency: 14ms</span>
                </div>
              </div>
            </div>
          )}

        </div>

      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-white/5 text-center text-xs text-gray-500">
        &copy; {new Date().getFullYear()} MediBook Cloud Hospital Platform. Built for Enterprise Scale.
      </footer>
    </div>
  );
}
