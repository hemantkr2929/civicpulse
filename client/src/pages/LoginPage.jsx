import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  Building2, 
  ArrowRight, 
  Loader2, 
  KeyRound, 
  CheckCircle2, 
  UserCheck, 
  Wrench, 
  Truck, 
  Lightbulb, 
  Droplet, 
  Waves, 
  ShieldAlert, 
  User,
  Phone,
  Briefcase,
  MapPin,
  UserPlus
} from 'lucide-react';
import toast from 'react-hot-toast';

export const MUNICIPAL_DEPARTMENTS_OPTIONS = [
  { id: 'dept-roads-001', code: 'GNN-ROADS', name: 'सड़क व लोक निर्माण (PWD Roads)', nameEn: 'Civil Works & Road Maintenance' },
  { id: 'dept-sanitation-002', code: 'GNN-SANI', name: 'नगर स्वास्थ्य एवं ठोस अपशिष्ट (Sanitation)', nameEn: 'Municipal Solid Waste Management' },
  { id: 'dept-lighting-004', code: 'GNN-LIGHT', name: 'स्ट्रीट लाइट एवं विद्युत अनुभाग (Lighting)', nameEn: 'Street Lighting & Electrical Division' },
  { id: 'dept-water-003', code: 'GNN-WATER', name: 'जल कल एवं पेयजल शाखा (Jal Kal)', nameEn: 'Water Works & Pipeline Division' },
  { id: 'dept-drainage-005', code: 'GNN-DRAIN', name: 'नाला सफाई व जल निकासी (Drainage)', nameEn: 'Drainage & Stormwater Division' },
  { id: 'dept-encroachment-006', code: 'GNN-ENCR', name: 'अतिक्रमण रोधी दस्ता (Anti-Encroachment)', nameEn: 'Anti-Encroachment & Enforcement' },
];

export const MUNICIPAL_ZONES_OPTIONS = [
  'कवि नगर ज़ोन (Kavi Nagar)',
  'वसुंधरा ज़ोन (Vasundhara)',
  'विजयनगर ज़ोन (Vijay Nagar)',
  'सिटी ज़ोन (City Zone)',
  'मोहन नगर ज़ोन (Mohan Nagar)',
  'राजनगर एक्सटेंशन (Raj Nagar Extn)',
];

