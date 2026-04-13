import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  I18nManager,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

I18nManager.allowRTL(true);

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

type LeaderboardEntry = {
  id: string;
  player_name: string;
  final_level: number;
  final_score: number;
  timestamp: string;
};

export default function LeaderboardScreen() {
  const router = useRouter();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/leaderboard`);
      const data = await res.json();
      setEntries(data.filter((e: LeaderboardEntry) => e.player_name && e.final_score > 0));
    } catch (e) {
      console.error('Failed to fetch leaderboard:', e);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (index: number) => {
    if (index === 0) return { name: 'trophy' as const, color: '#fbbf24' };
    if (index === 1) return { name: 'medal' as const, color: '#c0c0c0' };
    if (index === 2) return { name: 'medal' as const, color: '#cd7f32' };
    return null;
  };

  const renderItem = ({ item, index }: { item: LeaderboardEntry; index: number }) => {
    const rankIcon = getRankIcon(index);
    return (
      <View
        testID={`leaderboard-entry-${index}`}
        style={[styles.entryRow, index < 3 && styles.topThreeRow]}
      >
        <View style={styles.rankCol}>
          {rankIcon ? (
            <Ionicons name={rankIcon.name} size={24} color={rankIcon.color} />
          ) : (
            <Text style={styles.rankText}>{index + 1}</Text>
          )}
        </View>
        <View style={styles.nameCol}>
          <Text style={styles.nameText} numberOfLines={1}>{item.player_name}</Text>
        </View>
        <View style={styles.scoreCol}>
          <Text style={styles.entryScore}>{item.final_score.toLocaleString()}</Text>
          <Text style={styles.entryLevel}>مستوى {item.final_level}</Text>
        </View>
      </View>
    );
  };

  return (
    <LinearGradient colors={['#0f0a1e', '#1a1235', '#0f0a1e']} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            testID="back-button"
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-forward" size={24} color="#d8b4fe" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>لوحة المتصدرين</Text>
          <View style={{ width: 40 }} />
        </View>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#ec4899" />
            <Text style={styles.loadingText}>جاري التحميل...</Text>
          </View>
        ) : entries.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons name="trophy-outline" size={64} color="#a78bfa" />
            <Text style={styles.emptyText}>لا توجد نتائج بعد</Text>
            <Text style={styles.emptySubtext}>كن أول من يسجل نتيجة!</Text>
          </View>
        ) : (
          <FlatList
            data={entries}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* Home Button */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            testID="go-home-button"
            onPress={() => router.replace('/')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#ec4899', '#9333ea']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.homeBtn}
            >
              <Ionicons name="home" size={20} color="#fff" />
              <Text style={styles.homeBtnText}>الصفحة الرئيسية</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#d8b4fe', fontSize: 16, marginTop: 12 },
  emptyText: { color: '#d8b4fe', fontSize: 20, fontWeight: '700', marginTop: 16 },
  emptySubtext: { color: '#a78bfa', fontSize: 15, marginTop: 8 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(26, 18, 53, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#f472b6',
    fontSize: 22,
    fontWeight: '800',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 18, 53, 0.8)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(147, 51, 234, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 8,
  },
  topThreeRow: {
    borderColor: 'rgba(236, 72, 153, 0.4)',
    backgroundColor: 'rgba(26, 18, 53, 0.95)',
  },
  rankCol: {
    width: 40,
    alignItems: 'center',
  },
  rankText: { color: '#a78bfa', fontSize: 18, fontWeight: '700' },
  nameCol: { flex: 1, marginHorizontal: 12 },
  nameText: { color: '#ffffff', fontSize: 16, fontWeight: '600', textAlign: 'right', writingDirection: 'rtl' },
  scoreCol: { alignItems: 'flex-end' },
  entryScore: { color: '#fbbf24', fontSize: 16, fontWeight: '700' },
  entryLevel: { color: '#a78bfa', fontSize: 12, marginTop: 2 },
  bottomBar: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  homeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    paddingVertical: 14,
    gap: 8,
  },
  homeBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
});
