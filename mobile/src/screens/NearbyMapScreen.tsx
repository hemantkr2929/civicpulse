import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLanguage } from '../context/LanguageContext';

export const NearbyMapScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useLanguage();
  const [selectedRadius, setSelectedRadius] = useState('5km');

  const nearbyMarkers = [
    { id: 'cmp-gnn-001', ticket: 'GNN-2026-001', title: 'राज नगर एक्सटेंशन मुख्य मार्ग पर गहरा गड्ढा', dist: '150m', status: 'IN_PROGRESS', category: 'POTHOLE', zone: 'Kavi Nagar' },
    { id: 'cmp-gnn-002', ticket: 'GNN-2026-002', title: 'मोहन नगर चौराहे के पास पेयजल पाइपलाइन लीकेज', dist: '1.2km', status: 'ASSIGNED', category: 'WATER_LEAKAGE', zone: 'Mohan Nagar' },
    { id: 'cmp-gnn-003', ticket: 'GNN-2026-003', title: 'इंदिरापुरम नीति खंड-2 में कचरे का भारी ढेर', dist: '2.4km', status: 'RESOLVED', category: 'GARBAGE_ACCUMULATION', zone: 'Vasundhara' },
    { id: 'cmp-gnn-004', ticket: 'GNN-2026-004', title: 'वैशाली सेक्टर-4 में खराब स्ट्रीटलाइट्स', dist: '3.1km', status: 'VERIFIED', category: 'BROKEN_STREETLIGHT', zone: 'Vasundhara' },
  ];

  return (
    <View style={styles.container}>
      {/* Map Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>गाज़ियाबाद जनसमस्या मैप</Text>
          <Text style={styles.headerSub}>CivicPulse AI Live Radar</Text>
        </View>
        <View style={styles.radiusSelector}>
          {['1km', '3km', '5km'].map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.radiusBtn, selectedRadius === r && styles.radiusBtnActive]}
              onPress={() => setSelectedRadius(r)}
            >
              <Text style={[styles.radiusBtnText, selectedRadius === r && styles.radiusBtnTextActive]}>
                {r}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Simulated Map View Container */}
      <View style={styles.mapContainer}>
        <View style={styles.radarPulse}>
          <Text style={styles.radarCenterPin}>📍</Text>
        </View>
        <Text style={styles.mapNotice}>
          GPS केंद्र: 28.6692, 77.4538 (घंटाघर, गाज़ियाबाद)
        </Text>
        <Text style={styles.mapSubNotice}>
          कवि नगर • वसुंधरा • मोहन नगर • विजय नगर जोन सक्रिय
        </Text>
      </View>

      {/* Nearby Incident Cards */}
      <ScrollView style={styles.listContainer} contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.listTitle}>गाज़ियाबाद में सक्रिय समस्याएं ({nearbyMarkers.length})</Text>
        {nearbyMarkers.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.card}
            onPress={() => navigation.navigate('Tracking', { complaintId: item.id })}
          >
            <View style={styles.cardRow}>
              <Text style={styles.ticketText}>{item.ticket}</Text>
              <Text style={styles.distBadge}>📍 {item.dist} दूर</Text>
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <View style={styles.cardRow}>
              <Text style={styles.catText}>जोन: {item.zone}</Text>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070D18' },
  header: { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#1E293B' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  headerSub: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  radiusSelector: { flexDirection: 'row', gap: 6 },
  radiusBtn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: '#1E293B' },
  radiusBtnActive: { backgroundColor: '#06B6D4' },
  radiusBtnText: { color: '#94A3B8', fontSize: 11, fontWeight: 'bold' },
  radiusBtnTextActive: { color: '#0A192F' },
  mapContainer: { height: 200, backgroundColor: '#0A192F', alignItems: 'center', justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: '#1E293B' },
  radarPulse: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(6, 182, 212, 0.2)', borderWidth: 2, borderColor: '#06B6D4', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  radarCenterPin: { fontSize: 24 },
  mapNotice: { color: '#94A3B8', fontSize: 11, fontFamily: 'monospace' },
  mapSubNotice: { color: '#06B6D4', fontSize: 10, marginTop: 4, fontWeight: '600' },
  listContainer: { flex: 1 },
  listTitle: { fontSize: 13, fontWeight: '700', color: '#FFFFFF', marginBottom: 10 },
  card: { backgroundColor: '#0F172A', borderRadius: 14, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#1E293B' },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  ticketText: { color: '#06B6D4', fontFamily: 'monospace', fontSize: 11, fontWeight: 'bold' },
  distBadge: { color: '#38BDF8', fontSize: 10, fontWeight: '600' },
  cardTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', marginBottom: 6 },
  catText: { color: '#94A3B8', fontSize: 10, fontWeight: '600' },
  statusText: { color: '#F59E0B', fontSize: 10, fontWeight: 'bold' },
});
