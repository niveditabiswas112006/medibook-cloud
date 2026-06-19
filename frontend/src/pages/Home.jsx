import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar, UserCheck, Shield, ChevronRight, Activity, Clock } from 'lucide-react';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-dark-bg text-gray-100 selection:bg-brand-teal selection:text-white">
      {/* Top Navbar */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-tr from-brand-teal to-brand-cyan rounded-xl glow-teal">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
            MediBook Cloud
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/about" className="text-gray-300 hover:text-white transition">About Us</Link>
          {user ? (
            <Link
              to={
                user.role === 'ADMIN'
                  ? '/admin'
                  : user.role === 'DOCTOR'
                  ? '/doctor'
                  : '/patient'
              }
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-teal to-brand-cyan text-white font-medium hover:brightness-110 transition shadow-lg shadow-teal-500/20"
            >
              Go to Dashboard
            </Link>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-gray-300 hover:text-white transition">Sign In</Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-teal to-brand-cyan text-white font-medium hover:brightness-110 transition shadow-lg shadow-teal-500/20"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 flex flex-col justify-center py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-teal-400 text-sm">
              <span className="h-2 w-2 rounded-full bg-teal-400 animate-ping"></span>
              24/7 Virtual Scheduling Platform
            </div>
            
            <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Production-Grade <br />
              <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                Healthcare Scheduling
              </span>
            </h1>

            <p className="text-lg text-gray-400 leading-relaxed max-w-lg">
              Streamline appointments, sync patient medical schedules, and manage doctor availability dynamically with our high-availability cloud scheduler.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              {user ? (
                <Link
                  to={user.role === 'ADMIN' ? '/admin' : user.role === 'DOCTOR' ? '/doctor' : '/patient'}
                  className="px-8 py-4 bg-gradient-to-r from-brand-teal to-brand-cyan text-white rounded-xl font-semibold hover:scale-[1.02] transition shadow-xl shadow-teal-500/10 flex items-center gap-2"
                >
                  Enter Platform <ChevronRight className="h-5 w-5" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="px-8 py-4 bg-gradient-to-r from-brand-teal to-brand-cyan text-white rounded-xl font-semibold hover:scale-[1.02] transition shadow-xl shadow-teal-500/10 flex items-center gap-2"
                  >
                    Get Started <ChevronRight className="h-5 w-5" />
                  </Link>
                  <Link
                    to="/login"
                    className="px-8 py-4 bg-white/5 border border-white/10 text-white rounded-xl font-semibold hover:bg-white/10 transition"
                  >
                    View Portal Demo
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Graphical Right Panel */}
          <div className="relative flex justify-center items-center">
            {/* Ambient Background Glows */}
            <div className="absolute -top-10 -right-10 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl"></div>

            <div className="w-full max-w-md p-8 rounded-3xl glass-panel glow-teal space-y-6 relative">
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <span className="font-semibold text-gray-300">Live Availability Overview</span>
                <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full font-medium">Online</span>
              </div>

              {/* Mock Doctor Cards */}
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                  <div className="h-10 w-10 bg-teal-500/20 rounded-full flex items-center justify-center text-teal-400 font-bold">SC</div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-gray-200">Dr. Sarah Connor</h4>
                    <p className="text-xs text-gray-400">Cardiology • 12 Yrs Exp</p>
                  </div>
                  <span className="text-xs text-emerald-400 font-medium">Available Today</span>
                </div>

                <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                  <div className="h-10 w-10 bg-cyan-500/20 rounded-full flex items-center justify-center text-cyan-400 font-bold">GH</div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-gray-200">Dr. Gregory House</h4>
                    <p className="text-xs text-gray-400">Neurology • 18 Yrs Exp</p>
                  </div>
                  <span className="text-xs text-amber-400 font-medium">Full Tomorrow</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-500/10 to-indigo-500/10 border border-teal-500/20 flex items-center gap-3">
                <Clock className="h-5 w-5 text-teal-400" />
                <div className="text-xs text-gray-300">
                  Real-time synchronization across patient, doctor & admin logs.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <section className="grid md:grid-cols-3 gap-8 mt-24">
          <div className="p-6 rounded-2xl glass-panel glass-panel-hover space-y-4">
            <div className="h-12 w-12 rounded-xl bg-teal-500/15 flex items-center justify-center text-teal-400">
              <Calendar className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-100">Bespoke Scheduling</h3>
            <p className="text-sm text-gray-400">
              Check slots, book appointments, and self-manage schedules, notifications, and historical cancellations.
            </p>
          </div>

          <div className="p-6 rounded-2xl glass-panel glass-panel-hover space-y-4">
            <div className="h-12 w-12 rounded-xl bg-cyan-500/15 flex items-center justify-center text-cyan-400">
              <UserCheck className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-100">Doctor Panel</h3>
            <p className="text-sm text-gray-400">
              Manage schedule availability dynamically and approve or decline reservations with single-tap status controls.
            </p>
          </div>

          <div className="p-6 rounded-2xl glass-panel glass-panel-hover space-y-4">
            <div className="h-12 w-12 rounded-xl bg-indigo-500/15 flex items-center justify-center text-indigo-400">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-100">Admin Control</h3>
            <p className="text-sm text-gray-400">
              Maintain accounts, review activity records, and audit systems logs through a powerful, central dashboard.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-white/5 text-center text-xs text-gray-500">
        &copy; {new Date().getFullYear()} MediBook Cloud Hospital Platform. Built for Enterprise Scale.
      </footer>
    </div>
  );
}
