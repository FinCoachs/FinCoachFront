import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useCovered } from '../ui/covered';
import { createThemedStyles } from '../utils/themedStyles';
import { IconButton } from './IconButton';

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  headerRight?: ReactNode;
  scroll?: boolean;
  children: ReactNode;
};

/** Panneau glissant depuis le bas. `scroll={false}` si le contenu gère son propre défilement. */
export const BottomSheet = ({ visible, title, onClose, headerRight, scroll = true, children }: Props) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const insets = useSafeAreaInsets();
  const covered = useCovered();
  const bottom = { paddingBottom: Math.max(insets.bottom, 16) + 8 };

  return (
    <Modal
      visible={visible && !covered}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.wrap}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityLabel="Fermer"
          accessibilityRole="button"
        />
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            {headerRight}
            <IconButton icon="close" label="Fermer" onPress={onClose} />
          </View>
          {scroll ? (
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.body, bottom]}>
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.fixedBody, bottom]}>{children}</View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    wrap: { flex: 1, justifyContent: 'flex-end' },
    backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.overlay },
    sheet: {
      maxHeight: '88%',
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      borderTopWidth: 1,
      borderColor: colors.border,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: SPACING.marginX,
      paddingVertical: SPACING.stackMd,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },
    title: { flex: 1, fontSize: 18, fontWeight: '700', color: colors.textPrimary },
    body: { paddingHorizontal: SPACING.marginX, paddingTop: SPACING.stackMd, gap: SPACING.stackMd },
    fixedBody: {
      flexShrink: 1,
      paddingHorizontal: SPACING.marginX,
      paddingTop: SPACING.stackMd,
      gap: SPACING.stackMd,
    },
  }),
);
