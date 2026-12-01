import React from 'react';
import { ShieldCheck, Heart, Phone, MapPin, Search, FileText, ExternalLink, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';

export const Footer = () => {
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <footer className="bg-[#081325] border-t border-slate-800 text-slate-400 text-xs py-14 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* 1. About Project */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-700 flex items-center justify-center shadow-md">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
              </div>
              <span className="font-extrabold text-base text-white">
                CivicPulse
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              {t.footerAboutDesc}
            </p>
            <div className="pt-1 flex items-center gap-2 text-slate-400 text-[11px]">
              <span>नागरिक सेवा एवं जनसमस्या समाधान मंच</span>
            </div>
          </div>

          {/* 2. Quick Platform Links */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
              {t.footerQuickLinks}
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <Link to="/track" className="hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{t.trackTitle}</span>
                </Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t.navReport}</span>
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t.navMap}</span>
                </Link>
              </li>
              <li>
                <Link to="/citizen" className="hover:text-amber-300 transition-colors">
                  {t.navMyComplaints}
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-amber-300 transition-colors">
                  {t.navAdmin}
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. Civic Problem Domains */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
              {t.footerCivicDomains}
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>{t.categories.POTHOLE}</li>
              <li>{t.categories.GARBAGE_ACCUMULATION}</li>
              <li>{t.categories.WATER_LEAKAGE}</li>
              <li>{t.categories.BROKEN_STREETLIGHT}</li>
              <li>{t.categories.DRAINAGE_PROBLEM}</li>
              <li>{t.categories.DAMAGED_INFRASTRUCTURE}</li>
            </ul>
          </div>

          {/* 4. Emergency & Civic Helplines */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
              {t.footerHelplines}
            </h4>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  {language === 'hi' ? 'नागरिक शिकायत टोल-फ्री' : 'Civic Grievance Toll-Free'}
                </span>
                <span className="font-bold text-emerald-400 text-sm">1800-180-3012</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  {language === 'hi' ? 'मुख्यमंत्री जनसुनवाई हेल्पलाइन' : 'CM Jan Sunwai Helpline'}
                </span>
                <span className="font-bold text-amber-400 text-sm">1076</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span>पुलिस: <strong className="text-white">112</strong></span>
                <span>एम्बुलेंस: <strong className="text-white">108</strong></span>
                <span>महिला: <strong className="text-white">1090</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer Banner Box */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 text-[11px] leading-relaxed text-slate-400">
          <p className="font-medium">
            <strong className="text-amber-400">{language === 'hi' ? 'महत्वपूर्ण सूचना / अस्वीकरण:' : 'Project Disclaimer:'} </strong>
            {t.footerDisclaimer}
          </p>
        </div>

        {/* Bottom Strip */}
        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="text-slate-500 text-center sm:text-left">
            &copy; 2026 CivicPulse AI. {t.footerBuiltWith}
          </p>
          <div className="flex items-center gap-4 text-slate-400">
            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>{language === 'hi' ? 'English में देखें' : 'हिंदी में देखें'}</span>
            </button>
            <span className="text-slate-600">•</span>
            <span className="font-mono text-[11px] text-slate-500">v2.4.0-prod</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
