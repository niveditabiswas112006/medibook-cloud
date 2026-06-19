import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Calendar, User, Clock, Check, X, ShieldAlert, LogOut, CheckCircle, RefreshCw } from 'lucide-react';

export default function DoctorDashboard() {
  const { user, logout, getAuthHeaders, api } = useAuth();
  
  const [appointments, setAppointments] = useState([]);
  const [doctorDetails, setDoctorDetails] = useState(null);
  
  // Availability Editing States
  const [availableDays, setAvailableDays] = useState('');
  const [availableTimeStart, setAvailableTimeStart] = useState('');
  const [availableTimeEnd, setAvailableTimeEnd] = useState('');

  const [message, setMessage] = useState({ text: '', type: '' });
  const [isUpdatingDays, setIsUpdatingDays] = useState(false);

  useEffect(() => {
    fetchDoctorProfile();
    fetchAppointments();
  }, []);

  const fetchDoctorProfile = async () => {
    try {
      if (!user?.doctorId) return;
      const response = await api.get(`/api/doctors/${user.doctorId}`);
      setDoctorDetails(response.data);
      setAvailableDays(response.data.available_days);
      setAvailableTimeStart(response.data.available_time_start);
      setAvailableTimeEnd(response.data.available_time_end);
    } catch (error) {
      console.error('Error fetching doctor details:', error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await api.get('/api/appointments', { headers: getAuthHeaders() });
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const handleUpdateStatus = async (appointmentId, newStatus) => {
    try {
      await api.put(`/api/appointments/${appointmentId}`, { status: newStatus }, { headers: getAuthHeaders() });
      showMsg(`Appointment status set to ${newStatus}.`);
      fetchAppointments();
    } catch (error) {
      showMsg(error.response?.data?.message || 'Error updating status', 'error');
    }
  };

  const handleUpdateAvailability = async (e) => {
    e.preventDefault();
    if (!user?.doctorId) return;
    setIsUpdatingDays(true);
    try {
      await api.put(
        `/api/doctors/${user.doctorId}`,
        { availableDays, availableTimeStart, availableTimeEnd },
        { headers: getAuthHeaders() }
      );
      showMsg('Availability updated successfully!');
      fetchDoctorProfile();
    } catch (error) {
      showMsg(error.response?.data?.message || 'Error updating availability', 'error');
    } finally {
      setIsUpdatingDays(false);
    }
  };

  // Group appointments
  const pendingApps = appointments.filter(app => app.status === 'PENDING');
  const activeApps = appointments.filter(app => app.status === 'ACCEPTED');
  const historyApps = appointments.filter(app => app.status === 'REJECTED' || app.status === 'CANCELLED');

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex flex-col justify-between selection:bg-brand-teal selection:text-white">
      {/* Top Navbar */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-tr from-brand-teal to-brand-cyan rounded-xl">
            <Calendar className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
            MediBook Doctor Portal
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-gray-300 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
            <User className="h-4 w-4 text-cyan-400" />
            <span className="text-sm font-medium">{user?.name}</span>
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 grid md:grid-cols-3 gap-8">
        
        {/* Left columns - Appointments requests list */}
        <div className="md:col-span-2 space-y-8 animate-fade-in">
          
          {/* Notification Banner */}
          {message.text && (
            <div className={`p-4 rounded-xl flex items-center gap-3 border ${
              message.type === 'error' 
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            }`}>
              <ShieldAlert className="h-5 w-5" />
              <span>{message.text}</span>
            </div>
          )}

          {/* Pending Appointments */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-100 flex items-center gap-2">
              Pending Appointment Requests 
              <span className="text-xs bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full font-bold">
                {pendingApps.length}
              </span>
            </h3>
            
            {pendingApps.length === 0 ? (
              <div className="p-8 text-center text-gray-500 border border-dashed border-white/5 rounded-2xl text-sm">
                No pending requests.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {pendingApps.map(app => (
                  <div key={app.appointment_id} className="p-5 rounded-2xl glass-panel space-y-4">
                    <div>
                      <h4 className="text-sm font-bold text-white">{app.patient_name}</h4>
                      <p className="text-xs text-gray-400">{app.patient_email}</p>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-300">
                      <span className="flex items-center gap-1"><Calendar className="h-4.5 w-4.5 text-gray-500" /> {new Date(app.appointment_date).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><Clock className="h-4.5 w-4.5 text-gray-500" /> {app.appointment_time.slice(0, 5)}</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateStatus(app.appointment_id, 'ACCEPTED')}
                        className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                      >
                        <Check className="h-4 w-4" /> Accept
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(app.appointment_id, 'REJECTED')}
                        className="flex-1 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                      >
                        <X className="h-4 w-4" /> Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Accepted / Upcoming Appointments */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-100 flex items-center gap-2">
              Approved Schedules 
              <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                {activeApps.length}
              </span>
            </h3>
            
            {activeApps.length === 0 ? (
              <div className="p-8 text-center text-gray-500 border border-dashed border-white/5 rounded-2xl text-sm">
                No active bookings.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {activeApps.map(app => (
                  <div key={app.appointment_id} className="p-5 rounded-2xl glass-panel space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-bold text-white">{app.patient_name}</h4>
                        <p className="text-[11px] text-gray-400">{app.patient_email}</p>
                      </div>
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full font-semibold">
                        Confirmed
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-300">
                      <span className="flex items-center gap-1"><Calendar className="h-4.5 w-4.5 text-gray-500" /> {new Date(app.appointment_date).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><Clock className="h-4.5 w-4.5 text-gray-500" /> {app.appointment_time.slice(0, 5)}</span>
                    </div>

                    <button
                      onClick={() => handleUpdateStatus(app.appointment_id, 'REJECTED')}
                      className="w-full py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs rounded-lg transition border border-rose-500/10"
                    >
                      Cancel Schedule
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column - Manage Operations/Availability */}
        <div className="space-y-8 animate-fade-in">
          
          {/* Availability Settings Form */}
          <div className="p-6 rounded-3xl glass-panel glow-teal space-y-4">
            <h3 className="text-lg font-bold text-teal-400">Operation Details</h3>
            <p className="text-xs text-gray-400">Configure weekly availability settings.</p>
            
            <form onSubmit={handleUpdateAvailability} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-400 block font-semibold uppercase">Operational Days</label>
                <input
                  type="text"
                  value={availableDays}
                  onChange={(e) => setAvailableDays(e.target.value)}
                  placeholder="e.g. Monday, Wednesday, Friday"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-brand-teal transition"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 block font-semibold uppercase">Shift Start</label>
                  <input
                    type="time"
                    value={availableTimeStart.slice(0, 5)}
                    onChange={(e) => setAvailableTimeStart(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-brand-teal transition"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-gray-400 block font-semibold uppercase">Shift End</label>
                  <input
                    type="time"
                    value={availableTimeEnd.slice(0, 5)}
                    onChange={(e) => setAvailableTimeEnd(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-brand-teal transition"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isUpdatingDays}
                className="w-full py-3 bg-gradient-to-r from-brand-teal to-brand-cyan text-white text-xs font-semibold rounded-xl hover:brightness-110 transition disabled:opacity-50"
              >
                {isUpdatingDays ? 'Updating...' : 'Save Settings'}
              </button>
            </form>
          </div>

          {/* Historical / Cancelled logs */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-400">Appointment History Logs</h3>
            {historyApps.length === 0 ? (
              <div className="p-6 text-center text-gray-600 border border-white/5 rounded-2xl text-xs">
                No past appointment histories.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {historyApps.map(app => (
                  <div key={app.appointment_id} className="p-3 rounded-lg bg-white/5 border border-white/5 flex justify-between items-center text-xs">
                    <div>
                      <h5 className="font-bold text-gray-300">{app.patient_name}</h5>
                      <span className="text-[10px] text-gray-500">{new Date(app.appointment_date).toLocaleDateString()}</span>
                    </div>
                    <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                      app.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-400' : 'bg-gray-500/10 text-gray-400'
                    }`}>
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-white/5 text-center text-xs text-gray-500">
        &copy; {new Date().getFullYear()} MediBook Cloud Hospital Platform. Built for Enterprise Scale.
      </footer>
    </div>
  );
}
