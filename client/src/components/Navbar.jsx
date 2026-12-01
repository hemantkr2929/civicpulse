import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { 
  ShieldCheck, 
  MapPin, 
  PlusCircle, 
  Bell, 
  Sun, 
  Moon, 
  User, 
  LogOut, 
  Users, 
  Briefcase, 
  ChevronDown,
  LayoutDashboard,
  PhoneCall,
  Search,
  Languages,
  Lock
} from 'lucide-react';
import { NotificationDrawer } from './NotificationDrawer.jsx';

export const Navbar = () => {
  const { user, role, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 shadow-md">
      {/* 1. Tricolor Accent Top Ribbon */}
      <div className="h-1.5 w-full flex">
        <div className="w-1/3 bg-[#FF9933]" />
        <div className="w-1/3 bg-white" />
        <div className="w-1/3 bg-[#138808]" />
      </div>

      {/* 2. Top Civic Micro-Bar */}
      <div className="bg-[#081B33] text-slate-300 text-[11px] py-1 px-4 sm:px-8 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-amber-400">
            {language === 'hi' ? 'नागरिक तकनीक नवाचार पोर्टल' : 'Civic Technology Platform'}
          </span>
          <span className="hidden md:inline text-slate-500">•</span>
          <span className="hidden md:inline text-slate-300 font-medium">
            {language === 'hi' ? 'गाज़ियाबाद एवं स्मार्ट शहरी क्षेत्र' : 'Ghaziabad & Smart Urban Regions'}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1 text-slate-300">
            <PhoneCall className="w-3 h-3 text-emerald-400" />
            <span>{language === 'hi' ? 'हेल्पलाइन:' : 'Helpline:'} 1800-180-3012</span>
          </span>
          <span className="hidden sm:inline bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-bold">
            CM Helpline: 1076
          </span>
        </div>
      </div>

      {/* 3. Main Navigation Bar */}
      <nav className="bg-[#0C2340] dark:bg-[#071326] text-white border-b border-slate-700/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Brand Logo & Heading */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-blue-700 flex items-center justify-center shadow-md">
                <ShieldCheck className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base sm:text-lg tracking-tight text-white">
                    CivicPulse
                  </span>
                </div>
                <p className="text-[11px] text-amber-300/90 font-medium tracking-wide">
                  {language === 'hi' ? 'जनसमस्या निवारण एवं नागरिक सेवा' : 'Civic Grievance & Resolution Platform'}
                </p>
                <p className="text-[10px] text-slate-400 font-normal">
                  {language === 'hi' ? 'स्वतंत्र नागरिक सेवा मंच • गाज़ियाबाद' : 'Independent Civic Tech • Ghaziabad'}
                </p>
              </div>
            </Link>

            {/* Navigation Links */}
            <div className="hidden lg:flex items-center gap-1.5">
              <Link
                to="/map"
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 hover:text-amber-300 hover:bg-slate-800/60 rounded-lg transition-colors"
              >
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span>{t.navMap}</span>
              </Link>

              {/* Status Track Link - Available ONLY to Citizen/Public & Admin (Hidden for STAFF) */}
              {role !== 'STAFF' && (
                <Link
                  to="/track"
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 hover:text-amber-300 hover:bg-slate-800/60 rounded-lg transition-colors"
                >
                  <Search className="w-4 h-4 text-cyan-400" />
                  <span>{t.navTrack}</span>
                </Link>
              )}

              {role === 'CITIZEN' && (
                <Link
                  to="/citizen"
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 hover:text-amber-300 hover:bg-slate-800/60 rounded-lg transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-amber-400" />
                  <span>{t.navMyComplaints}</span>
                </Link>
              )}

              {role === 'STAFF' && (
                <Link
                  to="/staff"
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 hover:text-amber-300 hover:bg-slate-800/60 rounded-lg transition-colors"
                >
                  <Briefcase className="w-4 h-4 text-cyan-400" />
                  <span>{t.navStaffQueue}</span>
                </Link>
              )}

              {(role === 'ADMIN' || role === 'SUPER_ADMIN') && (
                <>
                  <Link
                    to="/admin"
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 hover:text-amber-300 hover:bg-slate-800/60 rounded-lg transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-purple-400" />
                    <span>{t.navAdmin}</span>
                  </Link>
                  <Link
                    to="/ai-analytics"
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 hover:text-amber-300 hover:bg-slate-800/60 rounded-lg transition-colors"
                  >
                    <Search className="w-4 h-4 text-cyan-400" />
                    <span>{t.navAiAnalytics}</span>
                  </Link>
                </>
              )}
            </div>

            {/* Actions: Report Issue (CITIZEN ONLY with Hover Tooltip), Language Toggle, Role, Theme */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Report Issue Button - ONLY for Citizens / Visitors (Hidden for Staff, Admin, Control Room) */}
              {(!user || role === 'CITIZEN') && (
                <div className="relative group">
                  <Link
                    to="/report"
                    className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#D97706] hover:bg-[#B45309] text-white rounded-xl shadow-md transition-all active:scale-95"
                  >
                    <PlusCircle className="w-4 h-4 text-white" />
                    <span className="hidden xs:inline">{t.navReport}</span>
                    <span className="xs:hidden">+</span>
                  </Link>

                  {/* Informative Hover Tooltip Card */}
                  <div className="absolute right-0 top-full mt-2 w-64 p-2.5 bg-slate-950/95 backdrop-blur-md border border-amber-500/40 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-50 text-left">
                    <div className="text-[11px] font-bold text-amber-400 flex items-center gap-1 mb-1">
                      <PlusCircle className="w-3.5 h-3.5 text-amber-400" />
                      <span>{language === 'hi' ? 'नई जनसमस्या दर्ज करें' : 'File New Civic Complaint'}</span>
                    </div>
                    <p className="text-[10px] text-slate-300 leading-snug">
                      {language === 'hi'
                        ? 'सड़क गड्ढे, कूड़ा, जल रिसाव या बंद स्ट्रीटलाइट की फोटो खींचें व लाइव GPS लोकेशन के साथ शिकायत दर्ज करें।'
                        : 'Capture defect photo & attach live GPS coordinates to dispatch directly to municipal teams.'}
                    </p>
                  </div>
                </div>
              )}

              {/* 1-Click Language Switcher (Hindi <-> English) */}
              <button
                type="button"
                onClick={toggleLanguage}
                className="px-2.5 py-1.5 rounded-xl bg-blue-950/80 hover:bg-blue-900 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
                title={language === 'hi' ? 'Switch website to English' : 'वेबसाइट को हिंदी में देखें'}
              >
                <Languages className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-mono">{language === 'hi' ? 'English' : 'हिंदी'}</span>
              </button>

              {/* Department / Role Badge when logged in */}
              {user && (
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-950/90 border border-blue-500/40 text-[11px] font-bold text-amber-300 shadow-sm">
                  <Briefcase className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate max-w-[150px]">
                    {role === 'STAFF'
                      ? (user?.department?.name ? user.department.name.split('(')[0] : (language === 'hi' ? 'विभागीय अधिकारी' : 'Staff Officer'))
                      : role === 'ADMIN'
                      ? (language === 'hi' ? 'कंट्रोल रूम (Admin)' : 'Admin Control')
                      : role === 'SUPER_ADMIN'
                      ? (language === 'hi' ? 'नगर आयुक्त' : 'Commissioner')
                      : (language === 'hi' ? 'नागरिक' : 'Citizen')}
                  </span>
                </div>
              )}

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title={isDark ? 'Light Theme' : 'Dark Theme'}
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-300" />}
              </button>

              {/* Notifications */}
              {user && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowNotifs(!showNotifs)}
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors relative"
                    title="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  </button>
                  <NotificationDrawer isOpen={showNotifs} onClose={() => setShowNotifs(false)} />
                </div>
              )}

              {/* User Avatar & Menu */}
              {user ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-800 transition-colors"
                  >
                    <img
                      src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                      alt={user.fullName}
                      className="w-8 h-8 rounded-full border border-amber-400/60 object-cover"
                    />
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-60 bg-[#0C2340] border border-slate-700 rounded-2xl shadow-2xl p-2 z-50">
                      <div className="px-3 py-2 border-b border-slate-800">
                        <p className="text-xs font-bold text-slate-100">{user.fullName}</p>
                        <p className="text-[11px] text-amber-400 font-mono font-medium">{user.role}</p>
                        <p className="text-[10px] text-slate-400">{user.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors mt-1"
                      >
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{language === 'hi' ? 'प्रोफ़ाइल एवं सेटिंग्स' : 'Profile Settings'}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserMenu(false);
                          logout();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors mt-1"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{t.logout}</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl transition-colors"
                >
                  {t.login}
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};
