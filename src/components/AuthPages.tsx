import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, Phone, ArrowRight, Shield, User, Smartphone, Globe, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { UserRole } from '../types';

interface AuthPagesProps {
  onLoginSuccess: (role: UserRole, customUserData?: any) => void;
}

export default function AuthPages({ onLoginSuccess }: AuthPagesProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'otp' | 'forgot'>('login');
  
  // Credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.CITIZEN);
  
  // Phone OTP Flow
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSimulated, setOtpSimulated] = useState<string | null>(null);

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'login') {
      if (!email || !password) {
        alert("Please specify valid email and password nodes.");
        return;
      }
      // Simulate general login success
      onLoginSuccess(UserRole.CITIZEN);
    } else {
      if (!name || !email) {
        alert("Please populate required registration details.");
        return;
      }
      onLoginSuccess(selectedRole, { name, email });
    }
  };

  const handlePhoneOtpTrigger = () => {
    if (!phone) {
      alert("Specify your phone coordinate sequence.");
      return;
    }
    // Generate simulated code
    const mockCode = Math.floor(100000 + Math.random() * 900000).toString();
    setOtpSimulated(mockCode);
    setOtpSent(true);
  };

  const handleOtpVerify = () => {
    if (otpCode === otpSimulated) {
      onLoginSuccess(UserRole.CITIZEN, { name: "OTP Verified Citizen" });
    } else {
      alert("Verification mismatch. Try simulated: " + otpSimulated);
    }
  };

  // Quick Bypass Users list
  const bypassUsers = [
    { role: UserRole.CITIZEN, name: "Aarav Sharma (Citizen)", desc: "Submit reports, view gamification rewards, track timeline" },
    { role: UserRole.OFFICER, name: "Officer Rajesh Kumar (Officer)", desc: "Manage Kanban lanes, update work progress, request verification" },
    { role: UserRole.DEPT_ADMIN, name: "Director Neha Patel (Department Admin)", desc: "Track department budgets, commission field staff, predictions" },
    { role: UserRole.SUPER_ADMIN, name: "Commissioner Sanjay Mehta (Super Admin)", desc: "Access IoT municipal monitors, global ESG charts, global control nodes" }
  ];

  return (
    <div className="min-h-screen bg-transparent text-slate-700 flex flex-col justify-center items-center p-6 relative" id="auth-flow-screens">
      {/* Glow Orbs background */}
      <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-blue-400/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 z-10">
        {/* Left Side: Traditional Auth Card */}
        <div className="lg:col-span-7 clay-card p-8 space-y-6 flex flex-col justify-between shadow-xl">
          
          <div className="space-y-2">
            <h2 className="text-2xl font-display font-extrabold tracking-tight text-slate-800">Access Control Center</h2>
            <p className="text-xs text-slate-600">Secure access to civic services and smart city dashboards.</p>
          </div>

          <AnimatePresence mode="wait">
            {/* Login Mode */}
            {authMode === 'login' && (
              <motion.form
                key="login"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleCredentialsSubmit}
                className="space-y-4"
              >
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Logon Name (Email Address)</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      placeholder="citizen@smartcity.gov"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full clay-input py-2.5 pl-10 pr-4 text-xs focus:outline-none text-slate-800 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Password Node</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full clay-input py-2.5 pl-10 pr-4 text-xs focus:outline-none text-slate-800 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center text-[11px]">
                  <button
                    type="button"
                    onClick={() => setAuthMode('otp')}
                    className="text-blue-600 hover:text-blue-700 hover:underline cursor-pointer flex items-center gap-1 font-bold"
                  >
                    <Smartphone className="w-3.5 h-3.5" /> Use Phone OTP Login
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode('forgot')}
                    className="text-slate-500 hover:text-slate-700 cursor-pointer font-medium"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 clay-button text-white font-bold rounded-xl text-xs cursor-pointer shadow-lg transition flex items-center justify-center gap-1.5"
                >
                  Verify Credentials <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
                  New member of the district?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('register')}
                    className="text-blue-600 font-bold hover:underline cursor-pointer"
                  >
                    Register Account
                  </button>
                </div>
              </motion.form>
            )}

            {/* Register Mode */}
            {authMode === 'register' && (
              <motion.form
                key="register"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleCredentialsSubmit}
                className="space-y-3.5"
              >
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Account Name (Full Display Name)</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Enter display name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full clay-input py-2.5 pl-10 pr-4 text-xs focus:outline-none text-slate-800 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Logon Name (Email Coordinates)</label>
                  <input
                    type="email"
                    placeholder="user@smartcity.gov"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full clay-input py-2.5 px-3.5 text-xs focus:outline-none text-slate-800 placeholder:text-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Target User Role</label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                    className="w-full clay-input py-2.5 px-3.5 text-xs text-slate-800 focus:outline-none cursor-pointer"
                  >
                    {Object.values(UserRole).map((role) => (
                      <option key={role} value={role} className="bg-white text-slate-800">{role}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 clay-button text-white font-bold rounded-xl text-xs cursor-pointer shadow-lg transition"
                >
                  Create & Initialize Role
                </button>

                <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('login')}
                    className="text-blue-600 font-bold hover:underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              </motion.form>
            )}

            {/* Phone OTP Mode */}
            {authMode === 'otp' && (
              <motion.div
                key="otp"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-4"
              >
                {!otpSent ? (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Mobile Number Coordinates</label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="tel"
                          placeholder="+91 98765 43210"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full clay-input py-2.5 pl-10 pr-4 text-xs focus:outline-none placeholder:text-slate-400"
                        />
                      </div>
                    </div>
                    <button
                      onClick={handlePhoneOtpTrigger}
                      className="w-full py-3 clay-button text-white font-bold rounded-xl text-xs cursor-pointer shadow-lg transition"
                    >
                      Dispatch OTP Code
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-center justify-between text-xs text-blue-700 font-bold">
                      <div className="flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4 text-blue-500" />
                        <span>Simulated SMS Sent</span>
                      </div>
                      <span className="font-mono bg-white border border-blue-200 px-2 py-0.5 rounded font-extrabold text-blue-700">
                        {otpSimulated}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-slate-500 uppercase block">6-Digit SMS PIN</label>
                      <input
                        type="text"
                        placeholder="Enter 6-digit PIN"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className="w-full clay-input py-2.5 text-xs text-slate-800 text-center font-mono tracking-widest shadow-inner"
                      />
                    </div>

                    <button
                      onClick={handleOtpVerify}
                      className="w-full py-3 clay-button text-white font-bold rounded-xl text-xs cursor-pointer shadow-lg transition"
                    >
                      Authenticate Access
                    </button>
                  </div>
                )}

                <button
                  onClick={() => {
                    setAuthMode('login');
                    setOtpSent(false);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-800 block mx-auto pt-2 font-medium"
                >
                  ← Back to Email Credentials
                </button>
              </motion.div>
            )}

            {/* Forgot Password Mode */}
            {authMode === 'forgot' && (
              <motion.div
                key="forgot"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-4 text-center"
              >
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-left space-y-2">
                  <span className="text-xs font-bold block text-blue-700">Self-Service Reset Dispatch</span>
                  <p className="text-[11px] text-slate-600">Enter your email above and we will dispatch a digital signature reset token.</p>
                </div>
                <button
                  onClick={() => alert("Simulated reset email sent to your inbox.")}
                  className="w-full py-3 clay-button text-white font-bold rounded-xl text-xs cursor-pointer shadow-lg transition"
                >
                  Send Reset Token Link
                </button>
                <button
                  onClick={() => setAuthMode('login')}
                  className="text-xs text-slate-500 hover:text-slate-800 block mx-auto pt-2 font-medium"
                >
                  ← Cancel and login
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Side: Interactive Bypass Shortcut Board */}
        <div className="lg:col-span-5 clay-card p-6 space-y-5 flex flex-col justify-between shadow-xl bg-gradient-to-br from-slate-50 to-blue-50/40 border-none">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 bg-gradient-to-tr from-blue-500 to-teal-400 text-white px-3.5 py-1 rounded-full text-[10px] font-mono font-bold shadow-md shadow-blue-500/15">
              ✦ SYSTEM QUICK ACCESS
            </div>
            <h3 className="font-display font-bold text-sm text-slate-800">Aesthetic Role Gateway</h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Instantly toggle between the four configured user-roles to explore specialized modules (Kanban board, AI report generator, predictions table, carbon equivalency, and IoT maps).
            </p>
          </div>

          <div className="space-y-3">
            {bypassUsers.map((u) => (
              <button
                key={u.role}
                onClick={() => onLoginSuccess(u.role)}
                className="w-full text-left p-3.5 bg-white hover:bg-slate-50 border border-slate-200/50 rounded-2xl transition-all duration-300 flex items-start gap-3 cursor-pointer group shadow-sm hover:shadow-md hover:scale-[1.01]"
              >
                <div className="p-2 bg-slate-100 text-blue-500 border border-slate-200 rounded-lg group-hover:bg-gradient-to-tr group-hover:from-blue-500 group-hover:to-teal-400 group-hover:text-white group-hover:border-transparent transition-all shrink-0 mt-0.5 shadow-sm">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-display font-bold text-xs text-slate-700 group-hover:text-blue-600 transition-colors block">{u.name}</span>
                  <p className="text-[10px] text-slate-500 leading-normal mt-0.5">{u.desc}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="text-[9px] text-slate-400 font-mono text-center pt-2 uppercase tracking-widest font-bold">
            Select a quick entry role to bypass sign-in
          </div>
        </div>
      </div>
    </div>
  );
}
