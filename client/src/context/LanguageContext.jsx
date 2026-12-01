import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
  en: {
    // Brand
    brandName: 'CivicPulse',
    brandTagline: 'Civic Issue Reporting & Resolution System',
    personalProjectNotice: 'Independent Civic Tech Project • Built for Ghaziabad & Smart Cities',
    
    // Nav
    navHome: 'Home',
    navMap: 'Live Civic Map',
    navReport: 'Report Issue',
    navTrack: 'Track Status',
    navMyComplaints: 'My Complaints',
    navStaffQueue: 'Field Staff Queue',
    navAdmin: 'Admin Dashboard',
    navAiAnalytics: 'Analytics & Reports',
    demoRole: 'Demo Role',
    login: 'Sign In',
    register: 'Create Account',
    logout: 'Sign Out',
    
    // Status Tracker
    trackTitle: 'Track Grievance Status',
    trackSubtitle: 'Enter your complaint ticket number to view live progress, assigned department, and action taken report.',
    trackInputPlaceholder: 'Enter Ticket Number (e.g. CP-2026-001 or GNN-2026-001)...',
    trackButton: 'Search Status',
    trackNotFound: 'No complaint found matching this ticket number. Please check and try again.',
    trackDetailsTitle: 'Complaint Progress & Work Done Report',
    ticketNoLabel: 'Ticket #',
    assignedDeptLabel: 'Assigned Department',
    assignedOfficerLabel: 'Field Officer',
    workDoneReportTitle: 'Action Taken & Remediation Report',
    noWorkDoneYet: 'Field team has been dispatched. Remediation work is currently in progress.',
    auditHistoryTitle: 'Audit Trail & Status History',
    
    // Report Page
    reportHeader: 'Register a Civic Problem',
    reportSubheader: 'Capture photo, lock GPS location, and file your grievance. The system prevents duplicate entries and routes directly to the responsible division.',
    step1Title: '1. Incident Photograph',
    step2Title: '2. Incident Location & Map',
    step3Title: '3. Category & Details',
    detectGpsBtn: 'Detect Live GPS',
    selectedCoord: 'Coordinates',
    zoneLabel: 'City Zone',
    addressPlaceholder: 'Street, landmark or locality address...',
    titleLabel: 'Issue Title',
    titlePlaceholder: 'Brief description of the problem (e.g. Deep pothole causing traffic slowdown)',
    descLabel: 'Detailed Explanation',
    descPlaceholder: 'Provide specific details such as depth of pothole, water leakage intensity, hazard to pedestrians...',
    submitBtn: 'Submit Complaint',
    submittingBtn: 'Validating & Submitting...',
    deptAssignedNotice: 'Responsible Municipal Division:',
    targetSlaLabel: 'Target SLA:',
    
    // Duplicate Modal
    dupModalTitle: '⚠️ Complaint Already Registered!',
    dupModalSubtitle: 'A complaint for this exact problem and location has already been registered and is currently under review.',
    dupModalTicket: 'Existing Active Ticket:',
    dupModalDate: 'Filed on:',
    dupModalStatus: 'Current Status:',
    dupModalExplain: 'To prevent duplicate tickets and ensure efficient municipal dispatch, new duplicate registrations are blocked. You can view and support (upvote) the existing ticket.',
    dupModalViewBtn: 'View & Track Existing Ticket',
    dupModalCloseBtn: 'Close & Edit',
    
    // Landing Page
    heroBadge: 'Civic Grievance Initiative',
    heroHeading1: 'Report Civic Hazards.',
    heroHeading2: 'Swiftly Resolved by Local & City Teams.',
    heroDescription: 'From road potholes to overflowing garbage and dark streets—empowering citizens with instant photo reporting, live GPS pinpointing, duplicate prevention, and transparent status tracking.',
    heroReportBtn: 'Report an Issue Now',
    heroTrackBtn: 'Track Complaint Status',
    heroMapBtn: 'Explore Live Map',
    statsProcessed: 'Complaints Processed',
    statsResolved: 'Resolution Rate',
    statsSla: 'Average Resolution SLA',
    statsAiConfidence: 'Active City Wards',
    
    // Footer
    footerAboutTitle: 'About CivicPulse',
    footerAboutDesc: 'An independent, open civic tech platform designed to modernize public grievance redressal through transparent municipal workflows, duplicate prevention, and verified status updates.',
    footerQuickLinks: 'Quick Links',
    footerCivicDomains: 'Civic Hazard Domains',
    footerHelplines: 'Emergency & Civic Helplines',
    footerDisclaimer: 'Disclaimer: CivicPulse is an independent portfolio and civic innovation project developed with municipal-grade architecture. Not officially affiliated with Government of UP or Ghaziabad Municipal Corporation.',
    footerBuiltWith: 'Designed & Developed as a Public-Interest Civic Tech Project',
    
    // Categories
    categories: {
      POTHOLE: 'Road Pothole & Surface Damage',
      GARBAGE_ACCUMULATION: 'Garbage Pile & Waste Dumping',
      WATER_LEAKAGE: 'Water Pipeline Rupture & Leak',
      BROKEN_STREETLIGHT: 'Extinguished / Broken Streetlight',
      DRAINAGE_PROBLEM: 'Drain Clog & Sewage Overflow',
      DAMAGED_INFRASTRUCTURE: 'Damaged Public Property / Footpath',
      OTHER: 'Other Civic Hazard',
    },
    
    // Statuses
    statuses: {
      SUBMITTED: 'Submitted',
      AI_ANALYSIS: 'AI Analysis',
      PENDING_REVIEW: 'Pending Review',
      VERIFIED: 'Verified',
      ASSIGNED: 'Assigned to Dept',
      IN_PROGRESS: 'Work In Progress',
      RESOLVED: 'Resolved',
      CLOSED: 'Closed',
      REOPENED: 'Reopened',
    },

    // Staff Dashboard
    staffHeader: 'Department Field Staff Queue',
    staffSubheader: 'Field workforce console: update repair status, upload resolution evidence photos, and meet municipal SLA deadlines.',
    assignedQueue: 'Assigned Queue',
    criticalAlert: 'CRITICAL SLA Tasks in Queue',
    updateWorkStatus: 'Update Work Status',
    startWorkBtn: 'Start Work (In Progress)',
    completeWorkBtn: 'Complete & Resolve',
    waitingCitizenVerification: 'Waiting for Citizen Verification',
    waitingCitizenVerificationDesc: 'Work completed by staff. Awaiting citizen confirmation to officially close or request a reopen.',
    citizenCloseBtn: 'Approve & Close Ticket',
    citizenReopenBtn: 'Request Reopen',
    allTasksComplete: 'All Tasks Complete!',
    allTasksCompleteSub: 'Your department queue has zero pending complaints.',
    updateModalTitle: 'Update Field Remediation Progress',
    actionTakenLabel: 'Action Taken & Field Notes',
    proofPhotoLabel: 'Resolution Proof Photo URL',
    saveUpdateBtn: 'Save Progress Update',

    // Admin Dashboard
    adminHeader: 'Control Room & Dispatch Console',
    adminSubheader: 'Citywide civic operations: department dispatch, SLA tracking, duplicate resolution, and staff assignments.',
    totalComplaints: 'Total Tickets',
    resolutionRate: 'Resolution Rate',
    slaCompliance: 'SLA Compliance',
    activeWards: 'Active Zones & Wards',
    tabComplaints: 'Complaints & Dispatch',
    tabDepartments: 'Municipal Departments',
    tabUsers: 'Staff & Roles',
    assignStaffBtn: 'Dispatch Staff',
    assignStaffTitle: 'Dispatch & Assign Field Staff',
    selectStaffPlaceholder: '-- Select Responsible Staff Member --',
    assignedStatusText: 'Assigned to Officer',
    mergeBtn: 'Merge Duplicate',
    allDepartments: 'All Departments',
    allStatuses: 'All Statuses',
    searchPlaceholder: 'Search ticket, title, address...',
  },
  hi: {
    // Brand
    brandName: 'CivicPulse (सिविकपल्स)',
    brandTagline: 'जनसमस्या निवारण एवं नागरिक सेवा प्रबंधन पोर्टल',
    personalProjectNotice: 'स्वतंत्र नागरिक तकनीक पहल • गाज़ियाबाद एवं स्मार्ट शहरों हेतु निर्मित',
    
    // Nav
    navHome: 'मुख्य पृष्ठ',
    navMap: 'लाइव जनसमस्या मैप',
    navReport: 'समस्या दर्ज करें',
    navTrack: 'स्थिति जांचें (Track)',
    navMyComplaints: 'मेरी शिकायतें',
    navStaffQueue: 'अधिकारी कार्य कतार',
    navAdmin: 'एडमिन डैशबोर्ड',
    navAiAnalytics: 'सांख्यिकी एवं रिपोर्ट',
    demoRole: 'डेमो रोल',
    login: 'लॉग इन करें',
    register: 'खाता बनाएं',
    logout: 'लॉग आउट',
    
    // Status Tracker
    trackTitle: 'शिकायत की स्थिति जांचें (Track Status)',
    trackSubtitle: 'अपनी शिकायत संख्या (Ticket Number) दर्ज कर लाइव स्थिति, संबद्ध विभाग एवं किए गए कार्य की रिपोर्ट देखें।',
    trackInputPlaceholder: 'शिकायत संख्या दर्ज करें (उदा. CP-2026-001 या GNN-2026-001)...',
    trackButton: 'स्थिति खोजें',
    trackNotFound: 'इस शिकायत संख्या का कोई रिकॉर्ड नहीं मिला। कृपया नंबर जांचें और पुनः प्रयास करें।',
    trackDetailsTitle: 'शिकायत प्रगति एवं कार्य रिपोर्ट',
    ticketNoLabel: 'शिकायत संख्या',
    assignedDeptLabel: 'संबद्ध विभाग',
    assignedOfficerLabel: 'क्षेत्रीय अधिकारी',
    workDoneReportTitle: 'किए गए कार्य एवं निवारण की रिपोर्ट',
    noWorkDoneYet: 'फील्ड टीम मौके के लिए प्रेषित कर दी गई है। कार्य प्रगति पर है।',
    auditHistoryTitle: 'समयबद्ध ऑडिट एवं स्थिति इतिहास',
    
    // Report Page
    reportHeader: 'नागरिक जनसमस्या पंजीकरण',
    reportSubheader: 'फोटो जोड़ें, लाइव GPS स्थान चुनें और अपनी शिकायत दर्ज करें। प्रणाली डुप्लीकेट शिकायतों को रोककर सीधे संबंधित विभाग को भेजती है।',
    step1Title: '1. समस्या की फोटो खींचें / अपलोड करें',
    step2Title: '2. घटना स्थल एवं लाइव मैप',
    step3Title: '3. श्रेणी एवं विस्तृत विवरण',
    detectGpsBtn: 'लाइव GPS स्थान प्राप्त करें',
    selectedCoord: 'अक्षांश व देशांतर',
    zoneLabel: 'शहर का ज़ोन',
    addressPlaceholder: 'मार्ग, लैंडमार्क या मोहल्ले का सटीक पता...',
    titleLabel: 'समस्या का शीर्षक',
    titlePlaceholder: 'संक्षिप्त विवरण (उदा. मुख्य मार्ग पर गहरा गड्ढा जिससे जाम लग रहा है)',
    descLabel: 'विस्तृत विवरण',
    descPlaceholder: 'सटीक जानकारी दें, जैसे गड्ढे की गहराई, जलभराव, पैदल यात्रियों या वाहनों के लिए खतरा...',
    submitBtn: 'शिकायत सबमिट करें',
    submittingBtn: 'जांच व सबमिट हो रही है...',
    deptAssignedNotice: 'संबंधित नगर निकाय विभाग:',
    targetSlaLabel: 'अपेक्षित निस्तारण समय:',
    
    // Duplicate Modal
    dupModalTitle: '⚠️ यह शिकायत पहले से पंजीकृत है!',
    dupModalSubtitle: 'इस स्थान एवं समस्या की शिकायत पहले ही दर्ज की जा चुकी है और इस पर कार्यवाही जारी है।',
    dupModalTicket: 'सक्रिय मास्टर टिकट संख्या:',
    dupModalDate: 'दर्ज दिनांक:',
    dupModalStatus: 'वर्तमान स्थिति:',
    dupModalExplain: 'डेटा के दोहराव को रोकने एवं नगर निगम टीमों के कुशल प्रबंधन के लिए डुप्लीकेट शिकायत दर्ज नहीं की जा सकती। आप मौजूदा शिकायत को देख सकते हैं और उसका समर्थन (Upvote) कर सकते हैं।',
    dupModalViewBtn: 'मौजूदा शिकायत देखें व ट्रैक करें',
    dupModalCloseBtn: 'बंद करें एवं बदलें',
    
    // Landing Page
    heroBadge: 'नागरिक शिकायत समाधान पहल',
    heroHeading1: 'नागरिक समस्याएं दर्ज करें।',
    heroHeading2: 'नगर प्रशासन व क्षेत्रीय टीमों द्वारा त्वरित समाधान।',
    heroDescription: 'सड़क के गड्ढों से लेकर कूड़े के ढेर व खराब स्ट्रीटलाइट तक—फोटो व लाइव GPS के साथ पारदर्शी जनसुनवाई, डुप्लीकेट रोकथाम एवं रीयल-टाइम स्थिति ट्रैकिंग।',
    heroReportBtn: 'नई समस्या दर्ज करें',
    heroTrackBtn: 'शिकायत की स्थिति जांचें',
    heroMapBtn: 'लाइव मैप देखें',
    statsProcessed: 'कुल शिकायतें प्रोसेस',
    statsResolved: 'सफलतापूर्वक निस्तारित',
    statsSla: 'औसत निस्तारण समय',
    statsAiConfidence: 'सक्रिय शहरी वार्ड',
    
    // Footer
    footerAboutTitle: 'CivicPulse के बारे में',
    footerAboutDesc: 'एक आधुनिक नागरिक तकनीक मंच जो जनसमस्याओं के पारदर्शी निवारण, भौगोलिक मैपिंग और सत्यापित रिपोर्टिंग हेतु विकसित किया गया है।',
    footerQuickLinks: 'त्वरित लिंक',
    footerCivicDomains: 'नागरिक समस्याएं',
    footerHelplines: 'आपातकालीन एवं नागरिक हेल्पलाइन',
    footerDisclaimer: 'अस्वीकरण: CivicPulse एक स्वतंत्र, व्यक्तिगत नागरिक प्रौद्योगिकी (Civic Tech) प्रोजेक्ट है जिसे आधुनिक मानकों पर विकसित किया गया है। यह उत्तर प्रदेश शासन या नगर निगम की आधिकारिक वेबसाइट नहीं है।',
    footerBuiltWith: 'नागरिक सुविधा एवं पारदर्शी शासन तकनीक हेतु विकसित',
    
    // Categories
    categories: {
      POTHOLE: 'सड़क के गड्ढे एवं सतह क्षति',
      GARBAGE_ACCUMULATION: 'कूड़े का ढेर एवं गंदगी',
      WATER_LEAKAGE: 'पेयजल पाइपलाइन लीकेज',
      BROKEN_STREETLIGHT: 'खराब / बंद स्ट्रीटलाइट',
      DRAINAGE_PROBLEM: 'नाली अवरोध एवं सीवेज जलभराव',
      DAMAGED_INFRASTRUCTURE: 'क्षतिग्रस्त सार्वजनिक संपत्ति',
      OTHER: 'अन्य नागरिक समस्या',
    },
    
    // Statuses
    statuses: {
      SUBMITTED: 'दर्ज हुई',
      AI_ANALYSIS: 'एआई विश्लेषण',
      PENDING_REVIEW: 'समीक्षाधीन',
      VERIFIED: 'सत्यापित',
      ASSIGNED: 'विभाग को प्रेषित',
      IN_PROGRESS: 'कार्य प्रगति पर',
      RESOLVED: 'निस्तारित',
      CLOSED: 'बंद',
      REOPENED: 'पुनः खुली',
    },

    // Staff Dashboard
    staffHeader: 'विभागीय फील्ड अधिकारी कार्य कतार',
    staffSubheader: 'फील्ड वर्कफ़ोर्स प्रबंधन: कार्य प्रगति अपडेट करें, समाधान का फोटो प्रमाण दर्ज करें और समयबद्ध निस्तारण करें।',
    assignedQueue: 'आवंटित कार्य कतार',
    criticalAlert: 'अति-महत्वपूर्ण (Critical) आपात कार्य कतार में',
    updateWorkStatus: 'कार्य स्थिति अपडेट करें',
    startWorkBtn: 'कार्य प्रारंभ करें (प्रगति पर)',
    completeWorkBtn: 'कार्य पूर्ण व समाधान रिपोर्ट',
    waitingCitizenVerification: 'नागरिक सत्यापन की प्रतीक्षा',
    waitingCitizenVerificationDesc: 'स्टाफ द्वारा कार्य पूर्ण किया जा चुका है। अब केवल शिकायतकर्ता नागरिक ही संतुष्ट होकर टिकट बंद कर सकते हैं या असंतुष्ट होने पर पुनः खोलने का अनुरोध कर सकते हैं।',
    citizenCloseBtn: 'संतुष्ट — शिकायत बंद करें (Close)',
    citizenReopenBtn: 'असंतुष्ट — पुनः खोलने का अनुरोध (Reopen)',
    allTasksComplete: 'सभी कार्य पूर्ण हो चुके हैं!',
    allTasksCompleteSub: 'आपकी विभागीय कतार में कोई लंबित शिकायत नहीं है।',
    updateModalTitle: 'फील्ड कार्य प्रगति अपडेट करें',
    actionTakenLabel: 'की गई कार्यवाही एवं फील्ड नोट्स',
    proofPhotoLabel: 'समाधान का फोटो प्रमाण URL',
    saveUpdateBtn: 'प्रगति अपडेट सुरक्षित करें',

    // Admin Dashboard
    adminHeader: 'केंद्रीय नियंत्रण एवं जनसुनवाई डैशबोर्ड',
    adminSubheader: 'नागरिक सेवा प्रबंधन: विभाग आवंटन, SLA ट्रैकिंग, डुप्लीकेट एकत्रीकरण एवं अधिकारी असाइनमेंट।',
    totalComplaints: 'कुल शिकायतें',
    resolutionRate: 'निस्तारण दर',
    slaCompliance: 'SLA अनुपालन',
    activeWards: 'सक्रिय ज़ोन व वार्ड',
    tabComplaints: 'शिकायतें एवं आवंटन',
    tabDepartments: 'नगर निकाय विभाग व SLAs',
    tabUsers: 'स्टाफ व भूमिकाएं',
    assignStaffBtn: 'विभाग/अधिकारी प्रेषित',
    assignStaffTitle: 'अधिकारी चुनें एवं कार्य असाइन करें',
    selectStaffPlaceholder: '-- जिम्मेदार क्षेत्रीय अधिकारी/स्टाफ चुनें --',
    assignedStatusText: 'अधिकारी को प्रेषित',
    mergeBtn: 'डुप्लीकेट समाहित करें',
    allDepartments: 'सभी विभाग',
    allStatuses: 'सभी स्थितियां',
    searchPlaceholder: 'टिकट संख्या, शीर्षक या पता खोजें...',
  },
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('civicpulse_lang') || 'hi';
  });

  useEffect(() => {
    localStorage.setItem('civicpulse_lang', language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'hi' ? 'en' : 'hi'));
  };

  const t = translations[language] || translations.hi;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
