import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { User, Mail, Phone, ShieldCheck, Building2, Calendar, Settings, Sliders } from 'lucide-react';

export const ProfilePage = () => {
  const { user, role, switchPersona, DEMO_PERSONAS } = useAuth();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-1">
          Account Profile & System Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Manage your credentials, departmental affiliation, and platform configuration parameters.
        </p>
      </div>

      {/* User Information Card */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center gap-4">
          <img
            src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
            alt={user?.fullName}
            className="w-16 h-16 rounded-2xl border-2 border-cyan-400 object-cover"
          />
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user?.fullName}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950/40 px-2.5 py-0.5 rounded border border-cyan-500/30">
                {user?.role}
              </span>
              <span className="text-xs text-slate-400">{user?.email}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-2.5 text-slate-300">
            <Mail className="w-4 h-4 text-slate-400" />
            <span>Email: <strong className="text-white">{user?.email}</strong></span>
          </div>

          <div className="flex items-center gap-2.5 text-slate-300">
            <Phone className="w-4 h-4 text-slate-400" />
            <span>Phone: <strong className="text-white">{user?.phoneNumber || '+91 98450 12345'}</strong></span>
          </div>

          <div className="flex items-center gap-2.5 text-slate-300">
            <ShieldCheck className="w-4 h-4 text-slate-400" />
            <span>Status: <strong className="text-emerald-400">Active & Authorized</strong></span>
          </div>

          <div className="flex items-center gap-2.5 text-slate-300">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>Member Since: <strong className="text-white">November 2026</strong></span>
          </div>
        </div>
      </div>

      {/* Super Admin Platform Configuration Panel */}
      {(role === 'SUPER_ADMIN' || role === 'ADMIN') && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Super Admin Platform Parameters
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
              <span className="font-bold text-slate-400 block mb-1">AI Duplicate Distance Threshold</span>
              <span className="text-lg font-mono font-extrabold text-cyan-400">75.0 Meters</span>
              <p className="text-[10px] text-slate-500 mt-1">Geographic Haversine radius for duplicate warnings.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
              <span className="font-bold text-slate-400 block mb-1">Auto-Dispatch Confidence Cutoff</span>
              <span className="text-lg font-mono font-extrabold text-emerald-400">&ge; 90.0%</span>
              <p className="text-[10px] text-slate-500 mt-1">High-confidence tickets skip manual review queue.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
              <span className="font-bold text-slate-400 block mb-1">Critical SLA Emergency Cap</span>
              <span className="text-lg font-mono font-extrabold text-rose-400">6.0 Hours</span>
              <p className="text-[10px] text-slate-500 mt-1">Emergency resolution target for life safety defects.</p>
            </div>
          </div>
        </div>
      )}

      {/* Switch Demo Persona */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Quick Demo Persona Switcher
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(DEMO_PERSONAS).map(([key, p]) => (
            <button
              key={key}
              type="button"
              onClick={() => switchPersona(key)}
              className={`p-3 rounded-xl border text-left transition-colors ${
                role === p.role
                  ? 'border-cyan-400 bg-cyan-950/40 text-cyan-300'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div className="text-xs font-bold">{p.label.split('(')[0]}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">{p.role}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
