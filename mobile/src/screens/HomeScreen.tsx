import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useLanguage();
  const { user } = useAuth();

  const recentIssues = [
    {
      id: 'cmp-gnn-001',
      ticket: 'GNN-2026-001',
      title: 'राज नगर एक्सटेंशन मुख्य मार्ग पर गहरा खतरनाक गड्ढा',
      category: 'POTHOLE',
      status: 'IN_PROGRESS',
      priority: 'CRITICAL',
      zone: 'कवि नगर',
      dept: 'निर्माण विभाग (PWD)',
      image: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=400',
    },
    {
      id: 'cmp-gnn-002',
      ticket: 'GNN-2026-002',
      title: 'मोहन नगर चौराहे के पास पेयजल मुख्य लाइन लीकेज',
      category: 'WATER_LEAKAGE',
      status: 'ASSIGNED',
      priority: 'HIGH',
      zone: 'मोहन नगर',
      dept: 'जलकल विभाग',
      image: 'https://images.unsplash.com/photo-1542013936693-884638332954?w=400',
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header Greeting */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greetingTitle}>CivicPulse AI</Text>
          <Text style={styles.greetingSub}>{user ? `नागरिक: ${user.fullName}` : 'गाज़ियाबाद नागरिक समस्या निवारण पोर्टल'}</Text>
        </View>
        <TouchableOpacity
          style={styles.avatarButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Image
            source={{ uri: user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' }}
            style={styles.avatar}
          />
        </TouchableOpacity>
      </View>

      {/* Helpline Strip */}
      <View style={styles.helplineBox}>
        <Text style={styles.helplineText}>📞 नागरिक सहायता हेल्पलाइन: 1800-180-3012 | 1076</Text>
      </View>

      {/* Quick Action Report Card */}
      <TouchableOpacity
        style={styles.heroReportCard}
        onPress={() => navigation.navigate('Report')}
      >
        <View style={styles.heroTextContainer}>
          <Text style={styles.heroBadge}>CivicPulse AI Engine</Text>
          <Text style={styles.heroTitle}>{t.quickReport}</Text>
          <Text style={styles.heroDesc}>लाइव फोटो खींचें व GPS लोकेशन चुनें। संबंधित विभाग को त्वरित प्रेषण।</Text>
        </View>
        <View style={styles.reportIconCircle}>
          <Text style={styles.reportIconText}>📸</Text>
        </View>
      </TouchableOpacity>

      {/* Stats Counter */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>6</Text>
          <Text style={styles.statLabel}>{t.totalReported}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#F59E0B' }]}>3</Text>
          <Text style={styles.statLabel}>{t.myActiveComplaints}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#10B981' }]}>3</Text>
          <Text style={styles.statLabel}>{t.resolvedComplaints}</Text>
        </View>
      </View>

      {/* Active Complaints Feed */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t.myActiveComplaints}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Map')}>
          <Text style={styles.sectionLink}>{t.map} →</Text>
        </TouchableOpacity>
      </View>

      {recentIssues.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={styles.issueCard}
          onPress={() => navigation.navigate('Tracking', { complaintId: item.id })}
        >
          <Image source={{ uri: item.image }} style={styles.cardImage} />
          <View style={styles.cardBody}>
            <View style={styles.cardBadgeRow}>
              <Text style={styles.ticketBadge}>{item.ticket}</Text>
              <Text style={styles.priorityBadge}>{item.priority}</Text>
            </View>
            <Text style={styles.cardTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <View style={styles.statusRow}>
              <Text style={styles.statusText}>
                Status: <Text style={{ color: '#06B6D4', fontWeight: 'bold' }}>{item.status}</Text>
              </Text>
              <Text style={styles.viewDetail}>Track →</Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070D18' },
  content: { padding: 16, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greetingTitle: { fontSize: 24, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.5 },
  greetingSub: { fontSize: 13, color: '#94A3B8', marginTop: 2 },
  avatarButton: { padding: 2 },
  avatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: '#06B6D4' },
  helplineBox: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  helplineText: { fontSize: 11, color: '#F8FAFC', fontWeight: 'bold' },
  heroReportCard: {
    backgroundColor: '#0A192F',
    borderWidth: 1,
    borderColor: '#06B6D4',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  heroTextContainer: { flex: 1, marginRight: 12 },
  heroBadge: { fontSize: 10, fontWeight: '800', color: '#06B6D4', letterSpacing: 1, marginBottom: 4 },
  heroTitle: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  heroDesc: { fontSize: 12, color: '#94A3B8' },
  reportIconCircle: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#06B6D4', alignItems: 'center', justifyContent: 'center' },
  reportIconText: { fontSize: 22 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statBox: { flex: 1, backgroundColor: '#0F172A', padding: 14, borderRadius: 16, borderWidth: 1, borderColor: '#1E293B', alignItems: 'center' },
  statNumber: { fontSize: 24, fontWeight: '800', color: '#06B6D4', marginBottom: 2 },
  statLabel: { fontSize: 10, color: '#94A3B8', textAlign: 'center', fontWeight: '600' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  sectionLink: { fontSize: 12, fontWeight: '700', color: '#06B6D4' },
  issueCard: { backgroundColor: '#0F172A', borderRadius: 16, borderWidth: 1, borderColor: '#1E293B', marginBottom: 12, overflow: 'hidden', flexDirection: 'row' },
  cardImage: { width: 100, height: 100 },
  cardBody: { flex: 1, padding: 12, justifyContent: 'space-between' },
  cardBadgeRow: { flexDirection: 'row', gap: 6, marginBottom: 4 },
  ticketBadge: { fontSize: 10, fontFamily: 'monospace', color: '#06B6D4', fontWeight: 'bold' },
  priorityBadge: { fontSize: 10, fontWeight: 'bold', color: '#F43F5E' },
  cardTitle: { fontSize: 13, fontWeight: '700', color: '#FFFFFF', marginBottom: 6 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusText: { fontSize: 11, color: '#94A3B8' },
  viewDetail: { fontSize: 11, fontWeight: '700', color: '#06B6D4' },
});
