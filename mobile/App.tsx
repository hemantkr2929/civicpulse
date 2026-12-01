import React, { useState } from 'react';
import { SafeAreaView, StatusBar, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import { LanguageProvider, useLanguage } from './src/context/LanguageContext';

import { HomeScreen } from './src/screens/HomeScreen';
import { ReportIssueScreen } from './src/screens/ReportIssueScreen';
import { NearbyMapScreen } from './src/screens/NearbyMapScreen';
import { ComplaintTrackingScreen } from './src/screens/ComplaintTrackingScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';

const MainNavigator = () => {
  const { t } = useLanguage();
  const [currentTab, setCurrentTab] = useState<'Home' | 'Report' | 'Map' | 'Tracking' | 'Profile'>('Home');
  const [activeComplaintId, setActiveComplaintId] = useState<string>('cmp-gnn-001');

  const navigate = (scr: 'Home' | 'Report' | 'Map' | 'Tracking' | 'Profile', params?: { complaintId?: string }) => {
    if (params?.complaintId) {
      setActiveComplaintId(params.complaintId);
    }
    setCurrentTab(scr);
  };

  const nav = { navigate };

  const renderScreen = () => {
    switch (currentTab) {
      case 'Home':
        return <HomeScreen navigation={nav} />;
      case 'Report':
        return <ReportIssueScreen navigation={nav} />;
      case 'Map':
        return <NearbyMapScreen navigation={nav} />;
      case 'Tracking':
        return <ComplaintTrackingScreen route={{ params: { complaintId: activeComplaintId } }} navigation={nav} />;
      case 'Profile':
        return <ProfileScreen navigation={nav} />;
      default:
        return <HomeScreen navigation={nav} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#070D18" />
      <View style={styles.screenContent}>{renderScreen()}</View>

      {/* Modern Bottom Navigation Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => setCurrentTab('Home')}>
          <Text style={[styles.tabIcon, currentTab === 'Home' && styles.tabIconActive]}>🏠</Text>
          <Text style={[styles.tabLabel, currentTab === 'Home' && styles.tabLabelActive]}>{t.home}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => setCurrentTab('Report')}>
          <View style={styles.reportFab}>
            <Text style={{ fontSize: 20 }}>➕</Text>
          </View>
          <Text style={[styles.tabLabel, currentTab === 'Report' && styles.tabLabelActive]}>{t.report}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => setCurrentTab('Map')}>
          <Text style={[styles.tabIcon, currentTab === 'Map' && styles.tabIconActive]}>🗺️</Text>
          <Text style={[styles.tabLabel, currentTab === 'Map' && styles.tabLabelActive]}>{t.map}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => setCurrentTab('Tracking')}>
          <Text style={[styles.tabIcon, currentTab === 'Tracking' && styles.tabIconActive]}>📊</Text>
          <Text style={[styles.tabLabel, currentTab === 'Tracking' && styles.tabLabelActive]}>Track</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => setCurrentTab('Profile')}>
          <Text style={[styles.tabIcon, currentTab === 'Profile' && styles.tabIconActive]}>👤</Text>
          <Text style={[styles.tabLabel, currentTab === 'Profile' && styles.tabLabelActive]}>{t.profile}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <MainNavigator />
      </LanguageProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#070D18' },
  screenContent: { flex: 1 },
  tabBar: {
    height: 64,
    backgroundColor: '#0F172A',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabItem: { alignItems: 'center', justifyContent: 'center' },
  tabIcon: { fontSize: 18, color: '#64748B' },
  tabIconActive: { color: '#06B6D4' },
  tabLabel: { fontSize: 10, color: '#64748B', fontWeight: 'bold', marginTop: 2 },
  tabLabelActive: { color: '#06B6D4' },
  reportFab: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#06B6D4',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -8,
  },
});
