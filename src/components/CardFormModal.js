import { useEffect, useMemo, useState } from 'react';
import { Modal, View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors, fonts } from '../theme';

const MAX_QUESTION = 200;
const MAX_ANSWER = 500;

function Field({ label, value, onChangeText, onBlur, maxLength, minHeight, placeholder, error }) {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.counter}>
          {value.length} / {maxLength}
        </Text>
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          onBlur();
        }}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        multiline
        maxLength={maxLength}
        textAlignVertical="top"
        accessibilityLabel={label}
        style={[styles.input, { minHeight }, focused && styles.inputFocused, error && styles.inputError]}
      />
      {error ? (
        <View style={styles.errorRow}>
          <Feather name="alert-circle" size={16} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function CardFormModal({ visible, card, onSave, onCancel }) {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const isEdit = Boolean(card);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [touched, setTouched] = useState({ question: false, answer: false });

  // Reset the form each time it opens
  useEffect(() => {
    if (visible) {
      setQuestion(card ? card.question : '');
      setAnswer(card ? card.answer : '');
      setTouched({ question: false, answer: false });
    }
  }, [visible, card]);

  const questionError =
    touched.question && !question.trim() ? 'Add a question to save this card' : null;
  const answerError =
    touched.answer && !answer.trim() ? 'Add an answer to save this card' : null;
  const canSave = question.trim().length > 0 && answer.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave({ question: question.trim(), answer: answer.trim() });
  };

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent onRequestClose={onCancel}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close without saving"
            onPress={onCancel}
            android_ripple={{ color: colors.track, borderless: true }}
            style={styles.closeButton}
          >
            <Feather name="x" size={24} color={colors.ink} />
          </Pressable>
          <Text style={styles.title}>{isEdit ? 'Edit card' : 'New card'}</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Field
            label="Question"
            value={question}
            onChangeText={setQuestion}
            onBlur={() => setTouched((t) => ({ ...t, question: true }))}
            maxLength={MAX_QUESTION}
            minHeight={120}
            placeholder="Type the question"
            error={questionError}
          />
          <Field
            label="Answer"
            value={answer}
            onChangeText={setAnswer}
            onBlur={() => setTouched((t) => ({ ...t, answer: true }))}
            maxLength={MAX_ANSWER}
            minHeight={200}
            placeholder="Type the answer"
            error={answerError}
          />

          <Pressable
            accessibilityRole="button"
            disabled={!canSave}
            onPress={handleSave}
            style={[styles.saveButton, !canSave && styles.saveDisabled]}
          >
            <Feather name="check" size={22} color={canSave ? '#FFFFFF' : colors.muted} />
            <Text style={[styles.saveText, !canSave && styles.saveTextDisabled]}>
              {isEdit ? 'Save changes' : 'Save card'}
            </Text>
          </Pressable>

          <Pressable accessibilityRole="button" onPress={onCancel} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 16 },
    header: {
      height: 56,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginLeft: -8,
    },
    closeButton: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: { fontSize: 22, fontFamily: fonts.bold, color: c.ink },

    content: { paddingTop: 12, paddingBottom: 28, gap: 20 },
    field: { gap: 8 },
    labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
    label: { fontSize: 14, fontFamily: fonts.bold, color: c.ink },
    counter: { fontSize: 12, color: c.muted },
    input: {
      backgroundColor: c.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: c.outlineStrong,
      padding: 16,
      fontSize: 17,
      lineHeight: 24,
      color: c.ink,
    },
    inputFocused: { borderWidth: 2, borderColor: c.accent, padding: 15 },
    inputError: { borderWidth: 2, borderColor: c.danger, padding: 15 },
    errorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    errorText: { fontSize: 13, fontFamily: fonts.semibold, color: c.danger },

    saveButton: {
      height: 56,
      borderRadius: 28,
      backgroundColor: c.accent,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    saveDisabled: { backgroundColor: c.track },
    saveText: { fontSize: 16, fontFamily: fonts.bold, color: '#FFFFFF' },
    saveTextDisabled: { color: c.muted },
    cancelButton: { height: 48, alignItems: 'center', justifyContent: 'center' },
    cancelText: { fontSize: 15, fontFamily: fonts.bold, color: c.accent },
  });
}