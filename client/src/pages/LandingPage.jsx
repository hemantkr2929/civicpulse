import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { 
  ShieldCheck, 
  Camera, 
  CheckCircle2, 
  MapPin, 
  ArrowRight, 
  Clock, 
  Users, 
  AlertTriangle,
  TrendingUp,
  FileCheck2,
  ChevronRight,
  Search
} from 'lucide-react';
import { CATEGORY_METADATA } from '../components/CategoryBadge.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { PriorityBadge } from '../components/PriorityBadge.jsx';
import { LeafletMap } from '../components/LeafletMap.jsx';

export const LandingPage = () => {
  const { language, t } = useLanguage();
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getComplaints({ limit: 4 }).catch(() => ({ data: [] })),
      api.getAnalyticsOverview().catch(() => ({ data: null })),
    ]).then(([compRes, statRes]) => {
      if (compRes?.data) setComplaints(compRes.data);
      if (statRes?.data) setStats(statRes.data.summary);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070D18] text-slate-900 dark:text-slate-100 transition-colors">
      {/* 1. Hero Section */}
      <section className="relative pt-12 pb-16 lg:pt-16 lg:pb-24 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold uppercase tracking-wider mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>{t.personalProjectNotice}</span>
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-5xl font-extrabold tracking-tight leading-[1.2] mb-6 text-slate-900 dark:text-white">
              {t.heroHeading1} <br />
              <span className="text-blue-700 dark:text-cyan-400">
                {t.heroHeading2}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
              {t.heroDescription}
            </p>

            {/* Action Buttons: Report, Track Status, Explore Map */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-10">
              <Link
                to="/report"
                className="w-full sm:w-auto px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Camera className="w-4 h-4" />
                <span>{t.heroReportBtn}</span>
              </Link>
              <Link
                to="/track"
                className="w-full sm:w-auto px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Search className="w-4 h-4 text-slate-300" />
                <span>{t.heroTrackBtn}</span>
              </Link>
              <Link
                to="/map"
                className="w-full sm:w-auto px-6 py-3 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t.heroMapBtn}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Real-Time Municipal Stats Counter */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-3">
              <div className="text-3xl font-extrabold text-blue-700 dark:text-cyan-400 mb-1">
                {stats?.totalComplaints || '1,420+'}
              </div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t.statsProcessed || 'Complaints Processed'}
              </p>
            </div>
            <div className="p-3">
              <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mb-1">
                {stats?.resolutionRate ? `${stats.resolutionRate}%` : '92.4%'}
              </div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t.statsResolved || 'Resolution Rate'}
              </p>
            </div>
            <div className="p-3">
              <div className="text-3xl font-extrabold text-slate-800 dark:text-slate-200 mb-1">
                {stats?.averageResolutionTimeHours ? `${stats.averageResolutionTimeHours}h` : '18.4h'}
              </div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t.statsSla || 'Average Resolution SLA'}
              </p>
            </div>
            <div className="p-3">
              <div className="text-3xl font-extrabold text-amber-600 dark:text-amber-400 mb-1">
                100+
              </div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t.statsAiConfidence || 'Active City Wards'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. The 4-Step Intelligent Civic Lifecycle */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-blue-700 dark:text-cyan-400 uppercase tracking-wider mb-2">
              पारदर्शी जनसुनवाई कार्यप्रणाली
            </h2>
            <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              समस्या दर्ज करने से समाधान तक के 4 सरल चरण
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 relative shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-700 dark:text-cyan-400 font-bold mb-4">
                1
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                फोटो व लाइव GPS लोकेशन
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                गड्ढे, कचरे या जलभराव की तस्वीर खींचें। गाज़ियाबाद के वार्ड व जोन सहित सटीक GPS पता स्वचालित दर्ज होता है।
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 relative shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold mb-4">
                2
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                संबंधित नगर निगम विभाग
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                शिकायत चुनते ही PWD, स्वास्थ्य, जलकल या प्रकाश विभाग का नाम व हेल्पलाइन तुरंत प्रदर्शित होती है।
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 relative shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400 font-bold mb-4">
                3
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                डुप्लीकेट पहचान व एकत्रीकरण
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                प्रणाली उसी स्थान की पूर्व दर्ज शिकायत की पहचान कर दोहराव रोकती है और एक सक्रिय मास्टर टिकट रखती है।
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 relative shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold mb-4">
                4
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                अधिकारी आवंटन व समाधान
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                कवि नगर, वसुंधरा आदि जोनल अधिकारियों को कार्य सौंपकर निस्तारण प्रमाण फोटो सहित नागरिक को सूचित किया जाता है।
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Supported Civic Problem Categories */}
      <section className="py-16 bg-slate-100/60 dark:bg-slate-900/30 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-xs font-bold text-cyan-500 dark:text-cyan-400 uppercase tracking-wider mb-2">
              Comprehensive Coverage
            </h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              6 Core Municipal Hazard Domains
            </h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.entries(CATEGORY_METADATA)
              .filter(([key]) => key !== 'OTHER')
              .map(([key, meta]) => {
                const Icon = meta.icon;
                return (
                  <div
                    key={key}
                    className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center flex flex-col items-center justify-center hover:border-cyan-500/40 hover:-translate-y-1 transition-all shadow-sm"
                  >
                    <div className={`w-12 h-12 rounded-xl ${meta.color} flex items-center justify-center mb-3`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-snug">
                      {meta.label}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      </section>

      {/* 5. Live Municipal Issue Feed & Interactive Map Teaser */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-xs font-bold text-cyan-500 dark:text-cyan-400 uppercase tracking-wider mb-2">
                Public Transparency
              </h2>
              <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                Live Civic Issues in City
              </h3>
            </div>
            <Link
              to="/map"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-cyan-500 dark:text-cyan-400 hover:underline"
            >
              <span>View Full Interactive Map</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {complaints.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-video bg-slate-950 overflow-hidden">
                    <img
                      src={c.images?.[0]?.url || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=500'}
                      alt={c.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <PriorityBadge priority={c.priority} short />
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-mono text-cyan-400 font-bold">
                        {c.ticketNumber}
                      </span>
                      <StatusBadge status={c.status} size="xs" />
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-2 mb-2 leading-snug">
                      {c.title}
                    </h4>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                      {c.description}
                    </p>

                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{c.address || 'Address registered'}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <Link
                    to={`/complaints/${c.id}`}
                    className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-colors"
                  >
                    <span>View Lifecycle Tracker</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
