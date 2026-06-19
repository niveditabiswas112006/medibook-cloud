import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Activity, Mail, Lock, User, AlertCircle, ArrowRight, Stethoscope, Award, Calendar } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('PATIENT');
  
  // Doctor specific states
  const [specialization, setSpecialization] = useState('Cardiology');
  const [experience, setExperience] = useState('');
  const [availableDays, setAvailableDays] = useState('Monday, Wednesday, Friday');
  const [availableTimeStart, setAvailableTimeStart] = useState('09:00:00');
  const [availableTimeEnd, setAvailableTimeEnd] = useState('17:00:00');
  
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !role) {
      return setError('Please fill in all core fields.');
    }

    setError('');
    setIsSubmitting(true);

    const payload = {
      name,
      email,
      password,
      role
    };

    if (role === 'DOCTOR') {
      payload.specialization = specialization;
      payload.experience = parseInt(experience) || 1;
      payload.availableDays = availableDays;
      payload.availableTimeStart = availableTimeStart;
      payload.availableTimeEnd = availableTimeEnd;
    }

    const result = await register(payload);
    setIsSubmitting(false);

    if (result.success) {
      if (role === 'DOCTOR') {
        navigate('/doctor');
      } else {
        navigate('/patient');
      }
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex flex-col justify-center items-center px-6 py-12 selection:bg-brand-teal selection:text-white relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-3xl -z-10"></div>

      <div className="w-full max-w-lg space-y-8 animate-fade-in">
        {/* Logo Header */}
        <div className="text-center space-y-3">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="p-2.5 bg-gradient-to-tr from-brand-teal to-brand-cyan rounded-2xl glow-teal">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
              MediBook Cloud
            </span>
          </Link>
          <h2 className="text-2xl font-extrabold text-white">Create your medical account</h2>
          <p className="text-sm text-gray-400">
            Sign up to book slots or list schedules instantly.
          </p>
        </div>

        {/* Card Form */}
        <div className="p-8 rounded-3xl glass-panel glow-teal space-y-6">
          {error && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role Selection */}
            <div className="grid grid-cols-2 gap-4 pb-2">
              <button
                type="button"
                onClick={() => setRole('PATIENT')}
                className={`py-3 rounded-xl border text-sm font-semibold transition flex items-center justify-center gap-2 ${
                  role === 'PATIENT'
                    ? 'bg-brand-teal/20 border-brand-teal text-white shadow-lg'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                }`}
              >
                <User className="h-4 w-4" /> Patient Portal
              </button>
              <button
                type="button"
                onClick={() => setRole('DOCTOR')}
                className={`py-3 rounded-xl border text-sm font-semibold transition flex items-center justify-center gap-2 ${
                  role === 'DOCTOR'
                    ? 'bg-brand-cyan/20 border-brand-cyan text-white shadow-lg'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                }`}
              >
                <Stethoscope className="h-4 w-4" /> Doctor Portal
              </button>
            </div>

            {/* Core Fields */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-3.5 h-5 w-5 text-gray-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-teal transition"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 h-5 w-5 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. name@email.com"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-teal transition"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-teal transition"
                  required
                />
              </div>
            </div>

            {/* Doctor Specific Form Fields */}
            {role === 'DOCTOR' && (
              <div className="pt-4 border-t border-white/5 space-y-4 animate-fade-in">
                <h4 className="text-sm font-bold text-teal-400">Doctor Professional Details</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-400 block">Specialization</label>
                    <select
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal transition"
                    >
                      <option value="Cardiology">Cardiology</option>
                      <option value="Neurology">Neurology</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Orthopedics">Orthopedics</option>
                      <option value="Dermatology">Dermatology</option>
                      <option value="General Medicine">General Medicine</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-400 block">Years Experience</label>
                    <input
                      type="number"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      placeholder="e.g. 8"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal transition"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-400 block">Weekly Availability</label>
                  <input
                    type="text"
                    value={availableDays}
                    onChange={(e) => setAvailableDays(e.target.value)}
                    placeholder="e.g. Monday, Wednesday, Friday"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal transition"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-400 block">Time Starts</label>
                    <input
                      type="time"
                      value={availableTimeStart}
                      onChange={(e) => setAvailableTimeStart(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal transition"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-400 block">Time Ends</label>
                    <input
                      type="time"
                      value={availableTimeEnd}
                      onChange={(e) => setAvailableTimeEnd(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal transition"
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 py-3.5 bg-gradient-to-r from-brand-teal to-brand-cyan text-white font-semibold rounded-xl hover:brightness-110 active:scale-[0.98] transition shadow-lg shadow-teal-500/10 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? 'Registering...' : 'Register Account'} <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-400">
          Already have an account?{' '}
          <Link to="/login" className="text-teal-400 hover:text-teal-300 font-semibold transition">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
