import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { 
  Search, 
  Clock, 
  MapPin, 
  Building2, 
  User, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight,
  ShieldCheck,
  FileCheck2,
  Calendar,
  RotateCcw
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { PriorityBadge } from '../components/PriorityBadge.jsx';
import { CategoryBadge } from '../components/CategoryBadge.jsx';
import { Modal } from '../components/Modal.jsx';
import toast from 'react-hot-toast';

const LIFECYCLE_STAGES = [
  'SUBMITTED',
  'VERIFIED',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
];

export const TrackStatusPage = () => {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTicket = searchParams.get('ticket') || '';

  const [ticketInput, setTicketInput] = useState(initialTicket);
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Department Staff should not use the citizen tracking interface; redirect to /staff
  useEffect(() => {
    if (user?.role === 'STAFF') {
      toast(
        language === 'hi'
          ? 'विभागीय कर्मचारी केवल अपने कार्य-आदेशों की प्रगति अपडेट कर सकते हैं। आपके लिए विभागीय डैशबोर्ड उपलब्ध है।'
          : 'Staff members update status via the Departmental Dashboard.',
        { icon: 'ℹ️' }
      );
      navigate('/staff', { replace: true });
    }
  }, [user, navigate, language]);

  const fetchStatus = async (ticketNo) => {
    if (!ticketNo || !ticketNo.trim()) {
      toast.error(language === 'hi' ? 'कृपया शिकायत संख्या दर्ज करें' : 'Please enter a ticket number');
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      // Use dedicated unauthenticated public tracking endpoint (No token required!)
      const res = await api.trackComplaint(ticketNo.trim());
      if (res.success && res.data) {
        setComplaint(res.data);
        setSearchParams({ ticket: res.data.ticketNumber });
      } else {
        setComplaint(null);
        toast.error(
          language === 'hi'
            ? `शिकायत संख्या "${ticketNo}" नहीं मिली। कृपया सही संख्या दर्ज करें।`
            : (t.trackNotFound || 'Ticket not found')
        );
      }
    } catch (err) {
      toast.error(
        language === 'hi'
          ? `शिकायत संख्या "${ticketNo}" नहीं मिली। कृपया सही संख्या दर्ज करें।`
          : (err.message || 'Ticket not found')
      );
      setComplaint(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialTicket) {
      fetchStatus(initialTicket);
    }
  }, [initialTicket]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchStatus(ticketInput);
  };

  const [isReopenModalOpen, setIsReopenModalOpen] = useState(false);
  const [reopenReasonText, setReopenReasonText] = useState('');
  const [isSubmittingCitizenAction, setIsSubmittingCitizenAction] = useState(false);

  const handleCitizenClose = async () => {
    if (!complaint) return;
    setIsSubmittingCitizenAction(true);
    try {
      const res = await api.citizenAction(complaint.id, {
        action: 'CLOSE',
        ticketNumber: complaint.ticketNumber,
      });
      if (res.success) {
        toast.success(
          language === 'hi'
            ? 'समाधान सत्यापित! शिकायत सफलतापूर्वक बंद (CLOSED) कर दी गई।'
            : 'Resolution confirmed! Ticket closed.'
        );
        fetchStatus(complaint.ticketNumber);
      }
    } catch (err) {
      toast.error(err.message || 'Action failed');
    } finally {
      setIsSubmittingCitizenAction(false);
    }
  };

  const handleCitizenReopenSubmit = async (e) => {
    e.preventDefault();
    if (!complaint || !reopenReasonText.trim()) {
      toast.error(language === 'hi' ? 'कृपया पुनः खोलने का कारण अवश्य लिखें।' : 'Please state the reason for reopening.');
      return;
    }
    setIsSubmittingCitizenAction(true);
    try {
      const res = await api.citizenAction(complaint.id, {
        action: 'REOPEN',
        ticketNumber: complaint.ticketNumber,
        reason: reopenReasonText.trim(),
      });
      if (res.success) {
        toast.success(
          language === 'hi'
            ? 'शिकायत पुनः निरीक्षण हेतु खोल दी गई (REOPENED)!'
            : 'Ticket reopened for re-inspection!'
        );
        setIsReopenModalOpen(false);
        setReopenReasonText('');
        fetchStatus(complaint.ticketNumber);
      }
    } catch (err) {
      toast.error(err.message || 'Action failed');
    } finally {
      setIsSubmittingCitizenAction(false);
    }
  };

  const mapStatusToStage = (status) => {
    if (!status) return 0;
    if (status === 'AI_ANALYSIS' || status === 'PENDING_REVIEW' || status === 'VERIFIED') return 1;
    const idx = LIFECYCLE_STAGES.indexOf(status);
    return idx >= 0 ? idx : 0;
  };

  const currentStageIndex = complaint ? mapStatusToStage(complaint.status) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-900/10 dark:bg-blue-950/60 border border-blue-600/30 text-blue-800 dark:text-cyan-300 text-xs font-bold uppercase tracking-wider shadow-sm">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
          <span>{t.trackTitle}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          {t.trackTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t.trackSubtitle}
        </p>

        {/* Search Bar Form */}
        <form onSubmit={handleSubmit} className="pt-4 flex flex-col sm:flex-row gap-2 max-w-lg mx-auto">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              required
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              placeholder={t.trackInputPlaceholder}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 dark:focus:border-cyan-500 shadow-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-blue-700 hover:bg-blue-800 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 font-bold text-sm rounded-xl transition-all shadow-md disabled:opacity-50 shrink-0"
          >
            {loading ? 'खोज रहे हैं...' : t.trackButton}
          </button>
        </form>

        {/* Quick Demo Pill Search */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs text-slate-500">
          <span>{language === 'hi' ? 'उदाहरण टिकट देखें:' : 'Try sample tickets:'}</span>
          {['GNN-2026-001', 'GNN-2026-002', 'GNN-2026-003'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setTicketInput(sample);
                fetchStatus(sample);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-blue-700 dark:text-cyan-400 font-mono font-bold transition-colors"
            >
              #{sample}
            </button>
          ))}
        </div>
      </div>

      {/* Results Display */}
      {complaint && (
        <div className="space-y-6 pt-4">
          {/* 1. Main Overview Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
            {complaint.isMerged && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 rounded-xl text-amber-900 dark:text-amber-300 flex items-center gap-2 text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  {language === 'hi'
                    ? 'सूचना: यह शिकायत डुप्लीकेट होने के कारण मुख्य शिकायत में समाहित कर दी गई है।'
                    : 'Notice: This complaint was identified as duplicate and merged into the primary master ticket.'}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-sm font-extrabold text-blue-700 dark:text-cyan-400 bg-blue-50 dark:bg-cyan-500/10 px-3 py-1 rounded-lg border border-blue-200 dark:border-cyan-500/30">
                  #{complaint.ticketNumber}
                </span>
                <CategoryBadge category={complaint.category} />
                <PriorityBadge priority={complaint.priority} />
                <StatusBadge status={complaint.status} size="md" />
              </div>

              <Link
                to={`/complaints/${complaint.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 dark:text-cyan-400 hover:underline"
              >
                <span>{language === 'hi' ? 'पूर्ण विवरण देखें' : 'View Full Ticket'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {complaint.title}
            </h2>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {complaint.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <MapPin className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0" />
                <span className="truncate">{complaint.address || 'गाज़ियाबाद (GPS लोकेशन)'}</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <Building2 className="w-4 h-4 text-indigo-500 shrink-0" />
                <span className="truncate">{complaint.department?.name || 'विभागीय समीक्षा'}</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <Clock className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{new Date(complaint.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* 2. Visual Stepper Tracker */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md overflow-x-auto">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6">
              {language === 'hi' ? 'समस्या निवारण प्रगति (Lifecycle Progress)' : 'Lifecycle Progress Stepper'}
            </h3>

            <div className="min-w-[650px] flex items-center justify-between relative px-2">
              <div className="absolute top-4 left-6 right-6 h-1 bg-slate-200 dark:bg-slate-800 -z-0" />
              <div
                className="absolute top-4 left-6 h-1 bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500 -z-0"
                style={{
                  width: `${Math.max(0, Math.min(100, (currentStageIndex / (LIFECYCLE_STAGES.length - 1)) * 100))}%`,
                }}
              />

              {LIFECYCLE_STAGES.map((stage, idx) => {
                const isCompleted = currentStageIndex >= idx;
                const isCurrent = currentStageIndex === idx;

                return (
                  <div key={stage} className="flex flex-col items-center relative z-10">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                        isCurrent
                          ? 'bg-blue-600 dark:bg-cyan-500 text-white dark:text-slate-950 ring-4 ring-blue-500/20 scale-110 shadow-lg'
                          : isCompleted
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                    </div>
                    <span
                      className={`text-[10px] font-bold mt-2 uppercase tracking-wider text-center ${
                        isCurrent
                          ? 'text-blue-700 dark:text-cyan-400'
                          : isCompleted
                          ? 'text-slate-800 dark:text-slate-200'
                          : 'text-slate-400'
                      }`}
                    >
                      {t.statuses[stage] || stage}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Work Done Report & Remediation Proof */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-emerald-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t.workDoneReportTitle}
              </h3>
            </div>

            {complaint.workDoneReport ? (
              <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-emerald-800 dark:text-emerald-300">
                    {language === 'hi' ? 'कार्यवाही विवरण:' : 'Action Taken:'} {complaint.workDoneReport.actionTaken}
                  </span>
                  {complaint.workDoneReport.completedAt && (
                    <span className="text-slate-500">
                      {new Date(complaint.workDoneReport.completedAt).toLocaleString()}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {complaint.workDoneReport.notes}
                </p>

                {complaint.workDoneReport.evidenceImageUrl && (
                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase block mb-1.5">
                      {language === 'hi' ? 'समाधान का फोटो प्रमाण (Evidence Photo):' : 'Remediation Proof:'}
                    </span>
                    <img
                      src={complaint.workDoneReport.evidenceImageUrl}
                      alt="Work Done Proof"
                      className="w-full max-w-sm rounded-xl aspect-video object-cover border border-slate-300 dark:border-slate-700"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-3">
                <Clock className="w-5 h-5 text-blue-500 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">
                    {complaint.status === 'RESOLVED' || complaint.status === 'CLOSED'
                      ? (language === 'hi' ? 'समस्या का निस्तारण पूर्ण हो चुका है।' : 'Remediation completed.')
                      : t.noWorkDoneYet}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {language === 'hi'
                      ? 'फील्ड अधिकारी द्वारा कार्य पूरा करने के बाद समाधान की तस्वीर व रिपोर्ट यहां अपडेट की जाएगी।'
                      : 'Field team update and resolution proof photograph will appear here once work is submitted.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Citizen Decision Box: Only Active when complaint is RESOLVED */}
          {complaint.status === 'RESOLVED' && (
            <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-2 border-cyan-500 shadow-xl space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">
                  {language === 'hi'
                    ? 'नागरिक सत्यापन एवं अंतिम निर्णय (Citizen Resolution Verification)'
                    : 'Citizen Resolution Verification & Final Decision'}
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {language === 'hi'
                  ? 'गाज़ियाबाद नगर निगम टीम द्वारा समाधान रिपोर्ट व फोटो दर्ज कर दी गई है। अब केवल आपके पास इसे संतुष्ट होकर बंद (CLOSED) करने या असंतुष्ट होने पर पुनः खोलने (REOPEN) का अधिकार है।'
                  : 'Remediation has been marked RESOLVED by field staff. As the citizen, you have the final authority to approve and CLOSE the ticket or request a REOPEN.'}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReopenModalOpen(true)}
                  disabled={isSubmittingCitizenAction}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 border border-orange-500/40 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.citizenReopenBtn || 'असंतुष्ट — पुनः खोलने का अनुरोध (Reopen)'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCitizenClose}
                  disabled={isSubmittingCitizenAction}
                  className="w-full sm:w-auto px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20"
                >
                  <CheckCircle2 className="w-4 h-4 text-slate-950" />
                  <span>{t.citizenCloseBtn || 'संतुष्ट — शिकायत बंद करें (Close)'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Ticket Closed Banner */}
          {complaint.status === 'CLOSED' && (
            <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs font-bold text-emerald-400">
                  {language === 'hi' ? 'शिकायत सफलतापूर्वक बंद (CLOSED)' : 'Ticket Successfully Closed'}
                </p>
                <p className="text-[11px] text-slate-400">
                  {language === 'hi'
                    ? 'नागरिक द्वारा कार्य की संतुष्टि के उपरांत टिकट बंद कर दिया गया है।'
                    : 'Remediation verified and confirmed by the citizen.'}
                </p>
              </div>
            </div>
          )}

          {/* 4. Audit Trail & Status History */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
              <span>{t.auditHistoryTitle}</span>
            </h3>

            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {complaint.statusHistory?.map((h) => (
                <div key={h.id} className="relative text-xs">
                  <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-blue-600 dark:bg-cyan-400 ring-4 ring-white dark:ring-slate-900" />
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {t.statuses[h.toStatus] || h.toStatus}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(h.createdAt).toLocaleDateString()} {new Date(h.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {h.notes && (
                    <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                      {h.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Not Found State */}
      {searched && !loading && !complaint && (
        <div className="text-center py-12 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 max-w-lg mx-auto">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            {language === 'hi' ? 'शिकायत नहीं मिली' : 'Complaint Not Found'}
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            {t.trackNotFound}
          </p>
          <Link
            to="/report"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 dark:bg-cyan-500 text-white dark:text-slate-950 font-bold text-xs rounded-xl shadow-md"
          >
            <span>{t.heroReportBtn}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Reopen Request Modal */}
      <Modal
        isOpen={isReopenModalOpen}
        onClose={() => setIsReopenModalOpen(false)}
        title={language === 'hi' ? 'शिकायत पुनः खोलने का अनुरोध (Request Reopen)' : 'Request Complaint Reopen'}
      >
        <form onSubmit={handleCitizenReopenSubmit} className="space-y-4 text-xs">
          <p className="text-slate-600 dark:text-slate-300">
            {language === 'hi'
              ? 'यदि फील्ड टीम द्वारा किया गया समाधान अधूरा या असंतोषजनक है, तो कृपया कारण बताएं। शिकायत को पुनः विभाग को री-इंस्पेक्शन हेतु भेजा जाएगा।'
              : 'If the remediation was incomplete or unsatisfactory, please explain why. The ticket will be reopened for re-inspection.'}
          </p>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              {language === 'hi' ? 'पुनः खोलने का कारण / विवरण *' : 'Justification Reason *'}
            </label>
            <textarea
              required
              rows={3}
              value={reopenReasonText}
              onChange={(e) => setReopenReasonText(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'उदा. गड्ढे की केवल मिट्टी से भराई की गई है, डामरीकरण नहीं हुआ। बारिश में फिर गड्ढा बन जाएगा...'
                  : 'e.g. The pothole was only filled with mud instead of bitumen asphalt...'
              }
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsReopenModalOpen(false)}
              className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold"
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={isSubmittingCitizenAction}
              className="px-5 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
            >
              {isSubmittingCitizenAction
                ? (language === 'hi' ? 'अनुरोध भेजा जा रहा है...' : 'Submitting...')
                : (language === 'hi' ? 'पुनः खोलने का अनुरोध भेजें' : 'Submit Reopen Request')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
