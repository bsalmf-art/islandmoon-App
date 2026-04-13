import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  I18nManager,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

export default function HomeScreen() {
  const [playerName, setPlayerName] = useState('');
  const [showRules, setShowRules] = useState(false);
  const router = useRouter();

  const startGame = () => {
    if (playerName.trim()) {
      Keyboard.dismiss();
      router.push({ pathname: '/game', params: { playerName: playerName.trim() } });
    }
  };

  const goToLeaderboard = () => {
    router.push('/leaderboard');
  };

  return (
    <LinearGradient colors={['#0f0a1e', '#1a1235', '#0f0a1e']} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Decorative Elements */}
            <View style={styles.sparkleContainer}>
              <Ionicons name="sparkles" size={28} color="#f472b6" style={styles.sparkleLeft} />
              <Ionicons name="sparkles" size={28} color="#a78bfa" style={styles.sparkleRight} />
            </View>

            {/* Title */}
            <View style={styles.titleContainer}>
              <Text style={styles.title}>من سيربح</Text>
              <Text style={styles.titleGold}>المليون</Text>
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerStar}>✦</Text>
                <View style={styles.dividerLine} />
              </View>
              <Text style={styles.subtitle}>في الأدب العربي</Text>
            </View>

            {/* Main Card */}
            <View style={styles.card}>
              <Text style={styles.inputLabel}>أدخل اسمك للبدء</Text>
              <TextInput
                testID="player-name-input"
                style={styles.input}
                placeholder="اكتب اسمك هنا..."
                placeholderTextColor="#6b5b95"
                value={playerName}
                onChangeText={setPlayerName}
                textAlign="right"
                autoCorrect={false}
              />

              <TouchableOpacity
                testID="start-game-button"
                onPress={startGame}
                disabled={!playerName.trim()}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={playerName.trim() ? ['#ec4899', '#9333ea'] : ['#4a3570', '#3a2860']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.startButton}
                >
                  <Text style={styles.startButtonText}>ابدأ اللعب!</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                testID="leaderboard-button"
                onPress={goToLeaderboard}
                style={styles.leaderboardBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="trophy" size={20} color="#f472b6" />
                <Text style={styles.leaderboardBtnText}>لوحة المتصدرين</Text>
              </TouchableOpacity>

              <TouchableOpacity
                testID="toggle-rules-button"
                onPress={() => setShowRules(!showRules)}
                style={styles.rulesToggle}
                activeOpacity={0.7}
              >
                <Text style={styles.rulesToggleText}>
                  {showRules ? '▲ إخفاء القواعد' : '▼ عرض قواعد اللعبة'}
                </Text>
              </TouchableOpacity>

              {showRules && (
                <View testID="rules-section" style={styles.rulesBox}>
                  <Text style={styles.rulesTitle}>قواعد اللعبة</Text>
                  <Text style={styles.ruleItem}>• ستواجه أسئلة في الأدب العربي بصعوبة متدرجة</Text>
                  <Text style={styles.ruleItem}>• لديك 3 مساعدات: حذف إجابتين، الاتصال بصديق، وسؤال الجمهور</Text>
                  <Text style={styles.ruleItem}>• اختر الإجابة الصحيحة وأكد اختيارك</Text>
                  <Text style={styles.ruleItem}>• الهدف: الوصول لأعلى مستوى واربح المليون!</Text>
                </View>
              )}
            </View>

            <Text style={styles.footer}>اختبر معلوماتك في الأدب العربي واربح المليون! 🏆</Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkleContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sparkleLeft: { opacity: 0.7 },
  sparkleRight: { opacity: 0.7 },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 38,
    fontWeight: '900',
    color: '#f472b6',
    textAlign: 'center',
  },
  titleGold: {
    fontSize: 44,
    fontWeight: '900',
    color: '#ec4899',
    textAlign: 'center',
    textShadowColor: 'rgba(236, 72, 153, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
    gap: 8,
  },
  dividerLine: {
    width: 60,
    height: 2,
    backgroundColor: '#ec4899',
    opacity: 0.4,
  },
  dividerStar: {
    color: '#ec4899',
    fontSize: 16,
  },
  subtitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#d8b4fe',
    textAlign: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: 'rgba(26, 18, 53, 0.9)',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(147, 51, 234, 0.5)',
    padding: 28,
    shadowColor: '#ec4899',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  inputLabel: {
    color: '#f0abfc',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#1a1235',
    borderWidth: 1.5,
    borderColor: 'rgba(147, 51, 234, 0.5)',
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingVertical: 16,
    color: '#ffffff',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  startButton: {
    borderRadius: 28,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#ec4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  startButtonText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
  leaderboardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 12,
    gap: 8,
  },
  leaderboardBtnText: {
    color: '#f472b6',
    fontSize: 16,
    fontWeight: '600',
  },
  rulesToggle: {
    marginTop: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  rulesToggleText: {
    color: '#d8b4fe',
    fontSize: 16,
    fontWeight: '500',
  },
  rulesBox: {
    marginTop: 12,
    backgroundColor: 'rgba(15, 10, 30, 0.6)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(147, 51, 234, 0.3)',
    padding: 20,
  },
  rulesTitle: {
    color: '#f472b6',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  ruleItem: {
    color: '#d8b4fe',
    fontSize: 15,
    lineHeight: 28,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  footer: {
    color: 'rgba(212, 180, 254, 0.5)',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 24,
  },
});
