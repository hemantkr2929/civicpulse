import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { 
  Camera, 
  MapPin, 
  Building2, 
  AlertTriangle, 
  CheckCircle2, 
  Loader2, 
  Crosshair,
  ThumbsUp,
  FileText,
  ShieldCheck,
  X,
  ArrowRight,
  Search,
  Upload,
  Layers
} from 'lucide-react';
import { LeafletMap } from '../components/LeafletMap.jsx';
import { CATEGORY_METADATA, CategoryBadge } from '../components/CategoryBadge.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { Modal } from '../components/Modal.jsx';
import toast from 'react-hot-toast';

const GHAZIABAD_ZONES = [
  'कवि नगर ज़ोन (Kavi Nagar Zone - राजनगर, संजयनगर, शास्त्रीनगर)',
  'वसुंधरा ज़ोन (Vasundhara Zone - वैशाली, इंदिरापुरम, कौशाम्बी)',
  'मोहन नगर ज़ोन (Mohan Nagar Zone - साहिबाबाद, राजेंद्र नगर)',
  'विजयनगर ज़ोन (Vijay Nagar Zone - प्रताप विहार, बाईपास)',
  'सिटी ज़ोन (City Zone - नवयुग मार्केट, पुराना बस स्टैंड, जीटी रोड)',
];

const GHAZIABAD_SAMPLE_PHOTOS = [
  {
    name: 'सड़क गड्ढा नमूना (Pothole)',
    url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800',
    category: 'POTHOLE',
  },
  {
    name: 'पेयजल लीकेज नमूना (Water Leakage)',
    url: 'https://images.unsplash.com/photo-1542013936693-884638332954?w=800',
    category: 'WATER_LEAKAGE',
  },
  {
    name: 'कचरा संचय नमूना (Garbage)',
    url: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=800',
    category: 'GARBAGE_ACCUMULATION',
  },
  {
    name: 'स्ट्रीट लाइट नमूना (Lighting)',
    url: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=800',
    category: 'BROKEN_STREETLIGHT',
  },
];

