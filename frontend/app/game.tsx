import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  ActivityIndicator,
  Alert,
  I18nManager,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

I18nManager.allowRTL(true);

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

const OPTION_LABELS = ['أ', 'ب', 'ج', 'د'];

const PRIZE_LADDER = [
  { level: 1, amount: 500 },
  { level: 2, amount: 1000 },
  { level: 3, amount: 1500 },
  { level: 4, amount: 2000 },
  { level: 5, amount: 2500 },
  { level: 6, amount: 3000 },
  { level: 7, amount: 5000 },
  { level: 8, amount: 7500 },
  { level: 9, amount: 10000 },
  { level: 10, amount: 15000 },
  { level: 11, amount: 20000 },
  { level: 12, amount: 30000 },
  { level: 13, amount: 50000 },
  { level: 14, amount: 75000 },
  { level: 15, amount: 100000 },
];

type Question = {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  difficulty: number;
  category: string;
};

export default function GameScreen() {
  const router = useRouter();
  const { playerName } = useLocalSearchParams<{ playerName: string }>();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showPrizeLadder, setShowPrizeLadder] = useState(false);
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);

  // Lifelines
  const [usedFiftyFifty, setUsedFiftyFifty] = useState(false);
  const [usedPhoneFriend, setUsedPhoneFriend] = useState(false);
  const [usedAskAudience, setUsedAskAudience] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/questions`);
      const data = await res.json();
      // Sort by difficulty
      const sorted = data.sort((a: Question, b: Question) => a.difficulty - b.difficulty);
      setQuestions(sorted);
    } catch (e) {
      console.error('Failed to fetch questions:', e);
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = questions[currentIndex];
  const currentLevel = currentIndex + 1;
  const currentPrize = PRIZE_LADDER[Math.min(currentIndex, PRIZE_LADDER.length - 1)]?.amount || 0;

  const handleSelectAnswer = (index: number) => {
    if (confirmed || hiddenOptions.includes(index)) return;
    setSelectedAnswer(index);
  };

  const handleConfirm = () => {
    if (selectedAnswer === null || !currentQuestion) return;
    setConfirmed(true);
    const correct = selectedAnswer === currentQuestion.correct_answer;
    setIsCorrect(correct);

    if (correct) {
      setScore(currentPrize);
    }

    // Move to next or end game after delay
    setTimeout(() => {
      if (correct && currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setSelectedAnswer(null);
        setConfirmed(false);
        setIsCorrect(null);
        setHiddenOptions([]);
      } else {
        // Game over
        const finalScore = correct ? currentPrize : (currentIndex > 0 ? PRIZE_LADDER[Math.min(currentIndex - 1, PRIZE_LADDER.length - 1)]?.amount || 0 : 0);
        saveScore(finalScore, currentLevel);
        router.replace({
          pathname: '/results',
          params: {
            playerName: playerName || '',
            finalScore: String(correct ? currentPrize : finalScore),
            finalLevel: String(currentLevel),
            totalQuestions: String(questions.length),
            won: correct && currentIndex === questions.length - 1 ? 'true' : 'false',
          },
        });
      }
    }, 1500);
  };

  const saveScore = async (finalScore: number, finalLevel: number) => {
    try {
      await fetch(`${BACKEND_URL}/api/leaderboard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_name: playerName || 'مجهول',
          final_level: finalLevel,
          final_score: finalScore,
        }),
      });
    } catch (e) {
      console.error('Failed to save score:', e);
    }
  };

  // Lifeline: 50:50
  const useFiftyFifty = () => {
    if (usedFiftyFifty || confirmed || !currentQuestion) return;
    setUsedFiftyFifty(true);
    const correctIdx = currentQuestion.correct_answer;
    const wrongIndices = [0, 1, 2, 3].filter(i => i !== correctIdx);
    // Remove 2 random wrong answers
    const shuffled = wrongIndices.sort(() => Math.random() - 0.5);
    setHiddenOptions([shuffled[0], shuffled[1]]);
  };

  // Lifeline: Phone a Friend
  const usePhoneFriend = () => {
    if (usedPhoneFriend || confirmed || !currentQuestion) return;
    setUsedPhoneFriend(true);
    const correctOption = currentQuestion.options[currentQuestion.correct_answer];
    const confidence = Math.floor(Math.random() * 30) + 70;
    Alert.alert(
      'الاتصال بصديق',
      `صديقك يعتقد أن الإجابة هي: "${correctOption}" بثقة ${confidence}%`,
      [{ text: 'حسناً' }]
    );
  };

  // Lifeline: Ask Audience
  const useAskAudience = () => {
    if (usedAskAudience || confirmed || !currentQuestion) return;
    setUsedAskAudience(true);
    const correctIdx = currentQuestion.correct_answer;
    const correctPct = Math.floor(Math.random() * 30) + 50;
    const remaining = 100 - correctPct;
    const others = [0, 1, 2, 3].filter(i => i !== correctIdx);
    const pcts = [0, 0, 0, 0];
    pcts[correctIdx] = correctPct;
    let left = remaining;
    others.forEach((idx, i) => {
      if (i === others.length - 1) {
        pcts[idx] = left;
      } else {
        const p = Math.floor(Math.random() * left);
        pcts[idx] = p;
        left -= p;
      }
    });
    Alert.alert(
      'سؤال الجمهور',
      `أ: ${pcts[0]}%\nب: ${pcts[1]}%\nج: ${pcts[2]}%\nد: ${pcts[3]}%`,
      [{ text: 'حسناً' }]
    );
  };

  if (loading) {
    return (
      <LinearGradient colors={['#0f0a1e', '#1a1235', '#0f0a1e']} style={styles.gradient}>
        <SafeAreaView style={styles.centered}>
          <ActivityIndicator size="large" color="#ec4899" />
          <Text style={styles.loadingText}>جاري تحميل الأسئلة...</Text>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (!currentQuestion) {
    return (
      <LinearGradient colors={['#0f0a1e', '#1a1235', '#0f0a1e']} style={styles.gradient}>
        <SafeAreaView style={styles.centered}>
          <Text style={styles.loadingText}>لا توجد أسئلة</Text>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const getOptionStyle = (index: number) => {
    if (hiddenOptions.includes(index)) return styles.optionHidden;
    if (!confirmed) {
      return selectedAnswer === index ? styles.optionSelected : styles.option;
    }
    if (index === currentQuestion.correct_answer) return styles.optionCorrect;
    if (index === selectedAnswer && !isCorrect) return styles.optionWrong;
    return styles.option;
  };

  const getOptionTextStyle = (index: number) => {
    if (hiddenOptions.includes(index)) return styles.optionTextHidden;
    return styles.optionText;
  };

  return (
    <LinearGradient colors={['#0f0a1e', '#1a1235', '#0f0a1e']} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerRight}>
              <Text style={styles.playerNameText}>مرحباً، {playerName}</Text>
              <Text style={styles.levelText}>المستوى: {currentLevel} / {questions.length}</Text>
            </View>
            <TouchableOpacity
              testID="prize-ladder-button"
              onPress={() => setShowPrizeLadder(true)}
              style={styles.prizeBtn}
            >
              <Ionicons name="trophy" size={24} color="#fbbf24" />
              <Text style={styles.prizeText}>{currentPrize.toLocaleString()} دينار</Text>
            </TouchableOpacity>
          </View>

          {/* Lifelines */}
          <View style={styles.lifelinesRow}>
            <TouchableOpacity
              testID="lifeline-fifty-fifty"
              onPress={useFiftyFifty}
              disabled={usedFiftyFifty || confirmed}
              style={[styles.lifelineBtn, usedFiftyFifty && styles.lifelineUsed]}
            >
              <Ionicons name="cut" size={22} color={usedFiftyFifty ? '#555' : '#ec4899'} />
              <Text style={[styles.lifelineText, usedFiftyFifty && styles.lifelineTextUsed]}>حذف إجابتين</Text>
            </TouchableOpacity>

            <TouchableOpacity
              testID="lifeline-phone"
              onPress={usePhoneFriend}
              disabled={usedPhoneFriend || confirmed}
              style={[styles.lifelineBtn, usedPhoneFriend && styles.lifelineUsed]}
            >
              <Ionicons name="call" size={22} color={usedPhoneFriend ? '#555' : '#ec4899'} />
              <Text style={[styles.lifelineText, usedPhoneFriend && styles.lifelineTextUsed]}>اتصل بصديق</Text>
            </TouchableOpacity>

            <TouchableOpacity
              testID="lifeline-audience"
              onPress={useAskAudience}
              disabled={usedAskAudience || confirmed}
              style={[styles.lifelineBtn, usedAskAudience && styles.lifelineUsed]}
            >
              <Ionicons name="people" size={22} color={usedAskAudience ? '#555' : '#ec4899'} />
              <Text style={[styles.lifelineText, usedAskAudience && styles.lifelineTextUsed]}>سؤال الجمهور</Text>
            </TouchableOpacity>
          </View>

          {/* Question Card */}
          <View style={styles.questionCard}>
            <View style={styles.questionHeader}>
              <Text style={styles.questionNumber}>السؤال {currentLevel}</Text>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{currentQuestion.category}</Text>
              </View>
            </View>
            <Text style={styles.questionText}>{currentQuestion.question}</Text>
          </View>

          {/* Options Grid */}
          <View style={styles.optionsGrid}>
            {currentQuestion.options.map((opt, idx) => (
              <TouchableOpacity
                key={idx}
                testID={`option-${OPTION_LABELS[idx]}-button`}
                onPress={() => handleSelectAnswer(idx)}
                disabled={confirmed || hiddenOptions.includes(idx)}
                style={getOptionStyle(idx)}
                activeOpacity={0.7}
              >
                <View style={styles.optionLabelCircle}>
                  <Text style={styles.optionLabel}>{OPTION_LABELS[idx]}</Text>
                </View>
                <Text style={getOptionTextStyle(idx)} numberOfLines={3}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Confirm Button */}
          <TouchableOpacity
            testID="confirm-answer-button"
            onPress={handleConfirm}
            disabled={selectedAnswer === null || confirmed}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={selectedAnswer !== null && !confirmed ? ['#10b981', '#059669'] : ['#374151', '#1f2937']}
              style={styles.confirmBtn}
            >
              <Text style={styles.confirmText}>
                {confirmed ? (isCorrect ? 'إجابة صحيحة! ✓' : 'إجابة خاطئة ✗') : 'تأكيد الإجابة النهائية'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>

        {/* Prize Ladder Modal */}
        <Modal
          visible={showPrizeLadder}
          transparent
          animationType="slide"
          onRequestClose={() => setShowPrizeLadder(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>سلم الجوائز</Text>
              <ScrollView style={styles.ladderScroll}>
                {[...PRIZE_LADDER].reverse().map((prize) => (
                  <View
                    key={prize.level}
                    style={[
                      styles.ladderItem,
                      prize.level === currentLevel && styles.ladderItemCurrent,
                      prize.level < currentLevel && styles.ladderItemPassed,
                    ]}
                  >
                    <Text style={[
                      styles.ladderLevel,
                      prize.level === currentLevel && styles.ladderTextCurrent,
                    ]}>{prize.level}</Text>
                    <Text style={[
                      styles.ladderAmount,
                      prize.level === currentLevel && styles.ladderTextCurrent,
                    ]}>{prize.amount.toLocaleString()} دينار</Text>
                  </View>
                ))}
              </ScrollView>
              <TouchableOpacity
                testID="close-prize-ladder"
                onPress={() => setShowPrizeLadder(false)}
                style={styles.closeModalBtn}
              >
                <Text style={styles.closeModalText}>إغلاق</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#d8b4fe', fontSize: 18, marginTop: 16 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerRight: { alignItems: 'flex-start' },
  playerNameText: { color: '#f472b6', fontSize: 18, fontWeight: '700' },
  levelText: { color: '#a78bfa', fontSize: 14, marginTop: 2 },
  prizeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 18, 53, 0.9)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#fbbf24',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
  },
  prizeText: { color: '#fbbf24', fontSize: 15, fontWeight: '700' },
  lifelinesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 10,
  },
  lifelineBtn: {
    alignItems: 'center',
    backgroundColor: 'rgba(26, 18, 53, 0.9)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(236, 72, 153, 0.4)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    flex: 1,
  },
  lifelineUsed: { opacity: 0.35, borderColor: '#333' },
  lifelineText: { color: '#d8b4fe', fontSize: 11, fontWeight: '600', marginTop: 4, textAlign: 'center' },
  lifelineTextUsed: { color: '#555' },
  questionCard: {
    backgroundColor: 'rgba(26, 18, 53, 0.9)',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(236, 72, 153, 0.5)',
    padding: 24,
    marginBottom: 16,
    shadowColor: '#ec4899',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 6,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  questionNumber: { color: '#f472b6', fontSize: 16, fontWeight: '700' },
  categoryBadge: {
    backgroundColor: 'rgba(147, 51, 234, 0.3)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  categoryText: { color: '#d8b4fe', fontSize: 12, fontWeight: '600' },
  questionText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 32,
    writingDirection: 'rtl',
  },
  optionsGrid: { gap: 10, marginBottom: 16 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 18, 53, 0.9)',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(147, 51, 234, 0.4)',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  optionSelected: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(251, 191, 36, 0.15)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#fbbf24',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  optionCorrect: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#10b981',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  optionWrong: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#ef4444',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  optionHidden: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 10, 30, 0.5)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(50, 40, 80, 0.3)',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
    opacity: 0.3,
  },
  optionLabelCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(147, 51, 234, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionLabel: { color: '#d8b4fe', fontSize: 16, fontWeight: '700' },
  optionText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  optionTextHidden: {
    color: '#555',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  confirmBtn: {
    borderRadius: 28,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  confirmText: { color: '#ffffff', fontSize: 18, fontWeight: '800' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    maxHeight: '70%',
    backgroundColor: '#1a1235',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#ec4899',
    padding: 24,
  },
  modalTitle: {
    color: '#f472b6',
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 16,
  },
  ladderScroll: { marginBottom: 16 },
  ladderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 4,
  },
  ladderItemCurrent: {
    backgroundColor: 'rgba(236, 72, 153, 0.3)',
    borderWidth: 1,
    borderColor: '#ec4899',
  },
  ladderItemPassed: { opacity: 0.5 },
  ladderLevel: { color: '#d8b4fe', fontSize: 16, fontWeight: '600' },
  ladderAmount: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  ladderTextCurrent: { color: '#fbbf24' },
  closeModalBtn: {
    backgroundColor: 'rgba(147, 51, 234, 0.3)',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  closeModalText: { color: '#d8b4fe', fontSize: 16, fontWeight: '600' },
});
