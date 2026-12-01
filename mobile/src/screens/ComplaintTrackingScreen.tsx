import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { useLanguage } from '../context/LanguageContext';

export const ComplaintTrackingScreen: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const { t } = useLanguage();
  const complaintId = route?.params?.complaintId || 'cmp-gnn-001';

  const complaintStore: Record<string, { ticket: string; title: string; address: string; status: string; stageIdx: number; image: string }> = {
    'cmp-gnn-001': {
      ticket: 'GNN-2026-001',
      title: 'राज नगर एक्सटेंशन मुख्य मार्ग पर गहरा खतरनाक गड्ढा',
      address: 'राज नगर एक्सटेंशन मुख्य मार्ग, वार्ड 14, कवि नगर ज़ोन',
      status: 'IN_PROGRESS',
      stageIdx: 4,
      image: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=500',
    },
    'cmp-gnn-002': {
      ticket: 'GNN-2026-002',
      title: 'मोहन नगर चौराहे के पास पेयजल मुख्य लाइन लीकेज',
      address: 'मोहन नगर चौराहा, साहिबाबाद, मोहन नगर ज़ोन',
      status: 'ASSIGNED',
      stageIdx: 3,
      image: 'https://images.unsplash.com/photo-1542013936693-884638332954?w=500',
    },
    'cmp-gnn-003': {
      ticket: 'GNN-2026-003',
      title: 'इंदिरापुरम नीति खंड-2 में कचरे का भारी ढेर',
      address: 'नीति खंड-2, वैशाली रोड, वसुंधरा ज़ोन',
      status: 'RESOLVED',
      stageIdx: 5,
      image: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=500',
    },
  };

  const item = complaintStore[complaintId] || complaintStore['cmp-gnn-001'];
  const stages = ['SUBMITTED', 'AI_ANALYSIS', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
  const currentStageIndex = item.stageIdx;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Ticket Header */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.ticketBadge}>{item.ticket}</Text>
          <Text style={styles.statusBadge}>{item.status}</Text>
        </View>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.address}>📍 {item.address}</Text>
      </View>

      {/* Lifecycle Progress Stepper */}
      <View style={styles.card}>
        <Text style={styles.cardHeader}>Complaint Lifecycle Progress</Text>
        <View style={styles.stepperContainer}>
          {stages.map((st, idx) => {
            const isCompleted = idx <= currentStageIndex;
            const isCurrent = idx === currentStageIndex;
            return (
              <View key={st} style={styles.stepRow}>
                <View style={[styles.stepCircle, isCompleted && styles.stepCircleActive, isCurrent && styles.stepCircleCurrent]}>
                  <Text style={styles.stepNum}>{idx + 1}</Text>
                </View>
                <View style={styles.stepTextContainer}>
                  <Text style={[styles.stepLabel, isCompleted && styles.stepLabelActive]}>
                    {t.status[st as keyof typeof t.status] || st}
                  </Text>
                  {isCurrent && (
                    <Text style={styles.stepSub}>Roads patch crew #KA-01-G-4412 on site with hot-mix bitumen.</Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* AI Computer Vision Scan Card */}
      <View style={styles.card}>
        <Text style={styles.cardHeader}>AI Computer Vision Inspection</Text>
        <Image
          source={{ uri: item.image }}
          style={styles.evidenceImage}
        />
        <View style={styles.aiDetailsBox}>
          <Text style={styles.aiDetailText}>• Model: CivicPulse-YOLOv8x + EfficientNetV2</Text>
          <Text style={styles.aiDetailText}>• Detected: Pothole Cavity (94.2% Confidence)</Text>
          <Text style={styles.aiDetailText}>• Urgency: CRITICAL (6h Target SLA)</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.btnReopen}
          onPress={() => Alert.alert('Reopen Request', 'Reopen justification requested.')}
        >
          <Text style={styles.btnReopenText}>{t.reopenTicket}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.btnClose}
          onPress={() => Alert.alert('Verified', 'Ticket officially closed by citizen.')}
        >
          <Text style={styles.btnCloseText}>{t.approveClose}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070D18' },
  content: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: '#0F172A', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#1E293B', marginBottom: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  ticketBadge: { fontFamily: 'monospace', color: '#06B6D4', fontWeight: 'bold', fontSize: 13 },
  statusBadge: { backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#F59E0B', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, fontSize: 10, fontWeight: 'bold' },
  title: { fontSize: 16, fontWeight: '800', color: '#FFFFFF', marginBottom: 6 },
  address: { fontSize: 12, color: '#94A3B8' },
  cardHeader: { fontSize: 13, fontWeight: '800', color: '#FFFFFF', marginBottom: 14 },
  stepperContainer: { paddingLeft: 6 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  stepCircle: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#1E293B', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  stepCircleActive: { backgroundColor: '#10B981' },
  stepCircleCurrent: { backgroundColor: '#06B6D4' },
  stepNum: { color: '#0A192F', fontSize: 10, fontWeight: 'bold' },
  stepTextContainer: { flex: 1 },
  stepLabel: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  stepLabelActive: { color: '#FFFFFF', fontWeight: 'bold' },
  stepSub: { fontSize: 10, color: '#06B6D4', marginTop: 2 },
  evidenceImage: { width: '100%', height: 160, borderRadius: 10, marginBottom: 10 },
  aiDetailsBox: { backgroundColor: '#0A192F', padding: 10, borderRadius: 8 },
  aiDetailText: { color: '#94A3B8', fontSize: 11, marginBottom: 2 },
  actionsRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  btnReopen: { flex: 1, backgroundColor: '#1E293B', padding: 14, borderRadius: 12, alignItems: 'center' },
  btnReopenText: { color: '#F59E0B', fontSize: 12, fontWeight: 'bold' },
  btnClose: { flex: 1, backgroundColor: '#10B981', padding: 14, borderRadius: 12, alignItems: 'center' },
  btnCloseText: { color: '#0A192F', fontSize: 12, fontWeight: 'bold' },
});