export const ReportIssuePage = () => {
  const navigate = useNavigate();
  const { language, t } = useLanguage();

  // Form State - Empty & Clean for user's own manual input
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('POTHOLE');
  const [reportedSeverity, setReportedSeverity] = useState(3);
  const [zone, setZone] = useState(GHAZIABAD_ZONES[0]);
  const [latitude, setLatitude] = useState(28.6692);
  const [longitude, setLongitude] = useState(77.4538);
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [imageUrl, setImageUrl] = useState(GHAZIABAD_SAMPLE_PHOTOS[0].url);
  const fileInputRef = useRef(null);

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast.error(language === 'hi' ? 'कृपया 8MB से कम साइज़ की फोटो चुनें।' : 'File size must be under 8MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const base64 = uploadEvent.target.result;
      setImageUrl(base64);
      toast.success(language === 'hi' ? 'फोटो सफलतापूर्वक लोड हो गई!' : 'Photo loaded successfully!');
    };
    reader.readAsDataURL(file);
  };

  // Unauthenticated / Anonymous Citizen Info (No login needed)
  const [citizenName, setCitizenName] = useState('');
  const [citizenPhone, setCitizenPhone] = useState('');
  const [registeredComplaint, setRegisteredComplaint] = useState(null);

  // Duplicate State
  const [blockedDuplicate, setBlockedDuplicate] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live Existing Registered Complaints View (Allows user to see what is already registered)
  const [registeredComplaintsList, setRegisteredComplaintsList] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(false);
  const [showRegisteredList, setShowRegisteredList] = useState(true);

  const fetchRegisteredComplaints = async () => {
    try {
      setLoadingComplaints(true);
      const res = await api.getComplaints({ scope: 'public', limit: 100 });
      if (res.success && res.data) {
        setRegisteredComplaintsList(res.data);
      }
    } catch (e) {
      console.warn('Could not load existing complaints', e);
    } finally {
      setLoadingComplaints(false);
    }
  };

  useEffect(() => {
    fetchRegisteredComplaints();
  }, []);

  // Department mapping based on selected category
  const currentDeptMeta = CATEGORY_METADATA[category] || CATEGORY_METADATA.OTHER;

  const handleLocationSelect = (lat, lng) => {
    setLatitude(lat);
    setLongitude(lng);
    setAddress(language === 'hi' ? `चिह्नित स्थान: ${lat.toFixed(5)}, ${lng.toFixed(5)}` : `Pinned Location: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    toast.success(language === 'hi' ? `स्थान चिह्नित: ${lat.toFixed(4)}, ${lng.toFixed(4)}` : `Location pinned: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
  };

  const handleDetectGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(6));
          const lng = Number(pos.coords.longitude.toFixed(6));
          setLatitude(lat);
          setLongitude(lng);
          setAddress(language === 'hi' ? `लाइव जीपीएस स्थान: ${lat}, ${lng}` : `Live GPS: ${lat}, ${lng}`);
          toast.success(language === 'hi' ? 'जीपीएस स्थान सफलतापूर्वक प्राप्त हुआ!' : 'GPS coordinates locked!');
        },
        () => {
          setLatitude(28.6692);
          setLongitude(77.4538);
          setAddress('नवयुग मार्केट, गाज़ियाबाद');
          toast.success(language === 'hi' ? 'डिफ़ॉल्ट लोकेशन सेट की गई।' : 'Default city center pinned.');
        }
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error(language === 'hi' ? 'कृपया शिकायत का शीर्षक व विवरण अवश्य भरें।' : 'Please enter title and description.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.createComplaint({
        title: title.trim(),
        description: description.trim(),
        category,
        zone,
        latitude,
        longitude,
        address: address.trim() || 'गाज़ियाबाद (चिह्नित लोकेशन)',
        landmark: landmark.trim() || undefined,
        city: 'गाज़ियाबाद (Ghaziabad)',
        imageUrl,
        reportedSeverity,
        citizenName: citizenName.trim() || undefined,
        citizenPhone: citizenPhone.trim() || undefined,
      });

      if (res.success && res.data) {
        toast.success(
          language === 'hi'
            ? `शिकायत संख्या #${res.data.ticketNumber} सफलतापूर्वक दर्ज़ हो गई है!`
            : `Complaint #${res.data.ticketNumber} registered successfully!`
        );
        setRegisteredComplaint(res.data);
      }
    } catch (err) {
      if (err.isDuplicate || err.existingComplaint || err.status === 409) {
        setBlockedDuplicate({
          ticketNumber: err.existingComplaint?.ticketNumber || 'PREVIOUSLY_REGISTERED',
          message: language === 'hi'
            ? 'इस स्थान (150 मीटर के दायरे) पर इस श्रेणी की समस्या पहले से दर्ज है। दोहराव रोकने के लिए नई शिकायत दर्ज नहीं की जा सकती।'
            : 'A complaint for this location has already been registered. Duplicate submission is restricted.'
        });
      } else {
        toast.error(err.message || 'शिकायत दर्ज़ करने में त्रुटि हुई');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Platform Banner */}
      <div className="bg-[#0C2340] border-l-4 border-amber-500 rounded-2xl p-6 text-white shadow-md">
        <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>{t.brandName} • {t.reportHeader}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {t.reportHeader}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
          {t.reportSubheader}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 1. Category Selection & Associated Department */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.step3Title}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                {language === 'hi' ? 'समस्या का प्रकार (Category) *' : 'Problem Category *'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              >
                {Object.entries(CATEGORY_METADATA).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                {language === 'hi' ? 'गाज़ियाबाद प्रशासनिक ज़ोन (Zone) *' : 'City Zone *'}
              </label>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              >
                {GHAZIABAD_ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Department Banner dynamically shown */}
          <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block">
                  {t.deptAssignedNotice}
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {currentDeptMeta.deptName}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  विभाग कोड: <strong className="font-mono text-blue-600 dark:text-cyan-400">{currentDeptMeta.deptCode}</strong>
                </span>
              </div>
            </div>
            <div className="text-right sm:border-l sm:border-blue-200 dark:sm:border-blue-800 sm:pl-4">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">{t.targetSlaLabel}</span>
              <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                {currentDeptMeta.targetSlaHours} घंटे (Hours)
              </span>
            </div>
          </div>
        </div>

        {/* 2. Photo Capture & Evidence */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-blue-700 dark:text-cyan-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.step1Title}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-3">
              <div className="relative aspect-video rounded-2xl bg-slate-950 overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner group">
                {imageUrl ? (
                  <>
                    <img src={imageUrl} alt="Defect" className="w-full h-full object-cover" />
                    {/* Cross icon to remove wrong photo */}
                    <button
                      type="button"
                      onClick={() => {
                        setImageUrl('');
                        if (fileInputRef.current) fileInputRef.current.value = '';
                        toast.success(language === 'hi' ? 'फोटो हटा दी गई!' : 'Photo removed!');
                      }}
                      className="absolute top-3 right-3 p-2 rounded-full bg-red-600/90 hover:bg-red-700 text-white shadow-lg transition-transform hover:scale-110 z-20 flex items-center justify-center border border-white/20"
                      title={language === 'hi' ? 'गलत फोटो हटाएं (Remove photo)' : 'Remove wrong photo'}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                    <Camera className="w-10 h-10 mb-2 opacity-40 text-blue-400" />
                    <span className="text-xs font-semibold text-slate-300">
                      {language === 'hi' ? 'कोई फोटो अपलोड नहीं है' : 'No photo uploaded'}
                    </span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-2 px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 text-cyan-300 rounded-xl text-xs font-bold transition-colors"
                    >
                      {language === 'hi' ? 'कैमरे या गैलरी से चुनें' : 'Upload or Snap Photo'}
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase">
                  {language === 'hi' ? 'फोटो परीक्षण हेतु श्रेणी चुनें:' : 'Select Sample Defect Photo:'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {GHAZIABAD_SAMPLE_PHOTOS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setImageUrl(p.url);
                        setCategory(p.category);
                        toast.success(`${p.name} चुनी गई`);
                      }}
                      className={`p-2 rounded-xl border text-left text-xs font-semibold transition-all ${
                        imageUrl === p.url
                          ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 text-blue-700 dark:text-cyan-300'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="font-bold truncate">{p.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{p.category}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                {language === 'hi' ? 'फोटो प्रमाण (Camera / File / URL)' : 'Photo Evidence (Camera / File / URL)'}
              </label>
              
              <div className="flex gap-2 items-center">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/... या अपलोड करें"
                  className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono focus:outline-none focus:border-blue-500"
                />
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setImageUrl('');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                      toast.success(language === 'hi' ? 'फोटो हटा दी गई!' : 'Photo removed!');
                    }}
                    className="p-2.5 rounded-xl bg-red-100 dark:bg-red-950/60 hover:bg-red-200 dark:hover:bg-red-900/80 text-red-600 dark:text-red-400 border border-red-300 dark:border-red-800 transition-colors shrink-0 flex items-center justify-center"
                    title={language === 'hi' ? 'गलत फोटो हटाएं' : 'Clear photo'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 shadow-sm transition-colors shrink-0"
                  title={language === 'hi' ? 'मोबाइल कैमरा खोलें या डिवाइस से फोटो अपलोड करें' : 'Open camera or upload file'}
                >
                  <Upload className="w-4 h-4" />
                  <span className="hidden sm:inline">{language === 'hi' ? 'कैमरा / अपलोड' : 'Upload / Camera'}</span>
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleImageFileChange}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  {language === 'hi'
                    ? '📷 फ़ोन कैमरा से लाइव फोटो खींचें या कंप्यूटर से फ़ाइल चुनें।'
                    : '📷 Snap with device camera or upload an image file.'}
                </span>
                {imageUrl && imageUrl.startsWith('data:') && (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {language === 'hi' ? 'स्थानीय फ़ाइल जुड़ी हुई' : 'Device file attached'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Location & Live Map */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t.step2Title}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleDetectGPS}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>{t.detectGpsBtn}</span>
            </button>
          </div>

          <div className="h-72 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner">
            <LeafletMap
              center={[latitude, longitude]}
              zoom={14}
              selectedPosition={[latitude, longitude]}
              markers={registeredComplaintsList}
              onLocationSelect={handleLocationSelect}
              height="288px"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                {language === 'hi' ? 'सटीक पता / लैंडमार्क (Address) *' : 'Street Address / Landmark *'}
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t.addressPlaceholder}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                {t.selectedCoord}
              </label>
              <div className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold text-blue-700 dark:text-cyan-400">
                {latitude.toFixed(6)}, {longitude.toFixed(6)}
              </div>
            </div>
          </div>

          {/* Interactive Live Section: Other Registered Complaints in City/Area */}
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {language === 'hi' ? 'क्षेत्र व शहर में दर्ज अन्य समस्याएं (Other Registered Complaints)' : 'Other Registered Complaints in Area'}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-cyan-400 text-[10px] font-mono font-bold">
                  {registeredComplaintsList.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowRegisteredList(!showRegisteredList)}
                className="text-[11px] font-bold text-blue-600 dark:text-cyan-400 hover:underline"
              >
                {showRegisteredList
                  ? (language === 'hi' ? 'छिपाएं ▲' : 'Hide ▲')
                  : (language === 'hi' ? 'सूची देखें ▼' : 'Show List ▼')}
              </button>
            </div>

            {showRegisteredList && (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {registeredComplaintsList.length === 0 ? (
                  <div className="text-center py-4 text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                    {language === 'hi'
                      ? 'वर्तमान में कोई अन्य शिकायत दर्ज नहीं है। आप इस क्षेत्र की पहली शिकायत दर्ज कर रहे हैं।'
                      : 'No other complaints currently registered.'}
                  </div>
                ) : (
                  registeredComplaintsList.map((rc) => {
                    const distMeters = Math.round(
                      Math.hypot((latitude - rc.latitude) * 111000, (longitude - rc.longitude) * 111000 * Math.cos((latitude * Math.PI) / 180))
                    );
                    return (
                      <div
                        key={rc.id}
                        className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-amber-500/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-extrabold text-[11px] text-blue-700 dark:text-cyan-400">
                              #{rc.ticketNumber}
                            </span>
                            <StatusBadge status={rc.status} />
                            <CategoryBadge category={rc.category} />
                          </div>
                          <div className="font-bold text-slate-900 dark:text-white line-clamp-1">
                            {rc.title}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate max-w-xs">{rc.address || rc.zone}</span>
                            <span className="text-amber-500 font-bold ml-1">
                              ({distMeters < 1000 ? `${distMeters} मी. दूरी` : `${(distMeters / 1000).toFixed(1)} किमी दूरी`})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setLatitude(rc.latitude);
                              setLongitude(rc.longitude);
                              if (rc.address) setAddress(rc.address);
                              toast.success(`मानचित्र को #${rc.ticketNumber} की लोकेशन पर केंद्रित किया गया`);
                            }}
                            className="px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                          >
                            📍 मैप पर देखें
                          </button>
                          <Link
                            to={`/track?ticket=${rc.ticketNumber}`}
                            target="_blank"
                            className="px-2.5 py-1 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-[10px] font-bold shadow-sm"
                          >
                            ट्रैक करें ↗
                          </Link>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* 4. Details & Severity */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {language === 'hi' ? '4. समस्या का शीर्षक व विवरण' : '4. Grievance Title & Explanation'}
            </h3>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {t.titleLabel} *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.titlePlaceholder}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {t.descLabel} *
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.descPlaceholder}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {language === 'hi' ? 'गंभीरता का पैमाना (Severity Rating):' : 'Severity Rating:'}{' '}
              <span className="text-amber-500 font-extrabold">{reportedSeverity}/5</span>
            </label>
            <input
              type="range"
              min="1"
              max="5"
              value={reportedSeverity}
              onChange={(e) => setReportedSeverity(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer mt-1"
            />
            <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 mt-1">
              <span>{language === 'hi' ? '1 - सामान्य असुविधा' : '1 - Minor Inconvenience'}</span>
              <span>{language === 'hi' ? '3 - मध्यम अवरोध' : '3 - Moderate Obstacle'}</span>
              <span>{language === 'hi' ? '5 - गंभीर सुरक्षा जोखिम' : '5 - Severe Safety Hazard'}</span>
            </div>
          </div>

          {/* Optional Citizen Contact (No Login Required) */}
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-500" />
                <span>{language === 'hi' ? 'नागरिक संपर्क विवरण (लॉगिन अनिवार्य नहीं है)' : 'Citizen Contact (No Login Required)'}</span>
              </span>
              <span className="text-[10px] text-slate-500 bg-white dark:bg-slate-800 px-2 py-0.5 rounded font-bold border border-slate-200 dark:border-slate-700">
                {language === 'hi' ? 'वैकल्पिक' : 'Optional'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              {language === 'hi'
                ? 'शिकायत दर्ज करने के लिए किसी खाते या पासवर्ड की आवश्यकता नहीं है। आप सीधे बिना लॉगिन के शिकायत कर सकते हैं। SMS अथवा स्टेटस अपडेट हेतु अपना नाम व मोबाइल नंबर भर सकते हैं:'
                : 'No login required to register complaints. Provide your contact info if you wish to be notified of progress:'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                  {language === 'hi' ? 'आपका नाम (Citizen Name)' : 'Citizen Name'}
                </label>
                <input
                  type="text"
                  value={citizenName}
                  onChange={(e) => setCitizenName(e.target.value)}
                  placeholder={language === 'hi' ? 'उदा. राहुल वर्मा' : 'e.g. Rahul Verma'}
                  className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                  {language === 'hi' ? 'मोबाइल नंबर (Phone)' : 'Mobile Number'}
                </label>
                <input
                  type="tel"
                  value={citizenPhone}
                  onChange={(e) => setCitizenPhone(e.target.value)}
                  placeholder={language === 'hi' ? '+91 98180 XXXXX' : '+91 98180 XXXXX'}
                  className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-6 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors"
          >
            {language === 'hi' ? 'रद्द करें (Cancel)' : 'Cancel'}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-3 bg-[#D97706] hover:bg-[#B45309] text-white font-extrabold rounded-xl shadow-lg flex items-center gap-2 text-xs transition-all disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.submittingBtn}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.submitBtn} →</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Privacy-Preserving Duplicate Notice Modal (No details of other complaints leaked) */}
      <Modal
        isOpen={!!blockedDuplicate}
        onClose={() => setBlockedDuplicate(null)}
        title={language === 'hi' ? '⚠️ समस्या पहले से दर्ज है' : '⚠️ Issue Already Reported'}
      >
        <div className="space-y-4 text-xs text-left">
          <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400 dark:border-amber-700/60 rounded-2xl text-amber-900 dark:text-amber-200 space-y-2">
            <div className="font-extrabold flex items-center gap-2 text-sm text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
              <span>{language === 'hi' ? 'इस स्थान पर समस्या पहले से दर्ज है' : 'Complaint Already Exists Nearby'}</span>
            </div>
            <p className="text-xs leading-relaxed">
              {language === 'hi'
                ? 'सिस्टम द्वारा जांच में पाया गया कि आपके द्वारा चुने गए स्थान (150 मीटर के दायरे) पर इस श्रेणी की जनसमस्या पहले से नगर निगम के रिकॉर्ड में दर्ज है। डेटा दोहराव को रोकने के लिए नई शिकायत बनाने की अनुमति नहीं है। संबंधित विभागीय दल द्वारा इस क्षेत्र में कार्य किया जा रहा है।'
                : 'A civic complaint for this category within 150 meters has already been registered with the municipal department. Duplicate submissions are automatically restricted.'}
            </p>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setBlockedDuplicate(null)}
              className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold text-xs shadow-md"
            >
              {language === 'hi' ? 'समझ गया / बंद करें' : 'Acknowledge & Close'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Registration Success Modal for Anonymous / Registered Citizens */}
      <Modal
        isOpen={!!registeredComplaint}
        onClose={() => {
          const id = registeredComplaint?.id;
          setRegisteredComplaint(null);
          navigate(`/complaints/${id}`);
        }}
        title={language === 'hi' ? '✓ जनसमस्या सफलतापूर्वक दर्ज हो गई!' : '✓ Complaint Successfully Registered!'}
      >
        {registeredComplaint && (
          <div className="space-y-4 text-xs text-left">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700/60 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                  {language === 'hi' ? 'आपकी शिकायत संख्या (Ticket ID):' : 'Official Ticket ID:'}
                </span>
                <span className="font-mono font-extrabold text-sm text-blue-700 dark:text-cyan-400 bg-white dark:bg-slate-900 px-3 py-1 rounded-xl border border-emerald-400/40 shadow-sm">
                  #{registeredComplaint.ticketNumber}
                </span>
              </div>
              <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
                {language === 'hi'
                  ? 'आपकी शिकायत संबंधित नगर निगम विभाग को प्रेषित कर दी गई है। आपको लॉगिन करने की आवश्यकता नहीं है; आप सीधे इस टिकट संख्या से कभी भी स्टेटस ट्रैक कर सकते हैं।'
                  : 'Your complaint has been submitted and routed to the responsible department. No login needed; you can track progress anytime using this ticket number.'}
              </p>
            </div>

            <div className="p-3 bg-slate-100 dark:bg-slate-800/80 rounded-xl space-y-1.5 border border-slate-200 dark:border-slate-700">
              <div className="font-bold text-slate-900 dark:text-white">{registeredComplaint.title}</div>
              <div className="text-[11px] text-slate-500">
                स्थान: {registeredComplaint.address} ({registeredComplaint.zone || 'गाज़ियाबाद'})
              </div>
              {registeredComplaint.department && (
                <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                  संबंधित विभाग: {registeredComplaint.department.name}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  const id = registeredComplaint.id;
                  setRegisteredComplaint(null);
                  navigate(`/complaints/${id}`);
                }}
                className="w-full sm:w-auto px-4 py-2.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold"
              >
                {language === 'hi' ? 'शिकायत विवरण देखें' : 'View Full Details'}
              </button>

              <button
                type="button"
                onClick={() => {
                  const ticket = registeredComplaint.ticketNumber;
                  setRegisteredComplaint(null);
                  navigate(`/track?ticket=${ticket}`);
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 text-white rounded-xl font-bold shadow-md flex items-center justify-center gap-1.5"
              >
                <Search className="w-4 h-4" />
                <span>{language === 'hi' ? 'लाइव स्टेटस ट्रैक करें →' : 'Track Status Now →'}</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
