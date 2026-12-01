import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { 
  MapPin, 
  Filter, 
  Layers, 
  Search, 
  ChevronRight,
  Crosshair,
  SlidersHorizontal,
  Building2,
  Globe
} from 'lucide-react';
import { LeafletMap } from '../components/LeafletMap.jsx';
import { CATEGORY_METADATA, CategoryBadge } from '../components/CategoryBadge.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { PriorityBadge } from '../components/PriorityBadge.jsx';
import { Link } from 'react-router-dom';

export const InteractiveMapPage = () => {
  const { language, t } = useLanguage();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [radiusKm, setRadiusKm] = useState(10);
  const [center, setCenter] = useState([28.6692, 77.4538]); // Ghaziabad Nagar Nigam Center
  const [searchQuery, setSearchQuery] = useState('');

  const GHAZIABAD_MAP_ZONES = [
    { name: 'समस्त गाज़ियाबाद (Overview)', coords: [28.6692, 77.4538], zoom: 12 },
    { name: 'राजनगर एक्सटेंशन (Raj Nagar Extn)', coords: [28.7041, 77.4422], zoom: 14 },
    { name: 'कवि नगर (Kavi Nagar)', coords: [28.6740, 77.4580], zoom: 14 },
    { name: 'वसुंधरा (Vasundhara)', coords: [28.6610, 77.3750], zoom: 14 },
    { name: 'इंदिरापुरम (Indirapuram)', coords: [28.6420, 77.3685], zoom: 14 },
    { name: 'मोहन नगर (Mohan Nagar)', coords: [28.6790, 77.3910], zoom: 14 },
    { name: 'विजयनगर (Vijay Nagar)', coords: [28.6410, 77.4400], zoom: 14 },
  ];

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.getComplaints({ limit: 100 });
      if (res.success && res.data) {
        setComplaints(res.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const filteredMarkers = complaints.filter((c) => {
    const matchesCat = selectedCategory === 'ALL' || c.category === selectedCategory;
    const matchesStatus =
      selectedStatus === 'ALL' ||
      (selectedStatus === 'ACTIVE' && c.status !== 'RESOLVED' && c.status !== 'CLOSED') ||
      (selectedStatus === 'RESOLVED' && (c.status === 'RESOLVED' || c.status === 'CLOSED')) ||
      (selectedStatus === 'CRITICAL' && c.priority === 'CRITICAL');

    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.address && c.address.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCat && matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-500 uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4" />
            <span>{t.brandName} • {language === 'hi' ? 'गाज़ियाबाद क्षेत्र' : 'Ghaziabad Region'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <MapPin className="w-7 h-7 text-emerald-500" />
            <span>{t.navMap} (Google 2D & 3D)</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {language === 'hi'
              ? 'गाज़ियाबाद के विभिन्न वार्डों व ज़ोन में दर्ज जनसमस्याओं का गूगल 2D रोडमैप व 3D सैटेलाइट मानचित्र।'
              : 'Interactive Google 2D roadmap & 3D satellite visualization of civic complaints across city zones.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-xl font-bold">
            {filteredMarkers.length} {language === 'hi' ? 'शिकायतें प्रदर्शित' : 'Incidents Displayed'}
          </span>
        </div>
      </div>

      {/* Ghaziabad Quick Zone Navigation Pills */}
      <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
        <span className="text-xs font-bold text-slate-500 uppercase mr-1">ज़ोन चुनें (Pan to Zone):</span>
        {GHAZIABAD_MAP_ZONES.map((z, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setCenter(z.coords)}
            className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors shadow-sm"
          >
            📍 {z.name}
          </button>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-cyan-400" />
            <span>Domain:</span>
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              selectedCategory === 'ALL'
                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            All Hazards
          </button>
          {Object.entries(CATEGORY_METADATA)
            .filter(([k]) => k !== 'OTHER')
            .map(([k, meta]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSelectedCategory(k)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  selectedCategory === k
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {meta.label.split('&')[0]}
              </button>
            ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
              Status:
            </span>
            {['ALL', 'ACTIVE', 'RESOLVED', 'CRITICAL'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSelectedStatus(s)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  selectedStatus === s
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search map tickets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Main Map + Side List Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Full Interactive Leaflet Map (2 Cols) */}
        <div className="lg:col-span-2 rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 h-[600px]">
          <LeafletMap
            center={center}
            zoom={13}
            markers={filteredMarkers}
            height="600px"
            showRadius={true}
            radiusMeters={radiusKm * 1000}
          />
        </div>

        {/* Side List of Nearby Issues in View (1 Col) */}
        <div className="h-[600px] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Tickets in View ({filteredMarkers.length})
            </h3>
            <span className="text-[10px] text-cyan-400 font-mono">Live Sync</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 p-2 space-y-1">
            {filteredMarkers.map((m) => (
              <div
                key={m.id}
                onClick={() => setCenter([m.latitude, m.longitude])}
                className="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="font-mono text-[11px] font-bold text-cyan-500 dark:text-cyan-400">
                    {m.ticketNumber}
                  </span>
                  <StatusBadge status={m.status} size="xs" />
                </div>

                <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 mb-1 group-hover:text-cyan-400 transition-colors">
                  {m.title}
                </h4>

                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="truncate max-w-[160px]">{m.address || 'Address registered'}</span>
                  <Link
                    to={`/complaints/${m.id}`}
                    className="text-cyan-400 font-bold hover:underline shrink-0 text-[10px]"
                  >
                    View →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
