import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { 
  Briefcase, 
  Clock, 
  CheckCircle2, 
  Wrench, 
  AlertCircle, 
  MapPin, 
  ChevronRight,
  Filter,
  Camera,
  Upload,
  Building2,
  FileCheck2,
  Calendar,
  Layers,
  Search,
  RotateCcw,
  X
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { PriorityBadge } from '../components/PriorityBadge.jsx';
import { CategoryBadge } from '../components/CategoryBadge.jsx';
import { Modal } from '../components/Modal.jsx';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export const StaffDashboard = () => {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'resolved'
  const [searchQuery, setSearchQuery] = useState('');

  // Status Update Modal State
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [newStatus, setNewStatus] = useState('IN_PROGRESS');
  const [statusNotes, setStatusNotes] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolutionImageUrl, setResolutionImageUrl] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const proofFileInputRef = useRef(null);

  const handleProofFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast.error(language === 'hi' ? 'कृपया 8MB से कम साइज़ की फोटो चुनें।' : 'File size must be under 8MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      setResolutionImageUrl(uploadEvent.target.result);
      toast.success(language === 'hi' ? 'समाधान फोटो संलग्न हो गई!' : 'Resolution photo attached!');
    };
    reader.readAsDataURL(file);
  };

  const fetchStaffComplaints = async () => {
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
    fetchStaffComplaints();
  }, []);

  const openUpdateModal = (c) => {
    setSelectedComplaint(c);
    setNewStatus(c.status === 'ASSIGNED' ? 'IN_PROGRESS' : 'RESOLVED');
    setStatusNotes(c.status === 'IN_PROGRESS' ? 'मौके पर मरम्मत/सफाई कार्य सफलता पूर्वक पूर्ण किया गया।' : '');
    setResolutionNotes('गाज़ियाबाद नगर निगम विभागीय टीम द्वारा स्थल का पूर्ण निवारण कर दिया गया है। सड़क/सफाई सामान्य व सुगम।');
    setResolutionImageUrl('https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=800');
  };

  const handleQuickStartWork = async (c) => {
    try {
      const res = await api.updateComplaintStatus(c.id, {
        status: 'IN_PROGRESS',
        notes: language === 'hi' 
          ? 'विभागीय फील्ड टीम मौके पर पहुंची। मरम्मत/सफाई कार्य प्रारंभ कर दिया गया है।' 
          : 'Field team arrived on site. Remediation work is underway.',
      });
      if (res.success) {
        toast.success(
          language === 'hi'
            ? `कार्य प्रारंभ: टिकट #${c.ticketNumber} की स्थिति 'कार्य प्रगति पर (IN_PROGRESS)' कर दी गई!`
            : `Work Started: Ticket #${c.ticketNumber} is now IN_PROGRESS!`
        );
        fetchStaffComplaints();
      }
    } catch (err) {
      toast.error(err.message || 'Error starting work');
    }
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    setIsUpdating(true);
    try {
      if (newStatus === 'RESOLVED') {
        const res = await api.recordWorkDone(selectedComplaint.id, {
          actionTaken: statusNotes || 'विभागीय निवारण कार्य पूर्ण',
          notes: resolutionNotes || statusNotes,
          evidenceImageUrl: resolutionImageUrl,
        });
        if (res.success) {
          toast.success(
            language === 'hi'
              ? `शिकायत #${selectedComplaint.ticketNumber} का समाधान दर्ज कर लिया गया (RESOLVED)! यह अब निस्तारित सूची में समाहित हो गई है।`
              : `Complaint #${selectedComplaint.ticketNumber} marked RESOLVED! Moved to resolved archive.`
          );
          setSelectedComplaint(null);
          fetchStaffComplaints();
        }
      } else {
        const res = await api.updateComplaintStatus(selectedComplaint.id, {
          status: newStatus,
          notes: statusNotes,
        });

        if (res.success) {
          toast.success(
            language === 'hi'
              ? `शिकायत #${selectedComplaint.ticketNumber} की स्थिति ${newStatus} में अपडेट कर दी गई!`
              : `Complaint #${selectedComplaint.ticketNumber} updated to ${newStatus}!`
          );
          setSelectedComplaint(null);
          fetchStaffComplaints();
        }
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  // Separate Active/Unresolved Tasks vs Resolved Archive
  const activeTasks = complaints.filter(
    (c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED'
  );
  const resolvedTasks = complaints.filter(
    (c) => c.status === 'RESOLVED' || c.status === 'CLOSED'
  );

  const displayedList = (activeTab === 'active' ? activeTasks : resolvedTasks).filter((c) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.title.toLowerCase().includes(q) ||
      c.ticketNumber.toLowerCase().includes(q) ||
      (c.address && c.address.toLowerCase().includes(q))
    );
  });

  const dept = user?.department;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left">
      {/* 1. Department Interface Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0C2340] via-[#103055] to-[#0C2340] text-white border border-slate-700 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 font-mono font-bold text-xs border border-amber-500/30">
                {dept?.code || 'GNN-DEPT'}
              </span>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                ● {language === 'hi' ? 'विभागीय पोर्टल सक्रिय' : 'Department Console Active'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {dept?.name ? (language === 'hi' ? dept.nameHindi || dept.name : dept.name) : (language === 'hi' ? 'विभागीय कार्य डैशबोर्ड' : 'Department Grievance Console')}
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              {dept?.description || (language === 'hi' ? 'गाज़ियाबाद नगर निगम विभागीय कार्य निस्तारण, फील्ड टीम आवंटन एवं समाधान प्रमाण प्रबंधन।' : 'Grievance remediation, field dispatch, and proof recording console.')}
            </p>
          </div>

          {/* Department Head & Officer Details */}
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-700 text-xs space-y-1 shrink-0 min-w-[220px]">
            <div className="text-[10px] uppercase font-bold text-amber-400">
              {language === 'hi' ? 'लॉगिन अधिकारी / फील्ड इंस्पेक्टर' : 'Assigned Field Officer'}
            </div>
            <div className="font-bold text-white text-sm">{user?.fullName || 'विभागीय अधिकारी'}</div>
            <div className="text-[11px] text-slate-400">{user?.email}</div>
            {dept?.slaHours && (
              <div className="text-[11px] text-cyan-400 font-semibold pt-1 border-t border-slate-800">
                लक्ष्य SLA: <strong>{dept.slaHours} घंटे</strong> ({language === 'hi' ? 'समयबद्ध निस्तारण' : 'Resolution SLA'})
              </div>
            )}
          </div>
        </div>

        {/* Quick Department Stat Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800">
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400">कुल आवंटित कार्य</span>
            <div className="text-xl font-extrabold text-white mt-0.5">{complaints.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-amber-400">सक्रिय / प्रगति पर</span>
            <div className="text-xl font-extrabold text-amber-400 mt-0.5">{activeTasks.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-emerald-400">निस्तारित कार्य (Resolved)</span>
            <div className="text-xl font-extrabold text-emerald-400 mt-0.5">{resolvedTasks.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-cyan-400">विभागीय SLA दर</span>
            <div className="text-xl font-extrabold text-cyan-400 mt-0.5">
              {complaints.length > 0 ? Math.round((resolvedTasks.length / complaints.length) * 100) : 100}%
            </div>
          </div>
        </div>
      </div>

      {/* 2. Primary Tabs: Unresolved / Active vs Resolved Archive */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          {/* Active Tasks Tab */}
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all shadow-sm ${
              activeTab === 'active'
                ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-400/40'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{language === 'hi' ? 'सक्रिय एवं प्रगति पर कार्य' : 'Active & In-Progress Tasks'}</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-950 text-white font-mono">
              {activeTasks.length}
            </span>
          </button>

          {/* Resolved Archive Tab */}
          <button
            type="button"
            onClick={() => setActiveTab('resolved')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all shadow-sm ${
              activeTab === 'resolved'
                ? 'bg-emerald-500 text-slate-950 shadow-md ring-2 ring-emerald-400/40'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{language === 'hi' ? 'निस्तारित कार्य अभिलेखागार' : 'Resolved & Closed Archive'}</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-950 text-white font-mono">
              {resolvedTasks.length}
            </span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'hi' ? 'खोजें (टिकट, शीर्षक, पता)...' : 'Search complaints...'}
            className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 shadow-sm"
          />
        </div>
      </div>

      {/* 3. Section Explainer */}
      <div className="text-xs text-slate-500 flex items-center justify-between">
        <span>
          {activeTab === 'active'
            ? (language === 'hi'
                ? '📌 यह सक्रिय कार्य कतार है। केवल लंबित एवं वे शिकायतें जिनपर कार्य चल रहा है यहाँ दिखाई दे रही हैं।'
                : '📌 Active queue: Displays unresolved tickets assigned to your department currently underway.')
            : (language === 'hi'
                ? '✓ यह निस्तारित सूची है। जो कार्य पूर्ण हो चुके हैं वे प्रमाणिक फोटो व रिपोर्ट सहित यहाँ संग्रहित हैं।'
                : '✓ Resolved Archive: Completed works with resolution proof photos and citizen verification status.')}
        </span>
        <span className="font-semibold text-slate-600 dark:text-slate-400">
          प्रदर्शित: {displayedList.length} शिकायतें
        </span>
      </div>

      {/* 4. Complaints List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-16 text-slate-500 text-xs">
            {language === 'hi' ? 'विभागीय कार्य लोड हो रहे हैं...' : 'Loading department tasks...'}
          </div>
        ) : displayedList.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              {activeTab === 'active'
                ? (language === 'hi' ? 'कोई सक्रिय कार्य लंबित नहीं है!' : 'No Active Pending Tasks!')
                : (language === 'hi' ? 'अभी कोई निस्तारित कार्य नहीं है।' : 'No resolved tasks yet.')}
            </h3>
            <p className="text-xs text-slate-500">
              {activeTab === 'active'
                ? (language === 'hi' ? 'आपके विभाग की कतार में कोई अधूरी शिकायत नहीं है।' : 'Your department active queue is currently clear.')
                : (language === 'hi' ? 'जैसे ही आप किसी कार्य को RESOLVED करेंगे, वह यहाँ अभिलेखागार में दिखने लगेगा।' : 'Resolved issues will be archived here.')}
            </p>
          </div>
        ) : (
          displayedList.map((c) => (
            <div
              key={c.id}
              className={`p-5 rounded-3xl bg-white dark:bg-slate-900 border transition-all shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5 ${
                c.status === 'RESOLVED' || c.status === 'CLOSED'
                  ? 'border-emerald-500/30 hover:border-emerald-500/60 bg-emerald-50/20 dark:bg-emerald-950/10'
                  : 'border-slate-200 dark:border-slate-800 hover:border-amber-500/50'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Photo Thumbnail */}
                <div className="w-24 h-24 rounded-2xl bg-slate-950 overflow-hidden shrink-0 border border-slate-300 dark:border-slate-800 relative">
                  <img
                    src={
                      (c.status === 'RESOLVED' || c.status === 'CLOSED') && c.images?.find((i) => i.isResolution)?.url
                        ? c.images.find((i) => i.isResolution).url
                        : c.images?.[0]?.url || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=200'
                    }
                    alt={c.title}
                    className="w-full h-full object-cover"
                  />
                  {(c.status === 'RESOLVED' || c.status === 'CLOSED') && (
                    <span className="absolute bottom-1 right-1 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      समाधान प्रमाण
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-lg border border-cyan-500/20">
                      #{c.ticketNumber}
                    </span>
                    <CategoryBadge category={c.category} size="xs" />
                    <PriorityBadge priority={c.priority} size="xs" />
                    <StatusBadge status={c.status} size="xs" />
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white line-clamp-1">
                    {c.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{c.address || 'गाज़ियाबाद नगर निगम'}</span>
                    </span>
                    {c.zone && (
                      <span className="font-medium text-slate-600 dark:text-slate-300">
                        ज़ोन: <strong className="text-slate-900 dark:text-white">{c.zone}</strong>
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                    </span>
                  </div>

                  {/* If Resolved or Work Done exists, preview action taken */}
                  {c.workDoneReport && (
                    <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 text-[11px] text-emerald-800 dark:text-emerald-300">
                      <strong>कार्यवाही रिपोर्ट:</strong> {c.workDoneReport.actionTaken}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 shrink-0 md:flex-col md:items-end">
                {c.status === 'ASSIGNED' && (
                  <button
                    type="button"
                    onClick={() => handleQuickStartWork(c)}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                  >
                    <span>🚀 {language === 'hi' ? 'कार्य प्रारंभ करें (In Progress)' : 'Start Work'}</span>
                  </button>
                )}

                {c.status === 'IN_PROGRESS' && (
                  <button
                    type="button"
                    onClick={() => openUpdateModal(c)}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? '✓ कार्य पूर्ण व समाधान रिपोर्ट' : 'Complete & Resolve'}</span>
                  </button>
                )}

                {c.status === 'REOPENED' && (
                  <button
                    type="button"
                    onClick={() => handleQuickStartWork(c)}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? '⚠️ पुनः कार्य प्रारंभ करें' : 'Restart Work'}</span>
                  </button>
                )}

                {c.status === 'RESOLVED' && (
                  <div className="px-3 py-1.5 bg-amber-500/15 border border-amber-500/30 rounded-xl text-amber-700 dark:text-amber-300 font-bold text-xs flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    <span>{language === 'hi' ? 'नागरिक सत्यापन प्रतीक्षारत' : 'Awaiting Citizen Approval'}</span>
                  </div>
                )}

                {c.status === 'CLOSED' && (
                  <div className="px-3 py-1.5 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{language === 'hi' ? '✓ नागरिक द्वारा सत्यापित व बंद' : 'Verified & Closed'}</span>
                  </div>
                )}

                <Link
                  to={`/complaints/${c.id}`}
                  className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-colors"
                >
                  {language === 'hi' ? 'पूर्ण विवरण देखें →' : 'View Details →'}
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Update & Resolve Work Modal */}
      <Modal
        isOpen={!!selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
        title={`${language === 'hi' ? 'विभागीय कार्य पूर्ण व समाधान रिपोर्ट दर्ज करें' : 'Submit Remediation Report'}: #${selectedComplaint?.ticketNumber}`}
      >
        {selectedComplaint && (
          <form onSubmit={handleStatusSubmit} className="space-y-4 text-xs text-left">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                {language === 'hi' ? 'कार्य स्थिति चुनें (Status)' : 'Status'}
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold focus:outline-none focus:border-cyan-500"
              >
                <option value="IN_PROGRESS">IN_PROGRESS (कार्य प्रगति पर / फील्ड टीम मौके पर)</option>
                <option value="RESOLVED">RESOLVED (कार्य पूर्ण / समाधान रिपोर्ट व फोटो सहित)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                {language === 'hi' ? 'की गई कार्यवाही का विवरण (Action Taken)' : 'Action Taken'} *
              </label>
              <textarea
                required
                rows={2}
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                placeholder={
                  language === 'hi'
                    ? 'उदा. बिटुमिन मिक्स टीम द्वारा 4 टन डामर भराई एवं रोलर रोलिंग पूर्ण की गई।'
                    : 'e.g. Road patch team filled cavity with bitumen mix and leveled surface.'
                }
                className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            {newStatus === 'RESOLVED' && (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-500/30 space-y-3">
                <h4 className="font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{language === 'hi' ? 'समाधान का फोटो प्रमाण अनिवार्य' : 'Resolution Evidence Required'}</span>
                </h4>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    {language === 'hi' ? 'समाधान फोटो (Camera / File / URL) *' : 'Resolution Proof Photo (Camera / File / URL) *'}
                  </label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="url"
                      required
                      value={resolutionImageUrl}
                      onChange={(e) => setResolutionImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/... या अपलोड करें"
                      className="flex-1 px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 font-mono text-xs"
                    />
                    {resolutionImageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setResolutionImageUrl('');
                          if (proofFileInputRef.current) proofFileInputRef.current.value = '';
                          toast.success(language === 'hi' ? 'फोटो हटा दी गई!' : 'Photo removed!');
                        }}
                        className="p-2 rounded-xl bg-red-100 dark:bg-red-950/60 hover:bg-red-200 dark:hover:bg-red-900/80 text-red-600 dark:text-red-400 border border-red-300 dark:border-red-800 transition-colors shrink-0 flex items-center justify-center"
                        title={language === 'hi' ? 'गलत फोटो हटाएं' : 'Clear photo'}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => proofFileInputRef.current?.click()}
                      className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-sm transition-colors shrink-0 text-xs"
                      title={language === 'hi' ? 'कैमरा खोलें या फोटो चुनें' : 'Open camera or pick file'}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{language === 'hi' ? 'फोटो लें / अपलोड' : 'Upload / Camera'}</span>
                    </button>
                    <input
                      type="file"
                      ref={proofFileInputRef}
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={handleProofFileUpload}
                    />
                  </div>
                  {resolutionImageUrl && (
                    <div className="mt-2 relative inline-block">
                      <div className="relative w-32 h-20 rounded-lg overflow-hidden border border-emerald-300 dark:border-emerald-800 bg-slate-900">
                        <img src={resolutionImageUrl} alt="Proof Preview" className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold">
                          {language === 'hi' ? 'प्रमाण फोटो' : 'Proof'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setResolutionImageUrl('');
                          if (proofFileInputRef.current) proofFileInputRef.current.value = '';
                          toast.success(language === 'hi' ? 'फोटो हटा दी गई!' : 'Photo removed!');
                        }}
                        className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-md transition-transform hover:scale-110 flex items-center justify-center border border-white/20"
                        title={language === 'hi' ? 'गलत फोटो हटाएं' : 'Remove photo'}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    {language === 'hi' ? 'समाधान का संक्षिप्त विवरण *' : 'Remediation Summary Notes *'}
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    placeholder={
                      language === 'hi'
                        ? 'उदा. गड्ढे में डामर भराई पूर्ण। सड़क पूरी तरह समतल व सुरक्षित।'
                        : 'e.g. Surface restored. Road open to traffic.'
                    }
                    className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedComplaint(null)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold"
              >
                {language === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={isUpdating}
                className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl font-bold transition-all disabled:opacity-50"
              >
                {isUpdating ? (language === 'hi' ? 'अपडेट हो रहा है...' : 'Saving...') : language === 'hi' ? 'समाधान रिपोर्ट दर्ज करें' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
