import React from 'react';
import { 
  AlertCircle, 
  Trash2, 
  Droplet, 
  Lightbulb, 
  Waves, 
  Construction, 
  HelpCircle 
} from 'lucide-react';

export const CATEGORY_METADATA = {
  POTHOLE: {
    label: 'सड़क गड्ढा (Pothole)',
    departmentCode: 'GNN-ROADS',
    departmentName: 'Civil Works & Road Maintenance (PWD)',
    departmentNameHindi: 'निर्माण एवं सड़क अनुरक्षण अनुभाग',
    icon: AlertCircle,
    color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700/60',
    pinColor: '#D97706',
  },
  GARBAGE_ACCUMULATION: {
    label: 'कचरा संचय (Garbage Accumulation)',
    departmentCode: 'GNN-SANI',
    departmentName: 'Municipal Health & Solid Waste',
    departmentNameHindi: 'नगर स्वास्थ्य एवं ठोस अपशिष्ट प्रबंधन विभाग',
    icon: Trash2,
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700/60',
    pinColor: '#059669',
  },
  WATER_LEAKAGE: {
    label: 'पेयजल लीकेज (Water Pipeline Leak)',
    departmentCode: 'GNN-WATER',
    departmentName: 'Ghaziabad Jal Kal Vibhag',
    departmentNameHindi: 'गाज़ियाबाद जलकल विभाग',
    icon: Droplet,
    color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700/60',
    pinColor: '#2563EB',
  },
  BROKEN_STREETLIGHT: {
    label: 'स्ट्रीट लाइट खराबी (Streetlight)',
    departmentCode: 'GNN-LIGHT',
    departmentName: 'Street Lighting & Electrical',
    departmentNameHindi: 'पथ प्रकाश एवं विद्युत अनुभाग',
    icon: Lightbulb,
    color: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/40 border-yellow-300 dark:border-yellow-700/60',
    pinColor: '#CA8A04',
  },
  DRAINAGE_PROBLEM: {
    label: 'नाला जाम व जलभराव (Drainage Overflow)',
    departmentCode: 'GNN-DRAN',
    departmentName: 'Stormwater & Drainage Works',
    departmentNameHindi: 'जल निकासी एवं नाला प्रबंधन अनुभाग',
    icon: Waves,
    color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700/60',
    pinColor: '#4F46E5',
  },
  DAMAGED_INFRASTRUCTURE: {
    label: 'क्षतिग्रस्त ढांचा (Damaged Infrastructure)',
    departmentCode: 'GNN-ENCR',
    departmentName: 'Public Works & Enforcement',
    departmentNameHindi: 'अतिक्रमण निवारण व ढांचा सुरक्षा',
    icon: Construction,
    color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700/60',
    pinColor: '#E11D48',
  },
  OTHER: {
    label: 'अन्य नागरिक समस्या (Other Civic Defect)',
    departmentCode: 'GNN-GEN',
    departmentName: 'General Municipal Administration',
    departmentNameHindi: 'सामान्य प्रशासन एवं जन सुनवाई',
    icon: HelpCircle,
    color: 'text-slate-600 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700',
    pinColor: '#64748B',
  },
};

export const CategoryBadge = ({ category, showIcon = true, size = 'sm' }) => {
  const meta = CATEGORY_METADATA[category] || CATEGORY_METADATA.OTHER;
  const Icon = meta.icon;

  const sizeClasses = {
    xs: 'px-2 py-0.5 text-xs',
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
  }[size] || 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border font-medium ${meta.color} ${sizeClasses}`}
    >
      {showIcon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      <span>{meta.label}</span>
    </span>
  );
};