export const DEPARTMENT_DEMO_ACCOUNTS = [
  {
    id: 'dept-roads',
    code: 'GNN-ROADS',
    name: 'सड़क एवं लोक निर्माण अनुभाग',
    nameEn: 'Civil Works & Road Maintenance (PWD)',
    officer: 'Er. आलोक शर्मा (सहायक अभियंता AE)',
    email: 'officer.pwd@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'STAFF',
    zone: 'कवि नगर ज़ोन',
    icon: Wrench,
    badgeColor: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400',
    btnColor: 'from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600',
  },
  {
    id: 'dept-sanitation',
    code: 'GNN-SANI',
    name: 'नगर स्वास्थ्य एवं ठोस अपशिष्ट प्रबंधन',
    nameEn: 'Municipal Health & Solid Waste Management',
    officer: 'राजेश यादव (सफाई व स्वास्थ्य निरीक्षक)',
    email: 'officer.health@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'STAFF',
    zone: 'वसुंधरा ज़ोन',
    icon: Truck,
    badgeColor: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    btnColor: 'from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600',
  },
  {
    id: 'dept-lighting',
    code: 'GNN-LIGHT',
    name: 'स्ट्रीट लाइट एवं विद्युत अनुभाग',
    nameEn: 'Street Lighting & Electrical Division',
    officer: 'Er. पूजा वर्मा (कनिष्ठ अभियंता JE)',
    email: 'officer.lighting@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'STAFF',
    zone: 'सिटी ज़ोन',
    icon: Lightbulb,
    badgeColor: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400',
    btnColor: 'from-yellow-600 to-amber-600 hover:from-yellow-500 hover:to-amber-500',
  },
  {
    id: 'dept-water',
    code: 'GNN-WATER',
    name: 'जल कल एवं पेयजल पाइपलाइन शाखा',
    nameEn: 'Water Works & Pipeline Division (Jal Kal)',
    officer: 'सुनील कुमार (सुपरवाइजर, जल कल)',
    email: 'officer.water@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'STAFF',
    zone: 'विजयनगर ज़ोन',
    icon: Droplet,
    badgeColor: 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-400',
    btnColor: 'from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500',
  },
  {
    id: 'dept-drainage',
    code: 'GNN-DRAIN',
    name: 'नाला सफाई व जल निकासी अनुभाग',
    nameEn: 'Stormwater Drainage & Flood Control',
    officer: 'मनोज तिवारी (जल निकासी सुपरवाइजर)',
    email: 'officer.drainage@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'STAFF',
    zone: 'मोहन नगर ज़ोन',
    icon: Waves,
    badgeColor: 'border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-400',
    btnColor: 'from-teal-600 to-teal-700 hover:from-teal-500 hover:to-teal-600',
  },
  {
    id: 'dept-encroach',
    code: 'GNN-ENCR',
    name: 'अतिक्रमण रोधी एवं प्रवर्तन दस्ता',
    nameEn: 'Anti-Encroachment & Enforcement Squad',
    officer: 'अमित सिंह (उप-निरीक्षक, प्रवर्तन)',
    email: 'officer.encroach@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'STAFF',
    zone: 'मोहन नगर ज़ोन',
    icon: ShieldAlert,
    badgeColor: 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-400',
    btnColor: 'from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600',
  },
  {
    id: 'admin-control',
    code: 'GNN-ADMIN',
    name: 'केंद्रीय कंट्रोल रूम व जनसुनवाई (Admin)',
    nameEn: 'Central Grievance Control Room Headquarters',
    officer: 'प्रभारी अधिकारी (नवयुग मार्केट मुख्यालय)',
    email: 'admin@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'ADMIN',
    zone: 'समस्त गाज़ियाबाद',
    icon: Building2,
    badgeColor: 'border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-400',
    btnColor: 'from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500',
  },
  {
    id: 'super-admin',
    code: 'GNN-COMMISSIONER',
    name: 'नगर आयुक्त कार्यालय (Super Admin)',
    nameEn: 'Municipal Commissioner Office (GNN)',
    officer: 'नगर आयुक्त (Municipal Commissioner)',
    email: 'commissioner@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'SUPER_ADMIN',
    zone: 'समस्त नगर निगम',
    icon: ShieldCheck,
    badgeColor: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400',
    btnColor: 'from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500',
  },
  {
    id: 'citizen-demo',
    code: 'CITIZEN',
    name: 'नागरिक खाता (Citizen Demo)',
    nameEn: 'Registered Resident Citizen Account',
    officer: 'राहुल वर्मा (नागरिक, राजनगर एक्सटेंशन)',
    email: 'citizen@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'CITIZEN',
    zone: 'राजनगर एक्सटेंशन',
    icon: User,
    badgeColor: 'border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-400',
    btnColor: 'from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700',
  },
];

