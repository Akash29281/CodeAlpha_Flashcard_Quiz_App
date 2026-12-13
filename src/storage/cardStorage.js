import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'flashcards:cards:v1';

// Returns the saved cards, or null if nothing is saved yet (or the data is corrupted).
export async function loadCards() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveCards(cards) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(cards));
  } catch {
    // Saving is best-effort; the app keeps working in memory.
  }
}