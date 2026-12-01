import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Image, Alert } from 'react-native';
import { useLanguage } from '../context/LanguageContext';

const DEPT_MAP: Record<string, { code: string; nameEn: string; nameHi: string; sla: number }> = {
  POTHOLE: { code: 'GNN-ROADS', nameEn: 'PWD / Road Maintenance', nameHi: 'निर्माण एवं सड़क रखरखाव विभाग', sla: 48 },
  GARBAGE_ACCUMULATION: { code: 'GNN-SANI', nameEn: 'Health & Sanitation', nameHi: 'स्वास्थ्य एवं स्वच्छता विभाग', sla: 24 },
  WATER_LEAKAGE: { code: 'GNN-WATER', nameEn: 'Jalkal Vibhag / Water Supply', nameHi: 'जलकल विभाग (पेयजल)', sla: 24 },
  BROKEN_STREETLIGHT: { code: 'GNN-LIGHT', nameEn: 'Street Light Division', nameHi: 'पथ प्रकाश विभाग', sla: 36 },
  DRAINAGE_PROBLEM: { code: 'GNN-DRAN', nameEn: 'Drainage & Sewage', nameHi: 'जल निकासी विभाग', sla: 48 },
  DAMAGED_INFRASTRUCTURE: { code: 'GNN-ROADS', nameEn: 'Civil Infrastructure Division', nameHi: 'नागरिक ढांचा विभाग', sla: 72 },
  OTHER: { code: 'GNN-HQ', nameEn: 'GNN Municipal Control Room', nameHi: 'नगर निगम केंद्रीय नियंत्रण कक्ष', sla: 48 },
};

