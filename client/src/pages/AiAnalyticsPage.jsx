import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { 
  BarChart3, 
  MapPin, 
  AlertCircle, 
  CheckCircle2, 
  Layers, 
  Activity, 
  TrendingUp,
  RotateCcw,
  Edit3,
  ShieldCheck
} from 'lucide-react';
import { CategoryBadge } from '../components/CategoryBadge.jsx';
import { PriorityBadge } from '../components/PriorityBadge.jsx';
import { Modal } from '../components/Modal.jsx';
import { LeafletMap } from '../components/LeafletMap.jsx';
import toast from 'react-hot-toast';

export const AiAnalyticsPage = () => {
  const [predictions, setPredictions] = useState([]);
  const [hotspots, setHotspots] = useState(null);
  const [loading, setLoading] = useState(true);

  // Override Modal
  const [overridePrediction, setOverridePrediction] = useState(null);
  const [correctedCategory, setCorrectedCategory] = useState('');
  const [correctedPriority, setCorrectedPriority] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [isOverriding, setIsOverriding] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [predRes, hotRes] = await Promise.all([
        api.getAiPredictions(),
        api.getHotspots(),
      ]);

      if (predRes?.data) setPredictions(predRes.data);
      if (hotRes?.data) setHotspots(hotRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openOverrideModal = (pred) => {
    setOverridePrediction(pred);
    setCorrectedCategory(pred.predictedCategory);
    setCorrectedPriority(pred.predictedPriority);
    setOverrideReason('');
  };

  const handleOverrideSubmit = async (e) => {
    e.preventDefault();
    if (!overridePrediction) return;

    setIsOverriding(true);
    try {
      const res = await api.overrideAiPrediction(overridePrediction.id, {
        correctedCategory,
        correctedPriority,
        overrideReason,
      });

      if (res.success) {
        toast.success('शिकायत की श्रेणी व प्राथमिकता सफलतापूर्वक अपडेट की गई!');
        setOverridePrediction(null);
        loadData();
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsOverriding(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-blue-600 dark:text-cyan-400" />
            <span>शहरी जनसमस्या सांख्यिकी एवं हॉटस्पॉट विश्लेषण</span>
          </h1>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-cyan-500/20 text-blue-700 dark:text-cyan-300 text-xs font-semibold">
            Analytics Console
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          गाज़ियाबाद नगर क्षेत्र में दर्ज समस्याओं का क्षेत्रीय घनत्व, प्राथमिकता वर्गीकरण और विभागीय समीक्षा। नोडल अधिकारी यहाँ से शिकायतों की प्राथमिकताओं व श्रेणियों का सत्यापन कर सकते हैं।
        </p>
      </div>

      {/* Spatial Hotspot Clustering Section */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              भौगोलिक समस्या क्लस्टर एवं संवेदनशील क्षेत्र (Geographic Problem Clusters)
            </h3>
          </div>
          <span className="text-xs font-semibold bg-blue-50 dark:bg-cyan-950/40 text-blue-700 dark:text-cyan-400 px-3 py-1 rounded-xl border border-blue-200 dark:border-cyan-500/30">
            {hotspots?.totalClusters || 0} संवेदनशील क्लस्टर चिन्हित
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hotspots?.clusters?.map((cl) => (
            <div
              key={cl.clusterId}
              className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-blue-600 dark:text-cyan-400">{cl.clusterId}</span>
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-500/30">
                  {cl.complaintsCount} संबंधित समस्याएं
                </span>
              </div>

              <div className="flex items-center gap-2">
                <CategoryBadge category={cl.dominantCategory} />
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  केंद्र निर्देशांक: {cl.centerLatitude.toFixed(4)}, {cl.centerLongitude.toFixed(4)}
                </span>
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700/40">
                {cl.recommendation}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Model Predictions Inspection & Override Table */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              प्राथमिकता एवं श्रेणी ऑडिट लॉग (Priority & Category Triage Log)
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">कुल रिकॉर्ड्स: {predictions.length}</span>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-4">शिकायत क्र.</th>
                <th className="p-4">निर्धारित श्रेणी</th>
                <th className="p-4">विश्वास स्तर</th>
                <th className="p-4">प्राथमिकता</th>
                <th className="p-4">फ़ोटो प्रमाण</th>
                <th className="p-4">सत्यापन स्थिति</th>
                <th className="p-4 text-right">समीक्षा</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {predictions.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-4 font-mono font-bold text-blue-600 dark:text-cyan-400">
                    {p.complaint?.ticketNumber || 'Ticket'}
                  </td>
                  <td className="p-4">
                    <CategoryBadge category={p.predictedCategory} size="xs" />
                  </td>
                  <td className="p-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {Math.round(p.categoryConfidence * 100)}%
                  </td>
                  <td className="p-4">
                    <PriorityBadge priority={p.predictedPriority} size="xs" short />
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300">
                    {p.detectedObjects?.length ? `${p.detectedObjects.length} विज़ुअल प्रमाण` : 'सत्यापित प्रमाण'}
                  </td>
                  <td className="p-4">
                    {p.isOverridden ? (
                      <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-500/30">
                        अधिकारी द्वारा संशोधित
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/30">
                        स्वचालित सत्यापित
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => openOverrideModal(p)}
                      className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 dark:bg-cyan-500/10 dark:hover:bg-cyan-500/20 text-blue-700 dark:text-cyan-400 border border-blue-200 dark:border-cyan-500/30 rounded-lg font-bold flex items-center gap-1 ml-auto transition-colors"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>समीक्षा</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Override Prediction Modal */}
      <Modal
        isOpen={!!overridePrediction}
        onClose={() => setOverridePrediction(null)}
        title="विभागीय समीक्षा: श्रेणी एवं प्राथमिकता संशोधन"
      >
        {overridePrediction && (
          <form onSubmit={handleOverrideSubmit} className="space-y-4 text-xs">
            <p className="text-slate-600 dark:text-slate-400">
              शिकायत संख्या{' '}
              <span className="font-bold text-blue-600 dark:text-cyan-400">
                {overridePrediction.complaint?.ticketNumber}
              </span>{' '}
              के लिए श्रेणी या प्राथमिकता में आवश्यक बदलाव दर्ज करें।
            </p>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                संशोधित श्रेणी (Category)
              </label>
              <select
                value={correctedCategory}
                onChange={(e) => setCorrectedCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold focus:outline-none focus:border-blue-500 dark:focus:border-cyan-500"
              >
                <option value="POTHOLE">POTHOLE (सड़क गड्ढे)</option>
                <option value="GARBAGE_ACCUMULATION">GARBAGE_ACCUMULATION (कूड़ा कचरा)</option>
                <option value="WATER_LEAKAGE">WATER_LEAKAGE (पानी रिसाव)</option>
                <option value="BROKEN_STREETLIGHT">BROKEN_STREETLIGHT (स्ट्रीट लाइट)</option>
                <option value="DRAINAGE_PROBLEM">DRAINAGE_PROBLEM (नाली जाम)</option>
                <option value="DAMAGED_INFRASTRUCTURE">DAMAGED_INFRASTRUCTURE (क्षतिग्रस्त ढांचा)</option>
                <option value="OTHER">OTHER (अन्य)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                संशोधित प्राथमिकता (Priority)
              </label>
              <select
                value={correctedPriority}
                onChange={(e) => setCorrectedPriority(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold focus:outline-none focus:border-blue-500 dark:focus:border-cyan-500"
              >
                <option value="LOW">LOW (सामान्य)</option>
                <option value="MEDIUM">MEDIUM (मध्यम)</option>
                <option value="HIGH">HIGH (उच्च)</option>
                <option value="CRITICAL">CRITICAL (अति गंभीर)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                संशोधन का कारण एवं प्रशासनिक टिप्पणी *
              </label>
              <textarea
                required
                rows={3}
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="उदा. स्थल निरीक्षण के उपरांत मुख्य पाइपलाइन रिसाव पाया गया, अतः जलकल विभाग को उच्च प्राथमिकता के साथ आवंटित किया गया।"
                className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 dark:focus:border-cyan-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setOverridePrediction(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold transition-colors"
              >
                रद्द करें
              </button>
              <button
                type="submit"
                disabled={isOverriding}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
              >
                {isOverriding ? 'अपडेट हो रहा है...' : 'संशोधन सुरक्षित करें'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
