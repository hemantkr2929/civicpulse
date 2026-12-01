import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t, language, toggleLanguage } = useLanguage();
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      {/* User Info Header */}
      <View style={styles.profileHeader}>
        <Image
          source={{ uri: user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' }}
          style={styles.avatar}
        />
        <Text style={styles.userName}>{user?.fullName || 'Citizen User'}</Text>
        <Text style={styles.userRole}>{user?.role || 'CITIZEN'}</Text>
        <Text style={styles.userEmail}>{user?.email || 'citizen@civicpulse.org'}</Text>
      </View>

      {/* Language Switcher Setting */}
      <View style={styles.settingBox}>
        <Text style={styles.settingTitle}>🌐 {t.languageToggle}</Text>
        <TouchableOpacity style={styles.langToggleBtn} onPress={toggleLanguage}>
          <Text style={styles.langToggleText}>
            {language === 'en' ? 'हिंदी में बदलें (Switch to Hindi)' : 'Switch to English'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* App Information */}
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>CivicPulse AI Smart City Node</Text>
        <Text style={styles.infoSub}>Connected to City Cloud: v2.4.1</Text>
        <Text style={styles.infoSub}>PostgreSQL + PostGIS Geolocation Active</Text>
      </View>

      {/* Logout Button */}
      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() => {
          logout();
          Alert.alert('Signed Out', 'You have been logged out.');
        }}
      >
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070D18', padding: 20 },
  profileHeader: { alignItems: 'center', marginBottom: 28 },
  avatar: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: '#06B6D4', marginBottom: 12 },
  userName: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  userRole: { fontSize: 11, fontFamily: 'monospace', color: '#06B6D4', fontWeight: 'bold', marginTop: 2 },
  userEmail: { fontSize: 12, color: '#94A3B8', marginTop: 4 },
  settingBox: { backgroundColor: '#0F172A', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#1E293B', marginBottom: 16 },
  settingTitle: { fontSize: 13, fontWeight: '700', color: '#FFFFFF', marginBottom: 10 },
  langToggleBtn: { backgroundColor: '#06B6D4', padding: 12, borderRadius: 10, alignItems: 'center' },
  langToggleText: { color: '#0A192F', fontWeight: '800', fontSize: 12 },
  infoBox: { backgroundColor: '#0F172A', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#1E293B', marginBottom: 24 },
  infoTitle: { fontSize: 12, fontWeight: '700', color: '#FFFFFF', marginBottom: 4 },
  infoSub: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  logoutBtn: { backgroundColor: '#1E293B', padding: 14, borderRadius: 12, alignItems: 'center' },
  logoutText: { color: '#F43F5E', fontWeight: 'bold', fontSize: 13 },
});
