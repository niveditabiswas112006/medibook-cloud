import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Search, User, Clock, Trash2, ShieldAlert, LogOut, CheckCircle, RefreshCw, XCircle } from 'lucide-react';

export default function PatientDashboard() {
  const { user, logout, getAuthHeaders, api } = useAuth();
  
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  
  const [search, setSearch] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  
  // Booking Form State
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('09:00');
  
  // Edit Appointment State
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');

  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchDoctors();
    fetchAppointments();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await api.get('/api/doctors');
      setDoctors(response.data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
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

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!selectedDoctor || !bookingDate || !bookingTime) {
      return showMsg('Please select a doctor, date and time', 'error');
    }

    try {
      const payload = {
        doctorId: selectedDoctor.doctor_id,
        appointmentDate: bookingDate,
        appointmentTime: bookingTime + ':00' // backend expects TIME format
      };

      const response = await api.post('/api/appointments', payload, { headers: getAuthHeaders() });
      showMsg('Appointment booked successfully! Pending doctor approval.');
      setSelectedDoctor(null);
      setBookingDate('');
      fetchAppointments();
    } catch (error) {
      showMsg(error.response?.data?.message || 'Error booking appointment', 'error');
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await api.put(`/api/appointments/${appointmentId}`, { status: 'CANCELLED' }, { headers: getAuthHeaders() });
      showMsg('Appointment cancelled successfully.');
      fetchAppointments();
    } catch (error) {
      showMsg(error.response?.data?.message || 'Error cancelling appointment', 'error');
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(
        `/api/appointments/${editingAppointment.appointment_id}`,
        { appointmentDate: rescheduleDate, appointmentTime: rescheduleTime + ':00', status: 'PENDING' },
        { headers: getAuthHeaders() }
      );
      showMsg('Appointment rescheduled successfully! Awaiting approval.');
      setEditingAppointment(null);
      fetchAppointments();
    } catch (error) {
      showMsg(error.response?.data?.message || 'Error rescheduling appointment', 'error');
    }
  };

  // Filters
  const filteredDoctors = doctors.filter(doc => {
    const matchSearch = doc.name.toLowerCase().includes(search.toLowerCase()) || 
                        doc.specialization.toLowerCase().includes(search.toLowerCase());
    const matchSpecialty = specialtyFilter ? doc.specialization === specialtyFilter : true;
    return matchSearch && matchSpecialty;
  });

  const uniqueSpecialties = [...new Set(doctors.map(d => d.specialization))];

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex flex-col justify-between selection:bg-brand-teal selection:text-white">
      {/* Top Navbar */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-tr from-brand-teal to-brand-cyan rounded-xl">
            <Calendar className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
            MediBook Patient Portal
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-gray-300 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
            <User className="h-4 w-4 text-teal-400" />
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
        
        {/* Left Columns - Doctors List */}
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

          {/* Search and Filters */}
          <div className="p-6 rounded-3xl glass-panel space-y-4">
            <h3 className="text-lg font-bold text-gray-100">Find a Medical Specialist</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-4 top-3.5 h-4 w-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search doctor or specialty..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-brand-teal transition"
                />
              </div>

              <select
                value={specialtyFilter}
                onChange={(e) => setSpecialtyFilter(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm text-gray-300 focus:outline-none focus:border-brand-teal transition"
              >
                <option value="" className="bg-dark-bg">All Specialties</option>
                {uniqueSpecialties.map(spec => (
                  <option key={spec} value={spec} className="bg-dark-bg">{spec}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Doctors Cards */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-100">Available Doctors</h3>
            {filteredDoctors.length === 0 ? (
              <div className="p-8 text-center text-gray-500 border border-dashed border-white/5 rounded-2xl">
                No doctors found matching filters.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {filteredDoctors.map(doc => (
                  <div key={doc.doctor_id} className="p-5 rounded-2xl glass-panel space-y-4">
                    <div>
                      <h4 className="text-base font-bold text-white">{doc.name}</h4>
                      <p className="text-xs text-teal-400 font-semibold">{doc.specialization} • {doc.experience} Yrs Experience</p>
                    </div>
                    
                    <div className="text-xs text-gray-400 space-y-1">
                      <div>Days: {doc.available_days}</div>
                      <div>Hours: {doc.available_time_start} - {doc.available_time_end}</div>
                    </div>

                    <button
                      onClick={() => setSelectedDoctor(doc)}
                      className="w-full py-2 bg-white/5 hover:bg-brand-teal/20 hover:text-white hover:border-brand-teal border border-white/10 rounded-xl text-xs font-semibold text-gray-300 transition"
                    >
                      Book Appointment
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Booking & Appointments */}
        <div className="space-y-8 animate-fade-in">
          
          {/* Appointment Booking Panel */}
          {selectedDoctor ? (
            <div className="p-6 rounded-3xl glass-panel glow-teal space-y-4 border border-brand-teal/20">
              <h3 className="text-lg font-bold text-teal-400">Book Appointment</h3>
              <p className="text-xs text-gray-400">Scheduling with **{selectedDoctor.name}**</p>
              
              <form onSubmit={handleBookAppointment} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Choose Date</label>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-brand-teal transition"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Choose Time</label>
                  <input
                    type="time"
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-brand-teal transition"
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-brand-teal to-brand-cyan text-white text-xs font-semibold rounded-xl hover:brightness-110 transition"
                  >
                    Confirm Booking
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedDoctor(null)}
                    className="px-4 py-2.5 bg-white/5 border border-white/10 text-gray-300 text-xs rounded-xl hover:bg-white/10"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : editingAppointment ? (
            <div className="p-6 rounded-3xl glass-panel glow-cyan space-y-4 border border-brand-cyan/20">
              <h3 className="text-lg font-bold text-cyan-400">Reschedule</h3>
              <p className="text-xs text-gray-400">Rescheduling with **{editingAppointment.doctor_name}**</p>
              
              <form onSubmit={handleRescheduleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">New Date</label>
                  <input
                    type="date"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-brand-cyan transition"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-gray-400">New Time</label>
                  <input
                    type="time"
                    value={rescheduleTime}
                    onChange={(e) => setRescheduleTime(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-brand-cyan transition"
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-brand-cyan to-indigo-500 text-white text-xs font-semibold rounded-xl hover:brightness-110 transition"
                  >
                    Reschedule
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingAppointment(null)}
                    className="px-4 py-2.5 bg-white/5 border border-white/10 text-gray-300 text-xs rounded-xl hover:bg-white/10"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="p-6 rounded-3xl glass-panel space-y-2">
              <h4 className="font-semibold text-gray-200">Quick Reservation Info</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click "Book Appointment" on any doctor's profile to schedule a date. You can cancel or reschedule any of your appointments below.
              </p>
            </div>
          )}

          {/* Active Appointments List */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-100">My Appointments</h3>
            
            {appointments.length === 0 ? (
              <div className="p-8 text-center text-gray-500 border border-dashed border-white/5 rounded-2xl text-sm">
                No appointments booked yet.
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map(app => (
                  <div key={app.appointment_id} className="p-4 rounded-xl bg-white/5 border border-white/5 flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white">{app.doctor_name}</h4>
                      <p className="text-[11px] text-teal-400">{app.specialization}</p>
                      
                      <div className="flex items-center gap-3 pt-1 text-[11px] text-gray-400">
                        <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-gray-500" /> {new Date(app.appointment_date).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-gray-500" /> {app.appointment_time.slice(0, 5)}</span>
                      </div>
                      
                      {/* Status pill */}
                      <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full mt-2 ${
                        app.status === 'ACCEPTED' 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : app.status === 'REJECTED' 
                          ? 'bg-rose-500/10 text-rose-400' 
                          : app.status === 'CANCELLED' 
                          ? 'bg-gray-500/10 text-gray-400' 
                          : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {app.status === 'ACCEPTED' && <CheckCircle className="h-2.5 w-2.5" />}
                        {app.status === 'REJECTED' && <XCircle className="h-2.5 w-2.5" />}
                        {app.status === 'CANCELLED' && <XCircle className="h-2.5 w-2.5" />}
                        {app.status === 'PENDING' && <RefreshCw className="h-2.5 w-2.5 animate-spin" />}
                        {app.status}
                      </span>
                    </div>

                    {app.status !== 'CANCELLED' && (
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => {
                            setEditingAppointment(app);
                            setRescheduleDate(app.appointment_date.slice(0, 10));
                            setRescheduleTime(app.appointment_time.slice(0, 5));
                          }}
                          className="p-1.5 bg-white/5 hover:bg-brand-cyan/20 text-cyan-400 rounded-lg transition"
                          title="Reschedule"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleCancelAppointment(app.appointment_id)}
                          className="p-1.5 bg-white/5 hover:bg-rose-500/20 text-rose-400 rounded-lg transition"
                          title="Cancel"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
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
