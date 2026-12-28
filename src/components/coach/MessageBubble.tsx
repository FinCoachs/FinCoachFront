import { memo } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { SPACING, getShadow } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { usePulse } from '../../hooks/usePulse';
import type { ChatMessage } from '../../types';
import { createThemedStyles } from '../../utils/themedStyles';

const DOT_OPACITY = [
  [1, 0.3, 0.3],
  [0.3, 1, 0.3],
  [0.3, 0.3, 1],
];

const ThinkingDots = () => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const pulse = usePulse(500);
  return (
    <View style={styles.dots}>
      {DOT_OPACITY.map((outputRange, i) => (
        <Animated.View
          key={i}
          style={[styles.dot, { opacity: pulse.interpolate({ inputRange: [0, 0.5, 1], outputRange }) }]}
        />
      ))}
    </View>
  );
};

export const MessageBubble = memo(({ message }: { message: ChatMessage }) => {
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors);
  const { role, text, time, pending, error } = message;

  if (role === 'user') {
    return (
      <View style={styles.userWrap}>
        <View style={[styles.bubble, styles.userBubble]}>
          <Text style={[styles.text, { color: colors.primary }]} selectable>
            {text}
          </Text>
        </View>
        {!!time && <Text style={styles.time}>{time}</Text>}
      </View>
    );
  }
  return (
    <View style={styles.coachWrap}>
      <View style={[styles.bubble, styles.coachBubble, getShadow(isDark).sm]}>
        {!!text && (
          <Text style={styles.text} selectable>
            {text}
          </Text>
        )}
        {pending && (
          <View
            style={styles.pending}
            accessible
            accessibilityLiveRegion="polite"
            accessibilityLabel="Le coach rédige sa réponse"
          >
            <ThinkingDots />
            {!text && <Text style={styles.time}>Le coach réfléchit…</Text>}
          </View>
        )}
        {!!error && (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        )}
      </View>
      {!!time && <Text style={styles.time}>{time}</Text>}
    </View>
  );
});
MessageBubble.displayName = 'MessageBubble';

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    coachWrap: { alignSelf: 'flex-start', alignItems: 'flex-start', maxWidth: '85%', gap: 4 },
    userWrap: { alignSelf: 'flex-end', alignItems: 'flex-end', maxWidth: '85%', gap: 4 },
    bubble: { padding: SPACING.stackMd, borderRadius: 16, borderWidth: 1, gap: 8 },
    coachBubble: { borderTopLeftRadius: 4, backgroundColor: colors.glassBg, borderColor: colors.glassBorder },
    userBubble: {
      borderTopRightRadius: 4,
      backgroundColor: `${colors.primary}18`,
      borderColor: `${colors.primary}30`,
    },
    text: { fontSize: 14, lineHeight: 20, color: colors.textPrimary },
    time: { fontSize: 12, color: colors.textSecondary },
    error: { fontSize: 14, lineHeight: 20, color: colors.danger },
    pending: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 16 },
    dots: { flexDirection: 'row', gap: 4 },
    dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primary },
  }),
);
