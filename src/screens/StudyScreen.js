import { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
  Animated,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors, fonts } from '../theme';
import { sampleCards } from '../data/sampleCards';
import CardFormModal from '../components/CardFormModal';
import CardListModal from '../components/CardListModal';
import { loadCards, saveCards } from '../storage/cardStorage';

const iconStyles = StyleSheet.create({
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

function IconButton({ name, label, onPress, color, size = 24 }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      android_ripple={{ color: colors.track, borderless: true }}
      style={iconStyles.iconButton}
    >
      <Feather name={name} size={size} color={color ?? colors.ink} />
    </Pressable>
  );
}

export default function StudyScreen() {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const deckName = 'DSA Basics';
  const [cards, setCards] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [listVisible, setListVisible] = useState(false);

  // Flip: the card turns edge-on, swaps sides, then turns back.
  const flip = useRef(new Animated.Value(0)).current;
  const rotateX = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] });

  const flipCard = () => {
    Animated.timing(flip, { toValue: 1, duration: 140, useNativeDriver: true }).start(() => {
      setShowAnswer((v) => !v);
      Animated.timing(flip, { toValue: 0, duration: 140, useNativeDriver: true }).start();
    });
  };

  // Load saved cards once when the app starts (first run uses the sample cards)
  useEffect(() => {
    let active = true;
    loadCards().then((saved) => {
      if (!active) return;
      setCards(saved ?? sampleCards);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Save after every change, but only once loading has finished
  useEffect(() => {
    if (loaded) saveCards(cards);
  }, [cards, loaded]);

  const total = cards.length;
  const card = cards[index];
  const progress = total > 0 ? ((index + 1) / total) * 100 : 0;

  const goNext = () => {
    setIndex((i) => (i + 1) % total);
    setShowAnswer(false);
  };

  const goPrevious = () => {
    setIndex((i) => (i - 1 + total) % total);
    setShowAnswer(false);
  };

  // --- Form (add / edit) ---
  const openAdd = () => {
    setEditingCard(null);
    setFormVisible(true);
  };

  const openEdit = (target) => {
    setEditingCard(target);
    setFormVisible(true);
  };

  const closeForm = () => setFormVisible(false);

  const saveCard = ({ question, answer }) => {
    if (editingCard) {
      setCards((prev) =>
        prev.map((c) => (c.id === editingCard.id ? { ...c, question, answer } : c))
      );
    } else {
      const newCard = { id: Date.now().toString(), question, answer };
      setCards((prev) => [...prev, newCard]);
      setIndex(cards.length); // jump to the new card
      setShowAnswer(false);
    }
    setFormVisible(false);
  };

  // --- Delete ---
  const confirmDelete = (target) => {
    Alert.alert('Delete this card?', `"${target.question}" will be removed from ${deckName}.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          const removedIndex = cards.findIndex((c) => c.id === target.id);
          const remaining = cards.filter((c) => c.id !== target.id);
          setCards(remaining);
          setIndex((prev) => {
            const next = removedIndex < prev ? prev - 1 : prev;
            return Math.min(Math.max(next, 0), Math.max(remaining.length - 1, 0));
          });
          setShowAnswer(false);
        },
      },
    ]);
  };

  // --- All cards list ---
  const openList = () => setListVisible(true);
  const closeList = () => setListVisible(false);

  const selectFromList = (id) => {
    const i = cards.findIndex((c) => c.id === id);
    if (i >= 0) {
      setIndex(i);
      setShowAnswer(false);
    }
    setListVisible(false);
  };

  // Android can drop a modal that opens while another is still closing,
  // so wait for the list's slide-down animation before opening the form.
  const editFromList = (target) => {
    const i = cards.findIndex((c) => c.id === target.id);
    if (i >= 0) {
      setIndex(i);
      setShowAnswer(false);
    }
    setListVisible(false);
    setTimeout(() => openEdit(target), 300);
  };

  const addFromList = () => {
    setListVisible(false);
    setTimeout(openAdd, 300);
  };

  // Show a spinner until saved cards have been read, so the empty state doesn't flash
  if (!loaded) {
    return (
      <SafeAreaView style={[styles.screen, styles.loading]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  return (
    <>
      <SafeAreaView style={styles.screen}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{deckName}</Text>
            <Text style={styles.subtitle}>
              {total} {total === 1 ? 'card' : 'cards'}
            </Text>
          </View>
          <IconButton name="list" label="All cards" onPress={openList} />
        </View>

        {total === 0 ? (
          <>
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIcon}>
                <Feather name="layers" size={40} color={colors.accentInk} />
              </View>
              <Text style={styles.emptyTitle}>No cards yet</Text>
              <Text style={styles.emptyText}>
                Add your first flashcard with a question and its answer, then start studying.
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={openAdd}
              android_ripple={{ color: '#0B5F58' }}
              style={styles.primaryButton}
            >
              <Feather name="plus" size={22} color="#FFFFFF" />
              <Text style={styles.primaryText}>Add your first card</Text>
            </Pressable>
          </>
        ) : (
          <>
            {/* Progress */}
            <View style={styles.progressBlock}>
              <View style={styles.progressRow}>
                <Text style={styles.progressText}>
                  Card {index + 1} of {total}
                </Text>
                <Text style={styles.progressText}>{Math.round(progress)}%</Text>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${progress}%` }]} />
              </View>
            </View>

            {/* Card */}
            <Animated.View
              style={[
                styles.card,
                showAnswer && styles.cardAnswer,
                { transform: [{ perspective: 1000 }, { rotateX }] },
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.chip, showAnswer && styles.chipAnswer]}>
                  <Text style={[styles.chipText, showAnswer && styles.chipTextAnswer]}>
                    {showAnswer ? 'ANSWER' : 'QUESTION'}
                  </Text>
                </View>
                <View style={styles.row}>
                  <IconButton
                    name="edit-2"
                    label="Edit card"
                    onPress={() => openEdit(card)}
                    color={colors.muted}
                    size={20}
                  />
                  <IconButton
                    name="trash-2"
                    label="Delete card"
                    onPress={() => confirmDelete(card)}
                    color={colors.muted}
                    size={20}
                  />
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
            </Animated.View>

            {/* Show / Hide Answer */}
            <Pressable
              accessibilityRole="button"
              onPress={flipCard}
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
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add card"
                onPress={openAdd}
                style={styles.fab}
              >
                <Feather name="plus" size={26} color={colors.accentInk} />
              </Pressable>
              <Pressable accessibilityRole="button" onPress={goNext} style={styles.navButton}>
                <Text style={styles.navText}>Next</Text>
                <Feather name="chevron-right" size={20} color={colors.ink} />
              </Pressable>
            </View>
          </>
        )}
      </SafeAreaView>

      <CardFormModal
        visible={formVisible}
        card={editingCard}
        onSave={saveCard}
        onCancel={closeForm}
      />

      <CardListModal
        visible={listVisible}
        deckName={deckName}
        cards={cards}
        currentId={card ? card.id : null}
        onClose={closeList}
        onSelect={selectFromList}
        onEdit={editFromList}
        onDelete={confirmDelete}
        onAdd={addFromList}
      />
    </>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: c.bg,
      paddingHorizontal: 16,
      paddingBottom: 12,
      gap: 16,
    },
    loading: { alignItems: 'center', justifyContent: 'center' },
    row: { flexDirection: 'row' },
    header: {
      height: 56,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: { fontSize: 22, fontFamily: fonts.bold, color: c.ink },
    subtitle: { fontSize: 13, color: c.muted, marginTop: 2 },

    progressBlock: { gap: 10 },
    progressRow: { flexDirection: 'row', justifyContent: 'space-between' },
    progressText: { fontSize: 14, fontFamily: fonts.semibold, color: c.muted },
    track: { height: 6, borderRadius: 3, backgroundColor: c.track },
    fill: { height: 6, borderRadius: 3, backgroundColor: c.accent },

    card: {
      flex: 1,
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.outline,
      borderRadius: 28,
      paddingTop: 16,
      paddingBottom: 24,
      paddingLeft: 24,
      paddingRight: 16,
    },
    cardAnswer: { borderWidth: 2, borderColor: c.accent },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    chip: {
      backgroundColor: c.accentSoft,
      borderRadius: 999,
      paddingVertical: 6,
      paddingHorizontal: 12,
    },
    chipAnswer: { backgroundColor: c.accent },
    chipText: {
      fontSize: 12,
      fontFamily: fonts.bold,
      letterSpacing: 1,
      color: c.accentInk,
    },
    chipTextAnswer: { color: '#FFFFFF' },

    cardBody: { flex: 1, justifyContent: 'center', paddingRight: 8 },
    question: { fontSize: 28, lineHeight: 36, fontFamily: fonts.semibold, color: c.ink },
    hint: { fontSize: 13, color: c.muted, textAlign: 'center', paddingRight: 8 },

    cardScroll: { flex: 1, marginTop: 4 },
    answerContent: { paddingRight: 8, paddingBottom: 8 },
    questionSmall: { fontSize: 15, lineHeight: 21, fontFamily: fonts.semibold, color: c.muted },
    divider: { height: 1, backgroundColor: c.track, marginVertical: 16 },
    answer: { fontSize: 22, lineHeight: 30, fontFamily: fonts.bold, color: c.ink },

    primaryButton: {
      height: 56,
      borderRadius: 28,
      backgroundColor: c.accent,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    tonalButton: { backgroundColor: c.accentSoft },
    primaryText: { fontSize: 16, fontFamily: fonts.bold, color: '#FFFFFF' },
    tonalText: { color: c.accentInk },

    navRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    navButton: {
      flex: 1,
      height: 52,
      borderRadius: 26,
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.outlineStrong,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    navText: { fontSize: 15, fontFamily: fonts.semibold, color: c.ink },
    fab: {
      width: 56,
      height: 56,
      borderRadius: 18,
      backgroundColor: c.fab,
      alignItems: 'center',
      justifyContent: 'center',
    },

    emptyWrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      paddingHorizontal: 16,
    },
    emptyIcon: {
      width: 88,
      height: 88,
      borderRadius: 28,
      backgroundColor: c.accentSoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    emptyTitle: { fontSize: 26, fontFamily: fonts.bold, color: c.ink },
    emptyText: { fontSize: 16, lineHeight: 24, color: c.muted, textAlign: 'center' },
  });
}