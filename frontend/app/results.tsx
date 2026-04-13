import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  I18nManager,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

I18nManager.allowRTL(true);

export default function ResultsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    playerName: string;
    finalScore: string;
    finalLevel: string;
    totalQuestions: string;
    won: string;
  }>();

  const finalScore = parseInt(params.finalScore || '0', 10);
  const finalLevel = parseInt(params.finalLevel || '0', 10);
  const totalQuestions = parseInt(params.totalQuestions || '0', 10);
  const won = params.won === 'true';
  const playerName = params.playerName || 'لاعب';

  const getResultMessage = () => {
    if (won) return 'مبروك! ربحت المليون! 🎉';
    if (finalScore >= 50000) return 'أداء رائع! 🌟';
    if (finalScore >= 10000) return 'أداء جيد! 👏';
    if (finalScore >= 1000) return 'محاولة جيدة! 💪';
    return 'حاول مرة أخرى! 🔄';
  };

  const playAgain = () => {
    router.replace('/');
  };

  const goToLeaderboard = () => {
    router.push('/leaderboard');
  };

  return (
    <LinearGradient colors={['#0f0a1e', '#1a1235', '#0f0a1e']} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          {/* Trophy Icon */}
          <View style={styles.trophyContainer}>
            <Ionicons
              name={won ? 'trophy' : 'ribbon'}
              size={80}
              color={won ? '#fbbf24' : '#ec4899'}
            />
          </View>

          {/* Result Message */}
          <Text testID="result-message" style={styles.resultMessage}>{getResultMessage()}</Text>
          <Text style={styles.playerText}>{playerName}</Text>

          {/* Score Card */}
          <View style={styles.scoreCard}>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>النتيجة النهائية</Text>
              <Text testID="final-score" style={styles.scoreValue}>{finalScore.toLocaleString()} دينار</Text>
            </View>
            <View style={styles.scoreDivider} />
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>المستوى</Text>
              <Text testID="final-level" style={styles.levelValue}>{finalLevel} / {totalQuestions}</Text>
            </View>
          </View>

          {/* Buttons */}
          <TouchableOpacity testID="play-again-button" onPress={playAgain} activeOpacity={0.8}>
            <LinearGradient
              colors={['#ec4899', '#9333ea']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryBtn}
            >
              <Ionicons name="refresh" size={22} color="#fff" />
              <Text style={styles.primaryBtnText}>العب مرة أخرى</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            testID="results-leaderboard-button"
            onPress={goToLeaderboard}
            style={styles.secondaryBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="trophy-outline" size={20} color="#d8b4fe" />
            <Text style={styles.secondaryBtnText}>لوحة المتصدرين</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  trophyContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(26, 18, 53, 0.9)',
    borderWidth: 2,
    borderColor: 'rgba(236, 72, 153, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#ec4899',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 8,
  },
  resultMessage: {
    fontSize: 28,
    fontWeight: '900',
    color: '#f472b6',
    textAlign: 'center',
    marginBottom: 8,
  },
  playerText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#d8b4fe',
    textAlign: 'center',
    marginBottom: 32,
  },
  scoreCard: {
    width: '100%',
    backgroundColor: 'rgba(26, 18, 53, 0.9)',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(147, 51, 234, 0.5)',
    padding: 24,
    marginBottom: 32,
  },
  scoreRow: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  scoreLabel: {
    color: '#a78bfa',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  scoreValue: {
    color: '#fbbf24',
    fontSize: 32,
    fontWeight: '900',
  },
  levelValue: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '800',
  },
  scoreDivider: {
    height: 1,
    backgroundColor: 'rgba(147, 51, 234, 0.3)',
    marginVertical: 4,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    paddingVertical: 18,
    paddingHorizontal: 48,
    gap: 10,
    shadowColor: '#ec4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
    width: '100%',
  },
  primaryBtnText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(147, 51, 234, 0.5)',
    gap: 8,
    width: '100%',
  },
  secondaryBtnText: {
    color: '#d8b4fe',
    fontSize: 16,
    fontWeight: '600',
  },
});
