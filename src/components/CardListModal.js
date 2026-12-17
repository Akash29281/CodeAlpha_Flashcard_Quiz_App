import { useEffect, useMemo, useState } from 'react';
import { Modal, View, Text, TextInput, Pressable, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { colors, fonts } from '../theme';

function RowIconButton({ name, label, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      android_ripple={{ color: colors.track, borderless: true }}
      style={styles.rowIcon}
    >
      <Feather name={name} size={20} color={colors.muted} />
    </Pressable>
  );
}

export default function CardListModal({
  visible,
  deckName,
  cards,
  currentId,
  onClose,
  onSelect,
  onEdit,
  onDelete,
  onAdd,
}) {
  const [query, setQuery] = useState('');

  // Clear the search each time the list closes
  useEffect(() => {
    if (!visible) setQuery('');
  }, [visible]);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!q) return cards;
    return cards.filter(
      (c) => c.question.toLowerCase().includes(q) || c.answer.toLowerCase().includes(q)
    );
  }, [cards, q]);

  const renderItem = ({ item }) => {
    const isCurrent = item.id === currentId;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open card: ${item.question}`}
        onPress={() => onSelect(item.id)}
        style={[styles.row, isCurrent && styles.rowCurrent]}
      >
        <View style={styles.rowText}>
          <Text style={styles.rowQuestion} numberOfLines={2}>
            {item.question}
          </Text>
          <Text style={styles.rowAnswer} numberOfLines={1}>
            {item.answer}
          </Text>
        </View>
        <RowIconButton name="edit-2" label="Edit card" onPress={() => onEdit(item)} />
        <RowIconButton name="trash-2" label="Delete card" onPress={() => onDelete(item)} />
      </Pressable>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to study"
            onPress={onClose}
            android_ripple={{ color: colors.track, borderless: true }}
            style={styles.backButton}
          >
            <Feather name="arrow-left" size={24} color={colors.ink} />
          </Pressable>
          <View>
            <Text style={styles.title}>All cards</Text>
            <Text style={styles.subtitle}>
              {deckName} · {cards.length} {cards.length === 1 ? 'card' : 'cards'}
            </Text>
          </View>
        </View>

        <View style={styles.search}>
          <Feather name="search" size={20} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search cards"
            placeholderTextColor="#6F6A5F"
            accessibilityLabel="Search cards"
            returnKeyType="search"
            style={styles.searchInput}
          />
          {query.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
              hitSlop={12}
            >
              <Feather name="x" size={20} color={colors.muted} />
            </Pressable>
          )}
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(c) => c.id}
          renderItem={renderItem}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {cards.length === 0 ? 'No cards yet' : 'No cards match your search'}
            </Text>
          }
        />

        <Pressable accessibilityRole="button" onPress={onAdd} style={styles.addButton}>
          <Feather name="plus" size={24} color="#FFFFFF" />
          <Text style={styles.addText}>Add card</Text>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 16, gap: 12 },
  header: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -8 },
  backButton: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontFamily: fonts.bold, color: colors.ink },
  subtitle: { fontSize: 13, color: colors.muted, marginTop: 2 },

  search: {
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.ink, paddingVertical: 0 },

  list: { paddingBottom: 110 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: 20,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 8,
  },
  rowCurrent: { backgroundColor: colors.accentTint, borderWidth: 2, borderColor: colors.accent },
  rowText: { flex: 1 },
  rowQuestion: { fontSize: 16, lineHeight: 22, fontFamily: fonts.semibold, color: colors.ink },
  rowAnswer: { fontSize: 14, lineHeight: 20, color: colors.muted, marginTop: 4 },
  rowIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', fontSize: 16, color: colors.muted, marginTop: 48 },

  addButton: {
    position: 'absolute',
    right: 16,
    bottom: 28,
    height: 56,
    paddingLeft: 18,
    paddingRight: 22,
    borderRadius: 18,
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    elevation: 4,
  },
  addText: { fontSize: 16, fontFamily: fonts.bold, color: '#FFFFFF' },
});