export const LoginPage = () => {
  const { login, register } = useAuth();
  const { language } = useLanguage();
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  
  // Login Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Register Form States
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState('STAFF');
  const [regDepartment, setRegDepartment] = useState('dept-roads-001');
  const [regZone, setRegZone] = useState('कवि नगर ज़ोन (Kavi Nagar)');

  const [loading, setLoading] = useState(false);
  const [activeLoggingDept, setActiveLoggingDept] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const loggedUser = await login(email, password);
      toast.success(
        language === 'hi'
          ? `स्वागत है, ${loggedUser.fullName}! (${loggedUser.role})`
          : `Welcome back, ${loggedUser.fullName}!`
      );
      if (loggedUser.role === 'CITIZEN') navigate('/citizen');
      else if (loggedUser.role === 'STAFF') navigate('/staff');
      else navigate('/admin');
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!regFullName.trim() || !regEmail.trim() || !regPassword) {
      toast.error(language === 'hi' ? 'कृपया सभी आवश्यक फ़ील्ड भरें।' : 'Please fill all required fields.');
      return;
    }
    setLoading(true);
    try {
      const newUser = await register({
        fullName: regFullName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        phoneNumber: regPhone.trim(),
        role: regRole,
        departmentId: (regRole === 'STAFF' || regRole === 'ADMIN') ? regDepartment : undefined,
      });
      toast.success(
        language === 'hi'
          ? `नया खाता सफलतापूर्वक तैयार! स्वागत है, ${newUser.fullName}`
          : `Account successfully created! Welcome, ${newUser.fullName}`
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

  const handleQuickDepartmentLogin = async (dept) => {
    setEmail(dept.email);
    setPassword(dept.password);
    setActiveLoggingDept(dept.id);
    setLoading(true);
    try {
      const loggedUser = await login(dept.email, dept.password);
      toast.success(
        language === 'hi'
          ? `विभागीय लॉगिन सफल: ${dept.name} (${loggedUser.fullName})`
          : `Department Login Successful: ${dept.nameEn}`
      );
      if (loggedUser.role === 'CITIZEN') navigate('/citizen');
      else if (loggedUser.role === 'STAFF') navigate('/staff');
      else navigate('/admin');
    } catch (err) {
      toast.error(err.message || 'Quick login failed');
    } finally {
      setLoading(false);
      setActiveLoggingDept(null);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-[#070D18]">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Top Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-900/10 dark:bg-blue-950/60 border border-blue-600/30 text-blue-800 dark:text-cyan-300 text-xs font-bold uppercase tracking-wider shadow-sm">
            <KeyRound className="w-4 h-4 text-amber-500" />
            <span>{language === 'hi' ? 'विभागीय पोर्टल एवं जनसुनवाई लॉगिन' : 'Municipal Departmental Access Portal'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            {language === 'hi' ? 'विभागीय एवं प्रशासनिक पोर्टल' : 'Sign In to CivicPulse AI'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {language === 'hi'
              ? 'नगर पालिका / नगर निगम के संबंधित विभाग का चयन कर 1-क्लिक में लॉगिन करें या नया विभागीय/नागरिक खाता बनाएं।'
              : 'Sign in to access department-specific grievance queues, field dispatch actions, or create a new account.'}
          </p>
        </div>

        {/* Two-Column Grid: Left is Credentials Form, Right is Department Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Login or Register Form */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
            {/* Mode Switcher Tabs */}
            <div className="flex rounded-2xl bg-slate-100 dark:bg-slate-800/80 p-1.5 border border-slate-200 dark:border-slate-700/80">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  authMode === 'login'
                    ? 'bg-blue-700 text-white shadow-md shadow-blue-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'लॉगिन करें (Sign In)' : 'Sign In'}</span>
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  authMode === 'register'
                    ? 'bg-blue-700 text-white shadow-md shadow-blue-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'नया खाता बनाएं' : 'Create Account'}</span>
              </button>
            </div>

            {/* Sub-heading */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center shadow-md shrink-0">
                {authMode === 'login' ? (
                  <ShieldCheck className="w-5 h-5 text-white" />
                ) : (
                  <UserPlus className="w-5 h-5 text-white" />
                )}
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {authMode === 'login'
                    ? language === 'hi'
                      ? 'ईमेल एवं पासवर्ड से लॉगिन'
                      : 'Standard Credentials Login'
                    : language === 'hi'
                    ? 'नया उपयोगकर्ता / विभागीय खाता पंजीकरण'
                    : 'Create New Account'}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {authMode === 'login'
                    ? language === 'hi'
                      ? 'किसी भी विभागीय अथवा नागरिक खाते से लॉगिन करें'
                      : 'Login using any registered municipal email'
                    : language === 'hi'
                    ? 'नाम, विभाग, मोबाइल एवं पासवर्ड दर्ज कर खाता बनाएं'
                    : 'Register with department, role, email & password'}
                </p>
              </div>
            </div>

            {/* Form View 1: LOGIN */}
            {authMode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    {language === 'hi' ? 'ईमेल पता (Email Address)' : 'Email Address'} *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="officer.pwd@ghaziabad.gov.in"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    {language === 'hi' ? 'पासवर्ड (Password)' : 'Password'} *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password123!"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {language === 'hi'
                      ? 'डेमो खातों का डिफॉल्ट पासवर्ड: '
                      : 'Default password for all demo accounts: '}
                    <strong className="text-amber-500 font-mono">Password123!</strong>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-600 hover:to-indigo-500 text-white font-extrabold rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 text-xs transition-all disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : language === 'hi' ? 'पोर्टल में प्रवेश करें →' : 'Sign In to Portal →'}
                </button>
              </form>
            ) : (
              /* Form View 2: REGISTER NEW ACCOUNT */
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    {language === 'hi' ? 'पूरा नाम (Full Name)' : 'Full Name'} *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder={language === 'hi' ? 'उदा. Er. राजेश कुमार' : 'e.g. Er. Rajesh Kumar'}
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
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
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="name@ghaziabad.gov.in"
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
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
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="+91 98180 XXXXX"
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      {language === 'hi' ? 'खाता प्रकार (Role)' : 'Account Role'} *
                    </label>
                    <div className="relative">
                      <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <select
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                      >
                        <option value="STAFF">{language === 'hi' ? 'विभागीय कर्मचारी / अधिकारी (Staff)' : 'Department Staff'}</option>
                        <option value="CITIZEN">{language === 'hi' ? 'सजग नागरिक (Citizen)' : 'Citizen'}</option>
                        <option value="ADMIN">{language === 'hi' ? 'कंट्रोल रूम एडमिन (Admin)' : 'Admin'}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Department Selection (Shown for STAFF and ADMIN) */}
                {(regRole === 'STAFF' || regRole === 'ADMIN') && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      {language === 'hi' ? 'संबद्ध नगर निगम विभाग (Assigned Department)' : 'Municipal Department'} *
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <select
                        value={regDepartment}
                        onChange={(e) => setRegDepartment(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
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

                {/* Zone Selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    {language === 'hi' ? 'कार्यक्षेत्र / ज़ोन (Zone)' : 'Assigned Zone'}
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <select
                      value={regZone}
                      onChange={(e) => setRegZone(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                    >
                      {MUNICIPAL_ZONES_OPTIONS.map((zone) => (
                        <option key={zone} value={zone}>
                          {zone}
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
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:border-cyan-500 dark:text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 text-xs transition-all disabled:opacity-50 mt-2"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>{language === 'hi' ? '✨ नया खाता बनाएं एवं लॉगिन करें →' : 'Create Account & Sign In →'}</span>
                  )}
                </button>
              </form>
            )}

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                {language === 'hi' ? 'शिकायत दर्ज करनी है?' : 'Need to file complaint?'}
              </span>
              <Link to="/report" className="font-bold text-amber-500 hover:underline">
                {language === 'hi' ? 'बिना लॉगिन शिकायत करें →' : 'File without login →'}
              </Link>
            </div>
          </div>

          {/* Right Column: Complete Departmental Demo Directory */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-indigo-500" />
                  <span>{language === 'hi' ? 'विभागीय डेमो आईडी एवं पासवर्ड डायरेक्टरी' : 'Departmental Demo Accounts Directory'}</span>
                </h2>
                <p className="text-xs text-slate-500">
                  {language === 'hi'
                    ? 'प्रत्येक विभाग के आगे "1-क्लिक लॉगिन" बटन दबाकर तुरंत उसके विभागीय डैशबोर्ड की कार्यप्रणाली देखें:'
                    : 'Click "1-Click Login" on any department below to view its assigned grievances & resolution queue:'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {DEPARTMENT_DEMO_ACCOUNTS.map((dept) => {
                const IconComponent = dept.icon;
                const isLoggingThis = activeLoggingDept === dept.id;

                return (
                  <div
                    key={dept.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 shadow-sm transition-all flex flex-col justify-between gap-3 text-left"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold border ${dept.badgeColor}`}>
                          {dept.code}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500">{dept.zone}</span>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                          <IconComponent className="w-4 h-4 text-indigo-500" />
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                            {language === 'hi' ? dept.name : dept.deptNameEn}
                          </h3>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                            {dept.officer}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-[10px] font-mono space-y-0.5">
                        <div className="text-slate-600 dark:text-slate-300 truncate">
                          ID: <span className="font-bold text-slate-900 dark:text-white">{dept.email}</span>
                        </div>
                        <div className="text-slate-500">
                          पासवर्ड: <span className="text-amber-500 font-bold">{dept.password}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleQuickDepartmentLogin(dept)}
                      className={`w-full py-2 px-3 rounded-xl bg-gradient-to-r ${dept.btnColor} text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95 disabled:opacity-50`}
                    >
                      {isLoggingThis ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>लॉगिन हो रहा है...</span>
                        </>
                      ) : (
                        <>
                          <span>1-क्लिक लॉगिन ({dept.role === 'STAFF' ? 'स्टाफ' : dept.role})</span>
                          <ArrowRight className="w-3 h-3" />
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