export const ReportIssueScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t, language } = useLanguage();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('POTHOLE');
  const [zone, setZone] = useState('कवि नगर जोन (Kavi Nagar)');
  const [latitude, setLatitude] = useState(28.7041);
  const [longitude, setLongitude] = useState(77.4422);
  const [address, setAddress] = useState('राज नगर एक्सटेंशन मुख्य मार्ग, वार्ड 14, गाज़ियाबाद');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600');
  const [aiScanned, setAiScanned] = useState(true);
  const [hasDuplicate, setHasDuplicate] = useState(true);
  const [mergeIntoDuplicate, setMergeIntoDuplicate] = useState(false);

  const activeDept = DEPT_MAP[category] || DEPT_MAP.OTHER;

  const handleDetectGPS = () => {
    setLatitude(28.6692);
    setLongitude(77.4538);
    setAddress('नवयुग मार्केट, घंटाघर रोड, वार्ड 32, गाज़ियाबाद');
    setZone('सिटी जोन (City Zone)');
    Alert.alert('GPS स्थान निर्धारित', 'अक्षांश: 28.6692, देशांतर: 77.4538 (घंटाघर, गाज़ियाबाद)');
  };

  const handleSubmit = () => {
    if (!title || !description) {
      Alert.alert('आवश्यक फ़ील्ड', 'कृपया शीर्षक एवं विवरण दर्ज करें।');
      return;
    }
    const ticketNo = `GNN-2026-${Math.floor(100 + Math.random() * 900)}`;
    if (mergeIntoDuplicate) {
      Alert.alert(
        'शिकायत समाहित (Merged)!',
        `यह डुप्लीकेट रिपोर्ट मुख्य शिकायत में जोड़ दी गई है। नगर निगम में केवल एक सक्रिय टिकट रहेगा।`,
        [{ text: 'ठीक है', onPress: () => navigation.navigate('Home') }]
      );
    } else {
      Alert.alert(
        'शिकायत दर्ज (CivicPulse AI)',
        `शिकायत संख्या #${ticketNo} दर्ज कर ${activeDept.nameHi} को समाधान हेतु प्रेषित कर दी गई है। अपेक्षित निस्तारण समय: ${activeDept.sla} घंटे।`,
        [{ text: 'ठीक है', onPress: () => navigation.navigate('Home') }]
      );
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.govHeaderBox}>
        <Text style={styles.govTitle}>CivicPulse AI (गाज़ियाबाद)</Text>
        <Text style={styles.govSubtitle}>नागरिक जनसमस्या पंजीकरण (Grievance Registration)</Text>
      </View>

      {/* 1. Camera / Photo Capture Preview */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardHeader}>1. {t.takePhoto}</Text>
          {imageUrl ? (
            <TouchableOpacity
              onPress={() => {
                setImageUrl('');
                setAiScanned(false);
                Alert.alert('फ़ोटो हटाई गई', 'गलत फ़ोटो हटा दी गई है।');
              }}
            >
              <Text style={{ color: '#EF4444', fontSize: 12, fontWeight: 'bold' }}>✕ फ़ोटो हटाएं</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {imageUrl ? (
          <View style={styles.imageWrapper}>
            <Image source={{ uri: imageUrl }} style={styles.previewImage} />
            <TouchableOpacity
              style={styles.removePhotoBtn}
              onPress={() => {
                setImageUrl('');
                setAiScanned(false);
                Alert.alert('फ़ोटो हटाई गई', 'गलत फ़ोटो हटा दी गई है।');
              }}
            >
              <Text style={styles.removePhotoText}>✕</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.noPhotoBox}>
            <Text style={styles.noPhotoText}>कोई फ़ोटो अपलोड नहीं है</Text>
          </View>
        )}
        
        {aiScanned && imageUrl ? (
          <View style={styles.aiBadgeBox}>
            <Text style={styles.aiBadgeTitle}>⚡ {t.aiScanReady}</Text>
            <Text style={styles.aiBadgeSub}>
              YOLOv8 AI मॉडल द्वारा सड़क के गड्ढे (Pothole Cavity) की पहचान: 94.2% सटीकता
            </Text>
          </View>
        ) : null}

        <View style={styles.photoButtonsRow}>
          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => {
              setImageUrl('https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600');
              setAiScanned(true);
              Alert.alert('कैमरा', 'लाइव फोटो ली गई');
            }}
          >
            <Text style={styles.btnSecondaryText}>📷 {t.takePhoto}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => {
              setImageUrl('https://images.unsplash.com/photo-1542013936693-884638332954?w=600');
              setAiScanned(true);
              Alert.alert('गैलरी', 'गैलरी से फोटो चुनी गई');
            }}
          >
            <Text style={styles.btnSecondaryText}>🖼️ {t.selectFromGallery}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. GPS Location Detection */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardHeader}>2. गाज़ियाबाद लाइव GPS स्थान</Text>
          <TouchableOpacity onPress={handleDetectGPS}>
            <Text style={styles.linkText}>🎯 {t.detectGps}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.gpsDisplayBox}>
          <Text style={styles.gpsCoordText}>📍 अक्षांश: {latitude}, देशांतर: {longitude}</Text>
          <Text style={styles.gpsAddressText}>{address}</Text>
          <Text style={styles.gpsZoneText}>जोन: {zone}</Text>
        </View>
      </View>

      {/* 3. Category & Department Mapping */}
      <View style={styles.card}>
        <Text style={styles.cardHeader}>3. समस्या की श्रेणी एवं संबंधित नगर निगम विभाग</Text>
        <View style={styles.categoryPills}>
          {Object.entries(t.categories).map(([k, label]) => (
            <TouchableOpacity
              key={k}
              style={[styles.catPill, category === k && styles.catPillActive]}
              onPress={() => setCategory(k)}
            >
              <Text style={[styles.catPillText, category === k && styles.catPillTextActive]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Respective Department Banner */}
        <View style={styles.deptCard}>
          <Text style={styles.deptCardTag}>{t.assignedDeptLabel}</Text>
          <Text style={styles.deptCardTitle}>
            {language === 'hi' ? activeDept.nameHi : activeDept.nameEn} ({activeDept.code})
          </Text>
          <Text style={styles.deptCardSla}>
            मानक निस्तारण समय (Target SLA): {activeDept.sla} घंटे
          </Text>
        </View>

        {/* Duplicate Detection Alert & Merge Option */}
        {hasDuplicate && (
          <View style={styles.duplicateCard}>
            <Text style={styles.duplicateTitle}>⚠️ संभावित डुप्लीकेट शिकायत मिली!</Text>
            <Text style={styles.duplicateDesc}>
              इस स्थान (राज नगर एक्सटेंशन) पर 2 घंटे पहले एक समान शिकायत #GNN-2026-101 दर्ज हो चुकी है।
            </Text>
            <TouchableOpacity
              style={[styles.mergeToggle, mergeIntoDuplicate && styles.mergeToggleActive]}
              onPress={() => setMergeIntoDuplicate(!mergeIntoDuplicate)}
            >
              <Text style={styles.mergeToggleText}>
                {mergeIntoDuplicate ? '✓ इस डुप्लीकेट को मुख्य शिकायत में समाहित करें' : '◻️ मुख्य शिकायत में समाहित करें (अनुशंसित)'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.label}>समस्या शीर्षक (Title)</Text>
        <TextInput
          style={styles.input}
          placeholder={t.titlePlaceholder}
          placeholderTextColor="#94A3B8"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>विस्तृत विवरण (Description)</Text>
        <TextInput
          style={[styles.input, { height: 85, textAlignVertical: 'top' }]}
          placeholder={t.descPlaceholder}
          placeholderTextColor="#94A3B8"
          multiline
          value={description}
          onChangeText={setDescription}
        />
      </View>

      {/* Submit Button */}
      <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
        <Text style={styles.submitBtnText}>{t.submitComplaint} →</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B132B' },
  content: { padding: 16, paddingBottom: 40 },
  govHeaderBox: {
    padding: 14,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    marginBottom: 14,
    borderLeftWidth: 5,
    borderLeftColor: '#38BDF8',
  },
  govTitle: { fontSize: 18, fontWeight: 'bold', color: '#F8FAFC' },
  govSubtitle: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  card: {
    backgroundColor: '#162238',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  cardHeader: { fontSize: 14, fontWeight: 'bold', color: '#E2E8F0', marginBottom: 12 },
  previewImage: { width: '100%', height: 180, borderRadius: 12, backgroundColor: '#0A0F1D' },
  aiBadgeBox: {
    marginTop: 10,
    padding: 10,
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.3)',
  },
  aiBadgeTitle: { fontSize: 12, fontWeight: 'bold', color: '#38BDF8' },
  aiBadgeSub: { fontSize: 11, color: '#CBD5E1', marginTop: 2 },
  photoButtonsRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  btnSecondary: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#1E293B',
    borderRadius: 10,
    alignItems: 'center',
  },
  btnSecondaryText: { color: '#F1F5F9', fontSize: 12, fontWeight: 'bold' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  linkText: { color: '#38BDF8', fontSize: 12, fontWeight: 'bold' },
  gpsDisplayBox: {
    backgroundColor: '#0F172A',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  gpsCoordText: { color: '#38BDF8', fontSize: 12, fontWeight: 'bold' },
  gpsAddressText: { color: '#E2E8F0', fontSize: 12, marginTop: 3 },
  gpsZoneText: { color: '#94A3B8', fontSize: 11, marginTop: 2 },
  categoryPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#0F172A',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  catPillActive: { backgroundColor: 'rgba(6, 182, 212, 0.2)', borderColor: '#06B6D4' },
  catPillText: { fontSize: 11, color: '#94A3B8', fontWeight: 'bold' },
  catPillTextActive: { color: '#38BDF8' },
  deptCard: {
    backgroundColor: 'rgba(30, 58, 138, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.4)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  deptCardTag: { fontSize: 10, fontWeight: 'bold', color: '#93C5FD', textTransform: 'uppercase' },
  deptCardTitle: { fontSize: 13, fontWeight: 'bold', color: '#FFFFFF', marginTop: 2 },
  deptCardSla: { fontSize: 11, color: '#6EE7B7', marginTop: 2 },
  duplicateCard: {
    backgroundColor: 'rgba(180, 83, 9, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  duplicateTitle: { fontSize: 12, fontWeight: 'bold', color: '#FBBF24' },
  duplicateDesc: { fontSize: 11, color: '#E2E8F0', marginTop: 2, lineHeight: 16 },
  mergeToggle: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#1E293B',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  mergeToggleActive: { backgroundColor: '#78350F' },
  mergeToggleText: { fontSize: 11, fontWeight: 'bold', color: '#FEF3C7' },
  label: { fontSize: 11, fontWeight: 'bold', color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 },
  input: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    color: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    marginBottom: 12,
  },
  submitBtn: {
    backgroundColor: '#0284C7',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  submitBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  imageWrapper: { position: 'relative', width: '100%', height: 180, borderRadius: 12, overflow: 'hidden', marginBottom: 10 },
  removePhotoBtn: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(239, 68, 68, 0.9)', width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  removePhotoText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  noPhotoBox: { width: '100%', height: 120, borderRadius: 12, backgroundColor: '#0F172A', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#334155', borderStyle: 'dashed', marginBottom: 10 },
  noPhotoText: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
});
