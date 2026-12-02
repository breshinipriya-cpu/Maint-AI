import React, { useState } from 'react';
import { Wrench, Shield, HardHat, UserCheck, ArrowRight, Lock, Mail, User, Building, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login({ onLoginSuccess }) {
  const { login, register, demoAccounts } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('Operations');
  const [role, setRole] = useState('requester');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let loggedUser;
      if (isRegister) {
        loggedUser = await register({ name, email, password, department });
      } else {
        loggedUser = await login(email, password);
      }
      if (onLoginSuccess && loggedUser) onLoginSuccess(loggedUser.role);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (account) => {
    setError('');
    setLoading(true);
    setEmail(account.email);
    setPassword(account.password);
    try {
      const loggedUser = await login(account.email, account.password);
      if (onLoginSuccess && loggedUser) onLoginSuccess(loggedUser.role);
    } catch (err) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-700/30">
        
        {/* Left Side: Brand & Hero Features (5 Cols) */}
        <div className="md:col-span-5 bg-gradient-to-b from-slate-900 to-blue-950 text-white p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
          
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                <Wrench className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight">Maint<span className="text-blue-400">AI</span></h1>
            </div>

            <h2 className="text-xl font-bold leading-snug mb-3">
              Intelligent Software Maintenance Prioritization & Scheduling
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed mb-6">
              Automated multi-factor priority scoring, intelligent technician skill matching, SLA countdown monitoring, and predictive failure analytics.
            </p>

            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2.5 text-slate-200">
                <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Smart Priority Engine (0-100 Score)</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-200">
                <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
                <span>MCDA Technician Matching & Conflict Detection</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-200">
                <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Before & After Repair Proof Verification</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-200">
                <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
                <span>QR Code Equipment Passports & PDF/Excel Exports</span>
              </div>
            </div>
          </div>

          {/* Quick Demo Access Bar */}
          <div className="mt-8 pt-6 border-t border-slate-800">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
              1-Click Demo Evaluation Profiles:
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin(demoAccounts.admin)}
                className="p-2 bg-slate-800/80 hover:bg-blue-600 text-left rounded-xl border border-slate-700 transition group"
              >
                <Shield className="w-4 h-4 text-blue-400 group-hover:text-white mb-1" />
                <div className="text-[11px] font-bold text-white">Admin</div>
                <div className="text-[9px] text-slate-400 group-hover:text-blue-100">Elena V.</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin(demoAccounts.technician)}
                className="p-2 bg-slate-800/80 hover:bg-blue-600 text-left rounded-xl border border-slate-700 transition group"
              >
                <HardHat className="w-4 h-4 text-blue-400 group-hover:text-white mb-1" />
                <div className="text-[11px] font-bold text-white">Technician</div>
                <div className="text-[9px] text-slate-400 group-hover:text-blue-100">Alex R.</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin(demoAccounts.requester)}
                className="p-2 bg-slate-800/80 hover:bg-blue-600 text-left rounded-xl border border-slate-700 transition group"
              >
                <UserCheck className="w-4 h-4 text-blue-400 group-hover:text-white mb-1" />
                <div className="text-[11px] font-bold text-white">Requester</div>
                <div className="text-[9px] text-slate-400 group-hover:text-blue-100">David M.</div>
              </button>
            </div>
          </div>

        </div>

        {/* Right Side: Form (7 Cols) */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {isRegister ? 'Create an Enterprise Account' : 'Sign in to Maintenance Command'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {isRegister ? 'Register your employee or technician credentials' : 'Access your role-based dashboard'}
              </p>
            </div>

            <button
              onClick={() => { setIsRegister(!isRegister); setError(''); }}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 underline transition"
            >
              {isRegister ? 'Already registered? Sign in' : 'Create new account'}
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Assigned Role</label>
                    <div className="px-3 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                      <span>Requester / Employee</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">Technician & Admin accounts are provisioned by enterprise administrators.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                    <div className="relative">
                      <Building className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="e.g. Operations"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address or Username</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="admin@maintai.com or admin"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">Password</label>
                {!isRegister && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('admin@maintai.com');
                      setPassword('Admin123!');
                    }}
                    className="text-[11px] text-blue-600 hover:text-blue-800 font-bold underline"
                  >
                    Quick Fill Admin
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
              {!isRegister && (
                <p className="text-[10px] text-slate-400 mt-1">
                  Default Admin: <span className="font-mono text-slate-600 font-semibold">admin@maintai.com</span> / <span className="font-mono text-slate-600 font-semibold">Admin123!</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition transform hover:-translate-y-0.5 disabled:opacity-60 disabled:transform-none"
            >
              {loading ? 'Authenticating...' : isRegister ? 'Complete Registration' : 'Sign In to Portal'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>
    </div>
  );
}
