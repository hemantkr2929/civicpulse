import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { 
  PlusCircle, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  MapPin, 
  ChevronRight, 
  Search, 
  Layers, 
  ThumbsUp,
  ShieldCheck
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { PriorityBadge } from '../components/PriorityBadge.jsx';
import { CategoryBadge } from '../components/CategoryBadge.jsx';

export const CitizenDashboard = () => {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.getComplaints();
      if (res.success && res.data) {
        setComplaints(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const totalCount = complaints.length;
  const inProgressCount = complaints.filter(
    (c) => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED' || c.status === 'VERIFIED'
  ).length;
  const resolvedCount = complaints.filter(
    (c) => c.status === 'RESOLVED' || c.status === 'CLOSED'
  ).length;
  const pendingCount = complaints.filter(
    (c) => c.status === 'SUBMITTED' || c.status === 'AI_ANALYSIS' || c.status === 'PENDING_REVIEW'
  ).length;

  const filteredComplaints = complaints.filter((c) => {
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && c.status !== 'RESOLVED' && c.status !== 'CLOSED') ||
      (statusFilter === 'RESOLVED' && (c.status === 'RESOLVED' || c.status === 'CLOSED'));

    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.address && c.address.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 p-5 rounded-2xl bg-gradient-to-r from-blue-900 to-indigo-950 text-white shadow-md border border-blue-800/40">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              {t.brandName} — {t.navMyComplaints}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold border border-emerald-500/30">
              {language === 'hi' ? 'नागरिक पोर्टल' : 'Citizen Portal'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-200">
            {language === 'hi'
              ? `नमस्ते, ${user?.fullName || 'नागरिक'}। अपनी दर्ज शिकायतों की स्थिति, संबद्ध विभाग व समाधान की प्रगति लाइव ट्रैक करें।`
              : `Welcome back, ${user?.fullName || 'Citizen'}. Track your filed civic grievances and resolution progress in real time.`}
          </p>
        </div>

        <Link
          to="/report"
          className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-md flex items-center justify-center gap-2 transition-all self-start md:self-auto shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-slate-950" />
          <span>{t.navReport}</span>
        </Link>
      </div>

      {/* Metrics Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase">My Reports</span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{totalCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Total submitted tickets</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-400 uppercase">In Progress</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400">{inProgressCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Field teams deployed</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-400 uppercase">Resolved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400">{resolvedCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Successfully remediated</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Under Review</span>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-3xl font-extrabold text-slate-700 dark:text-slate-300">{pendingCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Pending verification</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 p-1 bg-slate-200 dark:bg-slate-900 rounded-xl border border-slate-300 dark:border-slate-800 w-full sm:w-auto">
          {['ALL', 'ACTIVE', 'RESOLVED'].map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                statusFilter === filter
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by ticket # or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-cyan-500 dark:text-white"
          />
        </div>
      </div>

      {/* Complaints List */}
      {loading ? (
        <div className="text-center py-16 text-slate-500 text-sm">Loading complaints...</div>
      ) : filteredComplaints.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-3xl p-8">
          <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            No complaints found
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
            You have not submitted any complaints matching this filter. Notice a pothole or broken streetlight? Report it now.
          </p>
          <Link
            to="/report"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-cyan-500 text-slate-950 font-bold text-xs rounded-xl shadow-md"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Submit a Civic Report</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredComplaints.map((c) => (
            <div
              key={c.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/40 shadow-sm hover:shadow-lg transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                {/* Thumbnail */}
                <div className="w-20 h-20 rounded-xl bg-slate-950 overflow-hidden shrink-0 border border-slate-800">
                  <img
                    src={c.images?.[0]?.url || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=200'}
                    alt={c.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">
                      {c.ticketNumber}
                    </span>
                    <CategoryBadge category={c.category} size="xs" />
                    <PriorityBadge priority={c.priority} size="xs" short />
                    <StatusBadge status={c.status} size="xs" />
                    {c.isMerged && (
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700">
                        ✓ मुख्य शिकायत में समाहित
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1 mb-1">
                    {c.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate max-w-xs">{c.address || 'गाज़ियाबाद'}</span>
                    </span>
                    {c.zone && (
                      <span className="font-medium text-slate-600 dark:text-slate-300">
                        जोन: <span className="font-bold">{c.zone}</span>
                      </span>
                    )}
                    {c.department && (
                      <span className="font-medium text-blue-700 dark:text-cyan-400">
                        विभाग: <span className="font-bold">{c.department.name}</span>
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                    </span>
                    {c.upvotesCount > 0 && (
                      <span className="flex items-center gap-1 text-cyan-500 font-semibold">
                        <ThumbsUp className="w-3 h-3" />
                        <span>{c.upvotesCount} नागरिकों का समर्थन</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="shrink-0 flex items-center gap-2">
                {c.status === 'RESOLVED' ? (
                  <Link
                    to={`/complaints/${c.id}`}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4 text-slate-950" />
                    <span>{language === 'hi' ? 'सत्यापित व बंद करें' : 'Verify & Close'}</span>
                  </Link>
                ) : (
                  <Link
                    to={`/complaints/${c.id}`}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <span>{language === 'hi' ? 'ट्रैक करें' : 'Track Lifecycle'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
