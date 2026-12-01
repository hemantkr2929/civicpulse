import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  User, 
  Phone, 
  Loader2, 
  Building2, 
  Briefcase, 
  MapPin,
  UserPlus
} from 'lucide-react';
import toast from 'react-hot-toast';
import { MUNICIPAL_DEPARTMENTS_OPTIONS, MUNICIPAL_ZONES_OPTIONS } from './LoginPage.jsx';

export const RegisterPage = () => {
  const { register } = useAuth();
  const { language } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [role, setRole] = useState('STAFF');
  const [departmentId, setDepartmentId] = useState('dept-roads-001');
  const [zone, setZone] = useState('कवि नगर ज़ोन (Kavi Nagar)');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password) {
      toast.error(language === 'hi' ? 'कृपया सभी आवश्यक फ़ील्ड भरें।' : 'Please fill all required fields.');
      return;
    }
    setLoading(true);
    try {
      const newUser = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        phoneNumber: phoneNumber.trim(),
        role,
        departmentId: (role === 'STAFF' || role === 'ADMIN') ? departmentId : undefined,
      });
      toast.success(
        language === 'hi'
          ? `खाता सफलतापूर्वक बनाया गया! स्वागत है, ${newUser.fullName}`
          : 'Registration successful! Welcome to CivicPulse AI.'
      );
      if (newUser.role === 'CITIZEN') navigate('/citizen');
      else if (newUser.role === 'STAFF') navigate('/staff');
      else navigate('/admin');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-slate-50 dark:bg-[#070D18]">
      <div className="w-full max-w-lg">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-cyan-500/20">
              <UserPlus className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {language === 'hi' ? 'नया खाता बनाएं' : 'Create Account'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {language === 'hi'
                ? 'विभागीय कर्मचारी, फील्ड अधिकारी अथवा नागरिक के रूप में जुड़ें'
                : 'Join as Department Staff, Field Officer or Citizen'}
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                {language === 'hi' ? 'पूरा नाम (Full Name)' : 'Full Name'} *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={language === 'hi' ? 'उदा. Er. राजेश कुमार' : 'e.g. Er. Rajesh Kumar'}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                {language === 'hi' ? 'ईमेल पता (Email Address)' : 'Email Address'} *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@ghaziabad.gov.in"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  {language === 'hi' ? 'मोबाइल नंबर (Phone)' : 'Mobile Phone'}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91 98180 XXXXX"
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  {language === 'hi' ? 'खाता प्रकार (Role)' : 'Role'} *
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                  >
                    <option value="STAFF">{language === 'hi' ? 'विभागीय कर्मचारी (Staff)' : 'Department Staff'}</option>
                    <option value="CITIZEN">{language === 'hi' ? 'सजग नागरिक (Citizen)' : 'Citizen'}</option>
                    <option value="ADMIN">{language === 'hi' ? 'कंट्रोल रूम एडमिन (Admin)' : 'Admin'}</option>
                  </select>
                </div>
              </div>
            </div>

            {(role === 'STAFF' || role === 'ADMIN') && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  {language === 'hi' ? 'संबद्ध नगर निगम विभाग (Department)' : 'Municipal Department'} *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                  >
                    {MUNICIPAL_DEPARTMENTS_OPTIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        [{d.code}] {language === 'hi' ? d.name : d.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                {language === 'hi' ? 'कार्यक्षेत्र / ज़ोन (Zone)' : 'Assigned Zone'}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <select
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                >
                  {MUNICIPAL_ZONES_OPTIONS.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                {language === 'hi' ? 'पासवर्ड (Password)' : 'Password'} *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-xs mt-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : language === 'hi' ? '✨ नया खाता बनाएं एवं आगे बढ़ें →' : 'Register Account & Continue →'}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            {language === 'hi' ? 'पहले से खाता है?' : 'Already have an account?'}{' '}
            <Link to="/login" className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
              {language === 'hi' ? 'लॉगिन करें (Sign In)' : 'Sign In'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
