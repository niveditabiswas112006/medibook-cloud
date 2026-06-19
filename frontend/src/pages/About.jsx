import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowLeft, Heart, Layers, ShieldCheck, Cpu } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex flex-col justify-between selection:bg-brand-teal selection:text-white">
      {/* Navigation */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-tr from-brand-teal to-brand-cyan rounded-xl">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
            MediBook Cloud
          </span>
        </div>
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition text-sm">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 space-y-12 animate-fade-in">
        <div className="space-y-4 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
            About Our Medical Scheduler
          </h1>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            MediBook Cloud is built using resilient cloud architectures to support modern medical facilities, offering absolute scheduling security.
          </p>
        </div>

        {/* Vision & Info */}
        <section className="grid md:grid-cols-2 gap-8 pt-6">
          <div className="p-6 rounded-2xl glass-panel space-y-4">
            <div className="inline-flex p-3 rounded-xl bg-teal-500/10 text-teal-400">
              <Heart className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-200">Patient-Centric Care</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              We empower patients with visual availability tracking, transparent doctor profiles, and immediate appointment responses to remove scheduling friction.
            </p>
          </div>

          <div className="p-6 rounded-2xl glass-panel space-y-4">
            <div className="inline-flex p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
              <Layers className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-200">Enterprise High Availability</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Configured with Kubernetes horizontal scaling, RDS multi-zone failovers, and HashiCorp Vault key isolation to ensure HIPAA-level security compliance.
            </p>
          </div>
        </section>

        {/* Technical Architecture Info */}
        <section className="p-8 rounded-3xl glass-panel space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
              <Cpu className="h-5 w-5" />
            </div>
            <h3 className="text-xl font-bold text-gray-200">Platform Deployment Architecture</h3>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            This platform acts as an exam-ready DevOps benchmark showcase. It utilizes a containerized **React client** served via Nginx, communicating with a **Node.js Express API**, linked directly to a **PostgreSQL database instance**. In later phases, this architecture will be deployed to **AWS EKS** via **Terraform** configurations and monitored with a combined **Prometheus, Grafana, and ELK logging stack**.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center pt-2">
            <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
              <div className="text-teal-400 font-bold">AWS EKS</div>
              <div className="text-[10px] text-gray-500">Orchestration</div>
            </div>
            <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
              <div className="text-cyan-400 font-bold">Terraform</div>
              <div className="text-[10px] text-gray-500">Infrastructure</div>
            </div>
            <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
              <div className="text-indigo-400 font-bold">Vault</div>
              <div className="text-[10px] text-gray-500">Secret Management</div>
            </div>
            <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
              <div className="text-purple-400 font-bold">Grafana</div>
              <div className="text-[10px] text-gray-500">Observability</div>
            </div>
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
