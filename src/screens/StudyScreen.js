import { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { colors } from '../theme';
import { sampleCards } from '../data/sampleCards';

function IconButton({ name, label, color = colors.ink, size = 24 }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{ color: colors.track, borderless: true }}
      style={styles.iconButton}
    >
      <Feather name={name} size={size} color={color} />
    </Pressable>
  );
}

export default function StudyScreen() {
  const deckName = 'DSA Basics';
  const [cards] = useState(sampleCards);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const total = cards.length;
  const card = cards[index];
  const progress = ((index + 1) / total) * 100;

  const goNext = () => {
    setIndex((i) => (i + 1) % total);
    setShowAnswer(false);
  };

  const goPrevious = () => {
    setIndex((i) => (i - 1 + total) % total);
    setShowAnswer(false);
  };

  const toggleAnswer = () => setShowAnswer((v) => !v);

  return (
    <SafeAreaView style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{deckName}</Text>
          <Text style={styles.subtitle}>{total} cards</Text>
        </View>
        <IconButton name="list" label="All cards" />
      </View>

      {/* Progress */}
      <View style={styles.progressBlock}>
        <View style={styles.progressRow}>
          <Text style={styles.progressText}>Card {index + 1} of {total}</Text>
          <Text style={styles.progressText}>{Math.round(progress)}%</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${progress}%` }]} />
        </View>
      </View>

      {/* Card */}
      <View style={[styles.card, showAnswer && styles.cardAnswer]}>
        <View style={styles.cardHeader}>
          <View style={[styles.chip, showAnswer && styles.chipAnswer]}>
            <Text style={[styles.chipText, showAnswer && styles.chipTextAnswer]}>
              {showAnswer ? 'ANSWER' : 'QUESTION'}
            </Text>
          </View>
          <View style={styles.row}>
            <IconButton name="edit-2" label="Edit card" color={colors.muted} size={20} />
            <IconButton name="trash-2" label="Delete card" color={colors.muted} size={20} />
          </View>
        </View>

        {showAnswer ? (
          <ScrollView
            style={styles.cardScroll}
            contentContainerStyle={styles.answerContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.questionSmall}>{card.question}</Text>
            <View style={styles.divider} />
            <Text style={styles.answer}>{card.answer}</Text>
          </ScrollView>
        ) : (
          <>
            <View style={styles.cardBody}>
              <Text style={styles.question}>{card.question}</Text>
            </View>
            <Text style={styles.hint}>Think it through, then reveal the answer</Text>
          </>
        )}
      </View>

      {/* Show / Hide Answer */}
      <Pressable
        accessibilityRole="button"
        onPress={toggleAnswer}
        android_ripple={{ color: showAnswer ? colors.fab : '#0B5F58' }}
        style={[styles.primaryButton, showAnswer && styles.tonalButton]}
      >
        <Feather
          name={showAnswer ? 'rotate-ccw' : 'eye'}
          size={22}
          color={showAnswer ? colors.accentInk : '#FFFFFF'}
        />
        <Text style={[styles.primaryText, showAnswer && styles.tonalText]}>
          {showAnswer ? 'Hide Answer' : 'Show Answer'}
        </Text>
      </Pressable>

      {/* Previous / Add / Next */}
      <View style={styles.navRow}>
        <Pressable accessibilityRole="button" onPress={goPrevious} style={styles.navButton}>
          <Feather name="chevron-left" size={20} color={colors.ink} />
          <Text style={styles.navText}>Previous</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Add card" style={styles.fab}>
          <Feather name="plus" size={26} color={colors.accentInk} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={goNext} style={styles.navButton}>
          <Text style={styles.navText}>Next</Text>
          <Feather name="chevron-right" size={20} color={colors.ink} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 16, paddingBottom: 12, gap: 16 },
  row: { flexDirection: 'row' },
  header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 22, fontWeight: '700', color: colors.ink },
  subtitle: { fontSize: 13, color: colors.muted, marginTop: 2 },
  iconButton: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },

  progressBlock: { gap: 10 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between' },
  progressText: { fontSize: 14, fontWeight: '600', color: colors.muted },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.track },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.accent },

  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: 28,
    paddingTop: 16,
    paddingBottom: 24,
    paddingLeft: 24,
    paddingRight: 16,
  },
  cardAnswer: { borderWidth: 2, borderColor: colors.accent },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: { backgroundColor: colors.accentSoft, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 },
  chipAnswer: { backgroundColor: colors.accent },
  chipText: { fontSize: 12, fontWeight: '700', letterSpacing: 1, color: colors.accentInk },
  chipTextAnswer: { color: '#FFFFFF' },

  cardBody: { flex: 1, justifyContent: 'center', paddingRight: 8 },
  question: { fontSize: 28, lineHeight: 36, fontWeight: '600', color: colors.ink },
  hint: { fontSize: 13, color: colors.muted, textAlign: 'center', paddingRight: 8 },

  cardScroll: { flex: 1, marginTop: 4 },
  answerContent: { paddingRight: 8, paddingBottom: 8 },
  questionSmall: { fontSize: 15, lineHeight: 21, fontWeight: '600', color: colors.muted },
  divider: { height: 1, backgroundColor: colors.track, marginVertical: 16 },
  answer: { fontSize: 22, lineHeight: 30, fontWeight: '700', color: colors.ink },

  primaryButton: {
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  tonalButton: { backgroundColor: colors.accentSoft },
  primaryText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  tonalText: { color: colors.accentInk },

  navRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  navButton: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outlineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  navText: { fontSize: 15, fontWeight: '600', color: colors.ink },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.fab,
    alignItems: 'center',
    justifyContent: 'center',
  },
});