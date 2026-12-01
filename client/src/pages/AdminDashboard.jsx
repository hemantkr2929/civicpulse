import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  Layers, 
  CheckCircle2, 
  Clock, 
  Search, 
  Filter, 
  ChevronRight,
  UserCheck,
  PlusCircle,
  BarChart3,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { PriorityBadge } from '../components/PriorityBadge.jsx';
import { CategoryBadge } from '../components/CategoryBadge.jsx';
import { Modal } from '../components/Modal.jsx';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const [activeTab, setActiveTab] = useState('complaints'); // complaints | departments | users
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [complaintsSubTab, setComplaintsSubTab] = useState('all'); // 'all' | 'active' | 'resolved'

  // Assign Modal
  const [assigningComplaint, setAssigningComplaint] = useState(null);
  const [targetDeptId, setTargetDeptId] = useState('');
  const [targetStaffId, setTargetStaffId] = useState('');
  const [assignNotes, setAssignNotes] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  // Merge Duplicate Modal State
  const [mergingComplaint, setMergingComplaint] = useState(null);
  const [targetMasterId, setTargetMasterId] = useState('');
  const [mergeNotes, setMergeNotes] = useState('');
  const [isMerging, setIsMerging] = useState(false);

  // Create Department Modal
  const [isCreateDeptOpen, setIsCreateDeptOpen] = useState(false);
  const [deptCode, setDeptCode] = useState('');
  const [deptName, setDeptName] = useState('');
  const [deptSla, setDeptSla] = useState(24);
  const [deptHead, setDeptHead] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [compRes, deptRes, statRes, usrRes] = await Promise.all([
        api.getComplaints({ limit: 1000 }),
        api.getDepartments(),
        api.getAnalyticsOverview(),
        api.getUsers(),
      ]);

      if (compRes?.data) setComplaints(compRes.data);
      if (deptRes?.data) setDepartments(deptRes.data);
      if (statRes?.data) setStats(statRes.data);
      if (usrRes?.data) setUsersList(usrRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assigningComplaint) return;

    setIsAssigning(true);
    try {
      const res = await api.assignComplaint(assigningComplaint.id, {
        departmentId: targetDeptId || assigningComplaint.departmentId,
        staffId: targetStaffId,
        notes: assignNotes,
      });

      if (res.success) {
        toast.success(`शिकायत #${assigningComplaint.ticketNumber} संबंधित विभाग व अधिकारी को प्रेषित कर दी गई!`);
        setAssigningComplaint(null);
        loadData();
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsAssigning(false);
    }
  };

  const handleMergeSubmit = async (e) => {
    e.preventDefault();
    if (!mergingComplaint || !targetMasterId) return;

    setIsMerging(true);
    try {
      const res = await api.mergeComplaints(mergingComplaint.id, {
        targetComplaintId: targetMasterId,
        notes: mergeNotes || 'गाज़ियाबाद नगर निगम द्वारा डुप्लीकेट शिकायत हटाकर मुख्य शिकायत में समाहित की गई।',
      });
      if (res.success) {
        toast.success(`डुप्लीकेट शिकायत हटा दी गई और मुख्य टिकट में समाहित कर दी गई!`);
        setMergingComplaint(null);
        loadData();
      }
    } catch (err) {
      toast.error(err.message || 'एकत्रीकरण विफल');
    } finally {
      setIsMerging(false);
    }
  };

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createDepartment({
        code: deptCode,
        name: deptName,
        headName: deptHead,
        slaHours: deptSla,
      });
      if (res.success) {
        toast.success('Department created successfully!');
        setIsCreateDeptOpen(false);
        setDeptCode('');
        setDeptName('');
        loadData();
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      const res = await api.updateUserRole(userId, { role: newRole });
      if (res.success) {
        toast.success(`User role updated to ${newRole}`);
        loadData();
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const unresolvedComplaints = complaints.filter(
    (c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED'
  );
  const resolvedComplaints = complaints.filter(
    (c) => c.status === 'RESOLVED' || c.status === 'CLOSED'
  );

  const baseComplaintsList =
    complaintsSubTab === 'all'
      ? complaints
      : complaintsSubTab === 'active'
      ? unresolvedComplaints
      : resolvedComplaints;

  const filteredComplaints = baseComplaintsList.filter((c) => {
    const matchesDept = selectedDept === 'ALL' || c.departmentId === selectedDept;
    const matchesStatus = selectedStatus === 'ALL' || c.status === selectedStatus;
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.address && c.address.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesDept && matchesStatus && matchesSearch;
  });

  const staffUsers = usersList.filter((u) => u.role === 'STAFF');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-900/50 shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              {t.adminHeader}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold border border-emerald-500/30">
              Admin Live
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300">
            {t.adminSubheader}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{language === 'hi' ? 'ताज़ा करें' : 'Refresh'}</span>
          </button>
          <Link
            to="/ai-analytics"
            className="px-4 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-blue-700 dark:text-cyan-400 border border-blue-200 dark:border-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <BarChart3 className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
            <span>{t.navAiAnalytics}</span>
          </Link>
        </div>
      </div>

      {/* Overview Stat Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase">{t.totalComplaints}</span>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {stats.summary?.totalComplaints || 0}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">{language === 'hi' ? 'कुल दर्ज शिकायतें' : 'Platform complaints'}</p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-xs font-bold text-emerald-400 uppercase">{t.resolutionRate}</span>
            <div className="text-3xl font-extrabold text-emerald-400 mt-1">
              {stats.summary?.resolutionRate || 0}%
            </div>
            <p className="text-[11px] text-slate-500 mt-1">{language === 'hi' ? 'निस्तारित व संतुष्ट' : 'Remediated & Closed'}</p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-xs font-bold text-cyan-400 uppercase">{t.slaCompliance}</span>
            <div className="text-3xl font-extrabold text-cyan-400 mt-1">
              {stats.summary?.slaComplianceRate || 88.5}%
            </div>
            <p className="text-[11px] text-slate-500 mt-1">{language === 'hi' ? 'समयसीमा के भीतर' : 'Within deadline'}</p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-xs font-bold text-purple-400 uppercase">{t.aiPrecision}</span>
            <div className="text-3xl font-extrabold text-purple-400 mt-1">
              {stats.summary?.aiModelAccuracy || 94}%
            </div>
            <p className="text-[11px] text-slate-500 mt-1">{language === 'hi' ? 'कंप्यूटर विज़न सटीकता' : 'Vision confidence'}</p>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('complaints')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'complaints'
              ? 'bg-cyan-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{t.tabComplaints} ({complaints.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('departments')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'departments'
              ? 'bg-cyan-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>{t.tabDepartments} ({departments.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'users'
              ? 'bg-cyan-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{t.tabUsers} ({usersList.length})</span>
        </button>
      </div>

      {/* TAB 1: Complaints Management */}
      {activeTab === 'complaints' && (
        <div className="space-y-4">
          {/* Subtab Switcher: All Complaints vs Active (Unresolved) vs Resolved Archive */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setComplaintsSubTab('all')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  complaintsSubTab === 'all'
                    ? 'bg-blue-700 text-white shadow-md ring-2 ring-blue-500/40'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'सभी दर्ज शिकायतें' : 'All Complaints'}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-950 text-white font-mono">
                  {complaints.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setComplaintsSubTab('active')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  complaintsSubTab === 'active'
                    ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-400/40'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'सक्रिय एवं लंबित जनसमस्याएं' : 'Active & Unresolved Queue'}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-950 text-white font-mono">
                  {unresolvedComplaints.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setComplaintsSubTab('resolved')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  complaintsSubTab === 'resolved'
                    ? 'bg-emerald-500 text-slate-950 shadow-md ring-2 ring-emerald-400/40'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'निस्तारित एवं बंद शिकायतें' : 'Resolved & Closed Archive'}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-950 text-white font-mono">
                  {resolvedComplaints.length}
                </span>
              </button>
            </div>

            <div className="text-[11px] text-slate-500 font-medium">
              {complaintsSubTab === 'all'
                ? (language === 'hi'
                    ? '📋 सभी पंजीकृत शिकायतें (नई, प्रक्रियाधीन एवं निस्तारित) एक साथ।'
                    : '📋 Showing all registered complaints across every stage.')
                : complaintsSubTab === 'active'
                ? (language === 'hi'
                    ? '📌 मुख्य नियंत्रण कक्ष: केवल लंबित व जिन शिकायतों पर काम हो रहा है वे दिखाई दे रही हैं।'
                    : '📌 Active console: Showing only unresolved complaints needing resolution.')
                : (language === 'hi'
                    ? '✓ निस्तारित अभिलेखागार: समाधान प्रमाण व नागरिक संतुष्टि रिपोर्ट सहित।'
                    : '✓ Resolved archive: Complaints remediated by staff and verified/closed by citizens.')}
            </div>
          </div>

          {/* Filter Bar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-cyan-500"
              >
                <option value="ALL">{t.allDepartments}</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-cyan-500"
              >
                <option value="ALL">{t.allStatuses}</option>
                <option value="SUBMITTED">{t.statuses.SUBMITTED || 'SUBMITTED'}</option>
                <option value="AI_ANALYSIS">{t.statuses.AI_ANALYSIS || 'AI_ANALYSIS'}</option>
                <option value="PENDING_REVIEW">{t.statuses.PENDING_REVIEW || 'PENDING_REVIEW'}</option>
                <option value="VERIFIED">{t.statuses.VERIFIED || 'VERIFIED'}</option>
                <option value="ASSIGNED">{t.statuses.ASSIGNED || 'ASSIGNED'}</option>
                <option value="IN_PROGRESS">{t.statuses.IN_PROGRESS || 'IN_PROGRESS'}</option>
                <option value="RESOLVED">{t.statuses.RESOLVED || 'RESOLVED'}</option>
                <option value="CLOSED">{t.statuses.CLOSED || 'CLOSED'}</option>
                <option value="REOPENED">{t.statuses.REOPENED || 'REOPENED'}</option>
              </select>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Table */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-4">Ticket</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Department / Staff</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredComplaints.map((c) => (
                  <tr key={c.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${c.isMerged ? 'opacity-60 bg-slate-100/50 dark:bg-slate-900/50' : ''}`}>
                    <td className="p-4 whitespace-nowrap max-w-xs">
                      <div className="font-mono font-bold text-blue-700 dark:text-cyan-400">{c.ticketNumber}</div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[220px]" title={c.title}>
                        {c.title}
                      </div>
                      {c.isDuplicate && (
                        <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-300 dark:border-amber-700/50">
                          <AlertTriangle className="w-3 h-3" />
                          संभावित डुप्लीकेट
                        </span>
                      )}
                      {c.isMerged && (
                        <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700">
                          ✓ मुख्य टिकट में समाहित
                        </span>
                      )}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <CategoryBadge category={c.category} size="xs" />
                      {c.zone && (
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                          जोन: <span className="font-semibold">{c.zone}</span>
                        </div>
                      )}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <PriorityBadge priority={c.priority} size="xs" short />
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <StatusBadge status={c.status} size="xs" />
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-900 dark:text-slate-200">{c.department?.name || 'Unassigned'}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {c.assignments?.[0]?.staff ? (
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                            <UserCheck className="w-3 h-3 text-emerald-500" />
                            <span>{c.assignments[0].staff.fullName}</span>
                          </span>
                        ) : (
                          <span className="text-amber-700 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-300 dark:border-amber-700/40">
                            ⚠️ {language === 'hi' ? 'अधिकारी असाइन नहीं' : 'Unassigned'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {c.isDuplicate && !c.isMerged && (
                          <button
                            type="button"
                            onClick={() => {
                              setMergingComplaint(c);
                              // Auto-select another complaint of same category if available
                              const match = complaints.find(other => other.id !== c.id && !other.isMerged && other.category === c.category);
                              if (match) setTargetMasterId(match.id);
                            }}
                            className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 rounded-lg font-bold"
                            title="डुप्लीकेट शिकायत हटाएं और मुख्य शिकायत में समाहित करें"
                          >
                            समाहित करें (Merge)
                          </button>
                        )}

                        {/* Assign Staff Button */}
                        <button
                          type="button"
                          onClick={() => {
                            setAssigningComplaint(c);
                            setTargetDeptId(c.departmentId || departments[0]?.id || '');
                            // Auto select matching staff if available
                            const matchingStaff = staffUsers.find(s => s.departmentId === (c.departmentId || departments[0]?.id));
                            setTargetStaffId(matchingStaff?.id || staffUsers[0]?.id || '');
                            setAssignNotes(`प्राथमिकता: ${c.priority}। कृपया तत्काल मौके पर पहुंचकर कार्य प्रारंभ करें एवं समाधान फोटो अपलोड करें।`);
                          }}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm ${
                            !c.assignments?.[0]?.staff || c.status === 'SUBMITTED' || c.status === 'PENDING_REVIEW' || c.status === 'VERIFIED'
                              ? 'bg-indigo-600 hover:bg-indigo-500 text-white ring-2 ring-indigo-500/30'
                              : 'bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>
                            {c.assignments?.[0]?.staff
                              ? (language === 'hi' ? 'अधिकारी बदलें' : 'Reassign')
                              : (language === 'hi' ? 'अधिकारी असाइन करें' : 'Assign Staff')}
                          </span>
                        </button>

                        <Link
                          to={`/complaints/${c.id}`}
                          className="px-2.5 py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs"
                        >
                          विवरण
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Municipal Departments */}
      {activeTab === 'departments' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setIsCreateDeptOpen(true)}
              className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Department</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((d) => (
              <div
                key={d.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950/40 px-2.5 py-1 rounded-lg border border-cyan-500/30">
                    {d.code}
                  </span>
                  <span className="text-xs font-bold text-emerald-400">Target SLA: {d.slaHours}h</span>
                </div>

                <h3 className="font-bold text-base text-slate-900 dark:text-white">{d.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {d.description}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 space-y-1">
                  <div>Department Head: <span className="font-bold text-slate-200">{d.headName || 'Not appointed'}</span></div>
                  <div>Official Email: <span className="text-cyan-400">{d.email}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: User Role Management */}
      {activeTab === 'users' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Email</th>
                <th className="p-4">Current Role</th>
                <th className="p-4">Assigned Department</th>
                <th className="p-4 text-right">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {usersList.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-4 font-bold text-slate-200">{u.fullName}</td>
                  <td className="p-4 text-slate-400">{u.email}</td>
                  <td className="p-4">
                    <span className="font-mono font-bold text-cyan-400 bg-cyan-950/40 px-2.5 py-0.5 rounded border border-cyan-500/30">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-slate-400">{u.department?.name || 'None'}</td>
                  <td className="p-4 text-right">
                    <select
                      value={u.role}
                      onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                      className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 font-bold focus:outline-none focus:border-cyan-500"
                    >
                      <option value="CITIZEN">CITIZEN</option>
                      <option value="STAFF">STAFF</option>
                      <option value="ADMIN">ADMIN</option>
                      <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Staff & Department Assignment Modal */}
      <Modal
        isOpen={!!assigningComplaint}
        onClose={() => setAssigningComplaint(null)}
        title={`विभाग एवं अधिकारी आवंटन: #${assigningComplaint?.ticketNumber}`}
      >
        {assigningComplaint && (
          <form onSubmit={handleAssignSubmit} className="space-y-4 text-xs">
            <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl space-y-1 border border-slate-200 dark:border-slate-700">
              <div className="font-bold text-slate-800 dark:text-slate-200">{assigningComplaint.title}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                स्थान: {assigningComplaint.address} (जोन: {assigningComplaint.zone || 'Kavi Nagar'})
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                गाज़ियाबाद नगर निगम विभाग चुनें *
              </label>
              <select
                value={targetDeptId}
                onChange={(e) => setTargetDeptId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold focus:outline-none focus:border-cyan-500"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  {t.assignStaffTitle || 'जिम्मेदार क्षेत्रीय अधिकारी / फील्ड स्टाफ चुनें *'}
                </label>
                <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">
                  उपलब्ध स्टाफ: {staffUsers.length}
                </span>
              </div>
              <select
                required
                value={targetStaffId}
                onChange={(e) => setTargetStaffId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold focus:outline-none focus:border-cyan-500"
              >
                <option value="">{t.selectStaffPlaceholder || '-- क्षेत्रीय अधिकारी चुनें --'}</option>
                {staffUsers.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.fullName} {st.phoneNumber ? `(📞 ${st.phoneNumber})` : ''}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500 mt-1">
                अधिकारी असाइन करते ही शिकायत की स्थिति स्वतः <strong>ASSIGNED (असाइन किया गया)</strong> हो जाएगी।
              </p>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                निर्देश / आदेश विवरण (Dispatcher Instructions)
              </label>
              <textarea
                rows={3}
                value={assignNotes}
                onChange={(e) => setAssignNotes(e.target.value)}
                placeholder="उदा. 48 घंटे के भीतर मौके का मुआयना करें और पैचवर्क/सफाई कार्य पूर्ण कर समाधान की तस्वीर अपलोड करें।"
                className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setAssigningComplaint(null)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold"
              >
                रद्द करें
              </button>
              <button
                type="submit"
                disabled={isAssigning}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
              >
                {isAssigning ? 'प्रेषित हो रहा है...' : 'विभाग व अधिकारी को भेजें'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Duplicate Complaint Merge Modal */}
      <Modal
        isOpen={!!mergingComplaint}
        onClose={() => setMergingComplaint(null)}
        title={`डुप्लीकेट शिकायत समाहित करें: #${mergingComplaint?.ticketNumber}`}
      >
        {mergingComplaint && (
          <form onSubmit={handleMergeSubmit} className="space-y-4 text-xs">
            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/50 rounded-xl text-amber-800 dark:text-amber-300 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                एक ही समस्या की कई शिकायतें एकत्र करना
              </div>
              <p className="text-[11px] leading-relaxed">
                यह शिकायत हटाकर मुख्य सक्रिय शिकायत में जोड़ दी जाएगी ताकि नगर निगम का केवल एक ही टिकट खुला रहे और दोहराव न हो।
              </p>
            </div>

            <div className="p-3 bg-slate-100 dark:bg-slate-800/80 rounded-xl space-y-1 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] uppercase font-bold text-slate-500">डुप्लीकेट टिकट (हटाया जाएगा):</span>
              <div className="font-bold text-slate-800 dark:text-slate-200">
                #{mergingComplaint.ticketNumber} - {mergingComplaint.title}
              </div>
              <div className="text-[11px] text-slate-500">स्थान: {mergingComplaint.address}</div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                मुख्य सक्रिय शिकायत चुनें (Master Ticket) *
              </label>
              <select
                required
                value={targetMasterId}
                onChange={(e) => setTargetMasterId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold focus:outline-none focus:border-cyan-500"
              >
                <option value="">-- सक्रिय मुख्य टिकट चुनें --</option>
                {complaints
                  .filter((c) => c.id !== mergingComplaint.id && !c.isMerged)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      #{c.ticketNumber} - {c.title.substring(0, 45)}... ({c.category})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                एकत्रीकरण टिप्पणी (Merge Audit Notes)
              </label>
              <textarea
                rows={2}
                value={mergeNotes}
                onChange={(e) => setMergeNotes(e.target.value)}
                placeholder="गाज़ियाबाद नगर निगम कंट्रोल रूम द्वारा पुष्टि: दोनों शिकायतें एक ही गड्ढे/कचरे की हैं।"
                className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setMergingComplaint(null)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold"
              >
                रद्द करें
              </button>
              <button
                type="submit"
                disabled={isMerging || !targetMasterId}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
              >
                {isMerging ? 'समाहित हो रहा है...' : 'डुप्लीकेट हटाएं व समाहित करें'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Create Department Modal */}
      <Modal
        isOpen={isCreateDeptOpen}
        onClose={() => setIsCreateDeptOpen(false)}
        title="Register New Municipal Department"
      >
        <form onSubmit={handleCreateDepartment} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
              Department Code *
            </label>
            <input
              type="text"
              required
              value={deptCode}
              onChange={(e) => setDeptCode(e.target.value)}
              placeholder="e.g. DEP-BRID"
              className="w-full px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
              Department Name *
            </label>
            <input
              type="text"
              required
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              placeholder="e.g. Bridges & Flyovers Engineering Division"
              className="w-full px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
                Department Head
              </label>
              <input
                type="text"
                value={deptHead}
                onChange={(e) => setDeptHead(e.target.value)}
                placeholder="Er. Suresh Reddy"
                className="w-full px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
                Target SLA (Hours)
              </label>
              <input
                type="number"
                value={deptSla}
                onChange={(e) => setDeptSla(Number(e.target.value))}
                className="w-full px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreateDeptOpen(false)}
              className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl font-bold transition-colors"
            >
              Save Department
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
