import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  User, 
  Building2, 
  ThumbsUp, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle, 
  History, 
  ShieldAlert, 
  Layers, 
  Camera, 
  Share2,
  FileCheck2,
  Wrench,
  Search,
  Upload,
  X
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { PriorityBadge } from '../components/PriorityBadge.jsx';
import { CategoryBadge } from '../components/CategoryBadge.jsx';
import { LeafletMap } from '../components/LeafletMap.jsx';
import { Modal } from '../components/Modal.jsx';
import toast from 'react-hot-toast';

const LIFECYCLE_STAGES = [
  'SUBMITTED',
  'AI_ANALYSIS',
  'PENDING_REVIEW',
  'VERIFIED',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
];

export const ComplaintDetailPage = () => {
  const { id } = useParams();
  const { user, role } = useAuth();
  const { language, t } = useLanguage();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isUpvoting, setIsUpvoting] = useState(false);

  // Reopen Modal State
  const [isReopenOpen, setIsReopenOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [evidenceImageUrl, setEvidenceImageUrl] = useState('');
  const [isReopening, setIsReopening] = useState(false);

  // Work Done Modal State (Staff / Admin)
  const [isWorkDoneOpen, setIsWorkDoneOpen] = useState(false);
  const [workAction, setWorkAction] = useState('मौके पर पैचवर्क एवं डामरीकरण कार्य पूर्ण');
  const [workNotes, setWorkNotes] = useState('फील्ड टीम द्वारा स्थल का निरीक्षण कर समस्या का समाधान कर दिया गया है।');
  const [workProofImage, setWorkProofImage] = useState('https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=800');
  const [workEquipment, setWorkEquipment] = useState('Road Roller UP-14, Asphalt Compactor');
  const [isSubmittingWork, setIsSubmittingWork] = useState(false);
  const workProofFileInputRef = useRef(null);

  const handleWorkProofUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast.error('File size must be under 8MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      setWorkProofImage(uploadEvent.target.result);
      toast.success(language === 'hi' ? 'समाधान फोटो संलग्न हो गई!' : 'Proof photo attached!');
    };
    reader.readAsDataURL(file);
  };

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const res = await api.getComplaintById(id);
      if (res.success && res.data) {
        setComplaint(res.data);
      }
    } catch (err) {
      toast.error('Failed to load complaint details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleUpvote = async () => {
    if (!complaint) return;
    setIsUpvoting(true);
    try {
      const res = await api.upvoteComplaint(complaint.id);
      if (res.success) {
        setComplaint((prev) => ({ ...prev, upvotesCount: res.data.upvotesCount }));
        toast.success('You supported this civic report!');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsUpvoting(false);
    }
  };

  const handleReopenSubmit = async (e) => {
    e.preventDefault();
    if (!reopenReason) {
      toast.error(language === 'hi' ? 'कृपया पुनः खोलने का कारण दर्ज करें।' : 'Please state the justification reason for reopening.');
      return;
    }
    setIsReopening(true);
    try {
      const res = await api.citizenAction(complaint.id, {
        action: 'REOPEN',
        reason: reopenReason,
      });
      if (res.success) {
        toast.success(language === 'hi' ? 'शिकायत पुनः समीक्षा हेतु खोल दी गई।' : 'Complaint reopened for reinspection.');
        setIsReopenOpen(false);
        fetchDetail();
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsReopening(false);
    }
  };

  const handleCloseTicket = async () => {
    try {
      const res = await api.citizenAction(complaint.id, {
        action: 'CLOSE',
        feedbackComments: 'नागरिक द्वारा समाधान सत्यापित व संतुष्टि दर्ज की गई।',
      });
      if (res.success) {
        toast.success(
          language === 'hi'
            ? 'शिकायत सफलतापूर्वक बंद (CLOSED) कर दी गई। सहयोग के लिए धन्यवाद!'
            : 'Ticket marked as closed. Thank you for making the city better!'
        );
        fetchDetail();
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRecordWorkDone = async (e) => {
    e.preventDefault();
    if (!workAction || !workNotes) {
      toast.error('कृपया कार्य का विवरण अवश्य भरें');
      return;
    }
    setIsSubmittingWork(true);
    try {
      const res = await api.recordWorkDone(complaint.id, {
        actionTaken: workAction,
        notes: workNotes,
        evidenceImageUrl: workProofImage,
        equipmentUsed: workEquipment ? workEquipment.split(',').map((s) => s.trim()) : undefined,
      });
      if (res.success) {
        toast.success(language === 'hi' ? 'कार्य रिपोर्ट दर्ज कर ली गई और स्थिति RESOLVED कर दी गई!' : 'Work report recorded!');
        setIsWorkDoneOpen(false);
        fetchDetail();
      }
    } catch (err) {
      toast.error(err.message || 'Error recording work report');
    } finally {
      setIsSubmittingWork(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-500 text-sm">Loading ticket lifecycle data...</div>;
  }

  if (!complaint) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold mb-2">Complaint Record Not Found</h2>
        <Link to="/citizen" className="text-cyan-400 font-bold hover:underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  // Calculate lifecycle stage index
  const currentStageIndex = LIFECYCLE_STAGES.indexOf(complaint.status);
  const isSpecialState = complaint.status === 'REOPENED' || complaint.status === 'REJECTED';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Back Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to={role === 'STAFF' ? '/staff' : role === 'ADMIN' ? '/admin' : '/citizen'}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-cyan-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portal</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUpvote}
            disabled={isUpvoting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-cyan-500/30 text-xs font-bold transition-all shadow-sm"
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>Support Report ({complaint.upvotesCount})</span>
          </button>
        </div>
      </div>

      {/* Header Info Banner */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        {complaint.isMerged && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 rounded-xl text-amber-900 dark:text-amber-300 flex items-center gap-2 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              <strong>सूचना:</strong> यह शिकायत डुप्लीकेट होने के कारण नगर निगम द्वारा मुख्य टिकट में समाहित (Merged) कर दी गई है। अब केवल मुख्य टिकट पर कार्य प्रगतिशील है।
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-sm font-extrabold text-blue-700 dark:text-cyan-400 bg-blue-50 dark:bg-cyan-500/10 px-2.5 py-1 rounded-lg border border-blue-200 dark:border-cyan-500/30">
            #{complaint.ticketNumber}
          </span>
          <CategoryBadge category={complaint.category} />
          <PriorityBadge priority={complaint.priority} />
          <StatusBadge status={complaint.status} size="md" />
          {complaint.zone && (
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700">
              गाज़ियाबाद जोन: {complaint.zone}
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          {complaint.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
            <span>{complaint.address || 'गाज़ियाबाद (GPS लोकेशन)'}</span>
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>दर्ज दिनांक: {new Date(complaint.createdAt).toLocaleString()}</span>
          </span>
          {complaint.department && (
            <span className="flex items-center gap-1 text-slate-800 dark:text-slate-200 font-medium">
              <Building2 className="w-3.5 h-3.5 text-indigo-500" />
              <span>संबद्ध विभाग: <strong>{complaint.department.name}</strong></span>
            </span>
          )}
          {complaint.assignments?.[0]?.staff && (
            <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
              <User className="w-3.5 h-3.5 text-emerald-500" />
              <span>क्षेत्रीय अधिकारी: <strong>{complaint.assignments[0].staff.fullName}</strong></span>
            </span>
          )}
        </div>
      </div>

      {/* 2. Visual Complaint Lifecycle Stepper */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6">
          Civic Complaint Lifecycle Progress Tracker
        </h3>

        {isSpecialState ? (
          <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-orange-400 shrink-0" />
            <div>
              <p className="font-bold text-orange-400 text-sm">
                Special Status Active: {complaint.status}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                {complaint.status === 'REOPENED'
                  ? `Citizen requested ticket reopening: "${complaint.reopenReason || 'Remediation incomplete'}"`
                  : 'Ticket rejected due to invalid evidence or non-municipal domain.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="min-w-[680px] flex items-center justify-between relative">
            {/* Connecting Track */}
            <div className="absolute top-4 left-6 right-6 h-1 bg-slate-200 dark:bg-slate-800 -z-0" />
            <div
              className="absolute top-4 left-6 h-1 bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500 -z-0"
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
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                      isCurrent
                        ? 'bg-cyan-500 text-slate-950 ring-4 ring-cyan-500/30 scale-110 shadow-lg shadow-cyan-500/50'
                        : isCompleted
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span
                    className={`text-[10px] font-bold mt-2 uppercase tracking-wider text-center ${
                      isCurrent
                        ? 'text-cyan-400'
                        : isCompleted
                        ? 'text-slate-800 dark:text-slate-200'
                        : 'text-slate-400'
                    }`}
                  >
                    {stage.replace('_', ' ')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Two-Column Layout: Evidence & AI Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Visual Evidence (Citizen Image + Resolution Proof) */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
              <span>{language === 'hi' ? 'शिकायत का फ़ोटो प्रमाण' : 'Reported Incident Photo Evidence'}</span>
            </h3>

            {/* Original Reported Image */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 aspect-video shadow-inner">
              <img
                src={complaint.images?.find((img) => !img.isResolution)?.url || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800'}
                alt="Civic issue evidence"
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="font-bold text-slate-400 block mb-1 uppercase text-[10px]">
                Citizen Report Description:
              </span>
              {complaint.description}
            </p>
          </div>

          {/* Resolution Proof Card (If available) */}
          {complaint.images?.some((img) => img.isResolution) && (
            <div className="p-6 rounded-3xl bg-emerald-950/20 border border-emerald-500/30 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Verified Remediation Proof Photo</span>
              </h3>
              <div className="rounded-2xl overflow-hidden border border-emerald-500/30 max-h-72">
                <img
                  src={complaint.images.find((img) => img.isResolution).url}
                  alt="Resolution proof"
                  className="w-full h-full object-cover"
                />
              </div>
              {complaint.resolutionNotes && (
                <p className="text-xs text-slate-300 bg-emerald-950/40 p-3 rounded-xl border border-emerald-500/20">
                  <span className="font-bold text-emerald-400 block text-[10px] uppercase">
                    Department Staff Resolution Notes:
                  </span>
                  {complaint.resolutionNotes}
                </p>
              )}
            </div>
          )}

          {/* Work Done Report Card (When available) */}
          {complaint.workDoneReport && (
            <div className="p-6 rounded-3xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-300 dark:border-emerald-700/60 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>किए गए कार्य एवं निवारण की रिपोर्ट (Work Done Report)</span>
                </h3>
                <span className="text-[10px] text-slate-500 font-mono">
                  {complaint.workDoneReport.completedAt && new Date(complaint.workDoneReport.completedAt).toLocaleString()}
                </span>
              </div>

              <div className="text-xs space-y-2">
                <div className="font-bold text-slate-900 dark:text-white">
                  कार्यवाही: <span className="text-emerald-700 dark:text-emerald-400">{complaint.workDoneReport.actionTaken}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed bg-white/70 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  {complaint.workDoneReport.notes}
                </p>
                {complaint.workDoneReport.staffName && (
                  <div className="text-[11px] text-slate-500">
                    अधिकारी / स्टाफ: <strong className="text-slate-800 dark:text-slate-200">{complaint.workDoneReport.staffName}</strong>
                  </div>
                )}
                {complaint.workDoneReport.equipmentUsed && complaint.workDoneReport.equipmentUsed.length > 0 && (
                  <div className="text-[11px] text-slate-500">
                    उपकरण: {complaint.workDoneReport.equipmentUsed.join(', ')}
                  </div>
                )}
              </div>

              {complaint.workDoneReport.evidenceImageUrl && (
                <div className="pt-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    समाधान का फोटो प्रमाण (Remediation Evidence):
                  </span>
                  <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 max-h-72">
                    <img
                      src={complaint.workDoneReport.evidenceImageUrl}
                      alt="Work resolution proof"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Staff / Admin Action: Record Work Done (Only when not already resolved or closed) */}
          {(role === 'STAFF' || role === 'ADMIN' || role === 'SUPER_ADMIN') &&
            complaint.status !== 'CLOSED' &&
            complaint.status !== 'RESOLVED' && (
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                    विभागीय फील्ड एक्शन (Staff Action)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    समस्या पर मौके पर किया गया कार्य एवं समाधान प्रमाण फोटो अपलोड करें।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsWorkDoneOpen(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0 shadow-sm"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>कार्य रिपोर्ट दर्ज करें</span>
                </button>
              </div>
            )}

          {/* Citizen Resolution Verification Actions */}
          {complaint.status === 'RESOLVED' && (
            <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-2 border-cyan-500 shadow-xl space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">
                  {language === 'hi'
                    ? 'नागरिक सत्यापन एवं अंतिम निर्णय (Citizen Resolution Verification)'
                    : 'Citizen Resolution Verification & Final Decision'}
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {language === 'hi'
                  ? 'विभागीय टीम द्वारा कार्य पूर्ण कर समाधान की तस्वीर अपलोड कर दी गई है। कृपया समाधान की जांच करें। अब केवल आपके पास इसे बंद (CLOSED) करने या असंतुष्ट होने पर पुनः खोलने (REOPEN) का अधिकार है।'
                  : 'The municipal field team has completed the remediation work and submitted photo evidence. As the citizen, you now have the final authority to approve and CLOSE the ticket or request a REOPEN.'}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReopenOpen(true)}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 border border-orange-500/40 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.citizenReopenBtn || 'असंतुष्ट — पुनः खोलने का अनुरोध (Reopen)'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseTicket}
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
        </div>

        {/* Right Column: Department Routing & Location Map */}
        <div className="space-y-6">
          {/* Priority & Department Allocation Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {language === 'hi' ? 'विभागीय आवंटन एवं प्राथमिकता निर्धारण' : 'Department Dispatch & Priority Assessment'}
                </h3>
              </div>
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                SLA: {complaint.department?.slaHours || 24}h
              </span>
            </div>

            {/* Department Info Box */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">{language === 'hi' ? 'संबद्ध विभाग:' : 'Assigned Division:'}</span>
                <span className="font-bold text-slate-900 dark:text-white">{complaint.department?.name || 'नगर निकाय नियंत्रण कक्ष'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">{language === 'hi' ? 'प्राथमिकता स्तर:' : 'Priority Level:'}</span>
                <PriorityBadge priority={complaint.priority} />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">{language === 'hi' ? 'प्रशासनिक ज़ोन:' : 'Administrative Zone:'}</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{complaint.zone || 'सिटी ज़ोन'}</span>
              </div>
            </div>

            {/* Dispatch Notes / Action Plan */}
            <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <span className="text-[10px] font-bold text-blue-700 dark:text-cyan-400 uppercase block mb-1">
                {language === 'hi' ? 'प्राथमिकता एवं स्थल मूल्यांकन:' : 'Field Triage & Inspection Notes:'}
              </span>
              {complaint.aiPrediction?.aiSummary || (language === 'hi'
                ? 'शिकायत को स्थल निरीक्षण एवं कार्य आवंटन हेतु संबंधित क्षेत्रीय डिवीजन को प्रेषित किया गया है।'
                : 'Complaint registered and routed to the municipal division for field action.')}
            </div>
          </div>

          {/* Location Map Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span>Incident Location</span>
            </h3>
            <div className="h-56 rounded-2xl overflow-hidden">
              <LeafletMap
                center={[complaint.latitude, complaint.longitude]}
                zoom={15}
                selectedPosition={[complaint.latitude, complaint.longitude]}
                height="224px"
              />
            </div>
            <p className="text-xs text-slate-400">
              📍 {complaint.address || 'Address registered by GPS'}
            </p>
          </div>

          {/* Chronological Status History */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-4 h-4 text-cyan-400" />
              <span>Audit Trail & Status History</span>
            </h3>

            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
              {complaint.statusHistory?.map((h) => (
                <div key={h.id} className="relative text-xs">
                  <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-cyan-400 ring-4 ring-slate-900" />
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-bold text-slate-200">{h.toStatus}</span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(h.createdAt).toLocaleDateString()} {new Date(h.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {h.notes && <p className="text-slate-400 leading-relaxed">{h.notes}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Citizen Reopen Request Modal */}
      <Modal
        isOpen={isReopenOpen}
        onClose={() => setIsReopenOpen(false)}
        title="Request Complaint Reopening"
      >
        <form onSubmit={handleReopenSubmit} className="space-y-4 text-xs">
          <p className="text-slate-400">
            If the issue was not remediated properly, please state the unresolved details and optionally provide a new photograph for city inspectors.
          </p>

          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
              Justification Reason *
            </label>
            <textarea
              required
              rows={3}
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="e.g. The pothole was only filled with loose sand and washed away in the evening rain..."
              className="w-full px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
              Evidence Image URL (Optional)
            </label>
            <input
              type="url"
              value={evidenceImageUrl}
              onChange={(e) => setEvidenceImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsReopenOpen(false)}
              className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isReopening}
              className="px-5 py-2 bg-orange-500 hover:bg-orange-400 text-slate-950 rounded-xl font-bold transition-colors disabled:opacity-50"
            >
              {isReopening ? 'Submitting...' : 'Confirm Reopen Request'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Staff Record Work Done Modal */}
      <Modal
        isOpen={isWorkDoneOpen}
        onClose={() => setIsWorkDoneOpen(false)}
        title="किए गए कार्य एवं समाधान की रिपोर्ट (Log Work Done Report)"
      >
        <form onSubmit={handleRecordWorkDone} className="space-y-4 text-xs">
          <p className="text-slate-400">
            शिकायत #{complaint.ticketNumber} पर फील्ड टीम द्वारा किए गए निवारण कार्य, प्रयुक्त सामग्री एवं फोटो प्रमाण दर्ज करें।
          </p>

          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
              की गई कार्यवाही (Action Taken) *
            </label>
            <input
              type="text"
              required
              value={workAction}
              onChange={(e) => setWorkAction(e.target.value)}
              placeholder="उदा. गड्ढे में हॉट-मिक्स डामर भराई एवं रोलर कॉम्पैक्शन पूर्ण"
              className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-semibold focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
              विस्तृत कार्य विवरण एवं नोट्स (Work Details & Observations) *
            </label>
            <textarea
              required
              rows={3}
              value={workNotes}
              onChange={(e) => setWorkNotes(e.target.value)}
              placeholder="उदा. मौके पर 20 वर्गमीटर क्षेत्र में बिटुमिन पैचवर्क पूर्ण किया गया और यातायात सुचारू कर दिया गया है।"
              className="w-full px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
              उपकरण एवं प्रयुक्त वाहन (Equipment & Machinery Used)
            </label>
            <input
              type="text"
              value={workEquipment}
              onChange={(e) => setWorkEquipment(e.target.value)}
              placeholder="उदा. Mini Roller UP-14, Asphalt Jetter"
              className="w-full px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1">
              समाधान फोटो प्रमाण (Resolution Evidence Photo URL / Camera) *
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="url"
                required
                value={workProofImage}
                onChange={(e) => setWorkProofImage(e.target.value)}
                placeholder="https://images.unsplash.com/... या अपलोड करें"
                className="flex-1 px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-cyan-500 text-xs"
              />
              {workProofImage && (
                <button
                  type="button"
                  onClick={() => {
                    setWorkProofImage('');
                    if (workProofFileInputRef.current) workProofFileInputRef.current.value = '';
                    toast.success(language === 'hi' ? 'फोटो हटा दी गई!' : 'Photo removed!');
                  }}
                  className="p-2 rounded-xl bg-red-950/80 hover:bg-red-900 text-red-400 border border-red-800 transition-colors shrink-0 flex items-center justify-center"
                  title="गलत फोटो हटाएं"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => workProofFileInputRef.current?.click()}
                className="px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold flex items-center gap-1.5 shadow-sm transition-colors shrink-0 text-xs"
                title="कैमरा खोलें या फोटो अपलोड करें"
              >
                <Camera className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">कैमरा / अपलोड</span>
              </button>
              <input
                type="file"
                ref={workProofFileInputRef}
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleWorkProofUpload}
              />
            </div>
            {workProofImage && (
              <div className="relative mt-2">
                <img
                  src={workProofImage}
                  alt="Proof preview"
                  className="w-full max-h-36 rounded-xl object-cover border border-slate-700"
                />
                <button
                  type="button"
                  onClick={() => {
                    setWorkProofImage('');
                    if (workProofFileInputRef.current) workProofFileInputRef.current.value = '';
                    toast.success(language === 'hi' ? 'फोटो हटा दी गई!' : 'Photo removed!');
                  }}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-red-600/90 hover:bg-red-700 text-white shadow-lg transition-transform hover:scale-110 flex items-center justify-center border border-white/20"
                  title="गलत फोटो हटाएं"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsWorkDoneOpen(false)}
              className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold"
            >
              रद्द करें
            </button>
            <button
              type="submit"
              disabled={isSubmittingWork}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
            >
              {isSubmittingWork ? 'दर्ज हो रहा है...' : 'समाधान एवं कार्य रिपोर्ट सबमिट करें'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
