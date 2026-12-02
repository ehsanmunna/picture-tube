import { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { LibraryCard } from '../../db';
import { theme } from '../../theme';

const ACCENT = '#2563eb'; // swap for your theme's primary color

// No poster art yet, so give each title a stable colour from its text.
function tileColor(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 360;
  return `hsl(${h}, 32%, 28%)`;
}

const cleanTitle = (t: string) => t.replace(/\s*\[\d{4}\]\s*$/, '');

interface Props {
  card: LibraryCard;
  width: number;
  onPress: (card: LibraryCard) => void;
  onLongPress?: (card: LibraryCard) => void;
  selecting?: boolean; // selection mode: show checkboxes
  selected?: boolean;
}

function LibraryCardViewBase({ card, width, onPress, onLongPress, selecting = false, selected = false }: Props) {
  const [focused, setFocused] = useState(false); // D-pad focus on Android TV
  const title = cleanTitle(card.title);
  const detail =
    card.kind === 'series'
      ? `${card.episode_count} ${card.episode_count === 1 ? 'episode' : 'episodes'}`
      : card.year
        ? String(card.year)
        : '';
  const meta = [card.language, detail].filter(Boolean).join(', ');

  return (
    <Pressable
      onPress={() => onPress(card)}
      onLongPress={() => onLongPress?.(card)}
      delayLongPress={350}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${title}, ${card.kind === 'series' ? 'series' : 'movie'}. ${meta}`}
      style={[styles.card, { width }, selected && styles.cardSelected, focused && styles.focused]}
    >
      <View style={[styles.poster, { backgroundColor: tileColor(title) }]}>
          <Text style={styles.initial}>{title.trim().charAt(0).toUpperCase()}</Text>
        <Text style={[styles.kind && styles.kindOnImage]}>
          {card.kind === 'series' ? 'Series' : 'Movie'}
        </Text>
        {selected && <View style={styles.selectedTint} pointerEvents="none" />}
        {selecting && (
          <View style={[styles.check, selected && styles.checkOn]}>
            {selected && <Text style={styles.checkMark}>✓</Text>}
          </View>
        )}
      </View>
      <Text numberOfLines={2} style={styles.title}>
        {title}
      </Text>
      {!!meta && (
        <Text numberOfLines={1} style={styles.meta}>
          {meta}
        </Text>
      )}
    </Pressable>
  );
}

export const LibraryCardView = memo(LibraryCardViewBase);

const styles = StyleSheet.create({
  card: {
    margin: 6,
    padding: 4,
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cardSelected: { borderColor: ACCENT },
  selectedTint: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(37,99,235,0.3)' },
  check: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: ACCENT, borderColor: ACCENT },
  checkMark: { color: '#fff', fontSize: 15, fontWeight: '700', lineHeight: 18 },
  focused: { borderColor: ACCENT, transform: [{ scale: 1.04 }] },
  poster: {
    aspectRatio: 2 / 3,
    borderRadius: theme.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden', // clip the image to the rounded corners
  },
  initial: { fontSize: 44, fontWeight: '700', color: 'rgba(255,255,255,0.9)' },
  kind: { position: 'absolute', left: 8, bottom: 8, fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  kindOnImage: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    color: '#fff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  title: { marginTop: 6, fontSize: 14, fontWeight: '600', color: theme.colors.text },
  meta: { marginTop: 2, fontSize: 12, color: '#6b7280' },
});
