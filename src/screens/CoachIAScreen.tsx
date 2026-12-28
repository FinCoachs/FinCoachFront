import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  KeyboardAvoidingView,
  type ListRenderItemInfo,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppHeader, EmptyState, ErrorBanner, IconButton, Screen } from '../components';
import { Composer } from '../components/coach/Composer';
import { HistorySheet } from '../components/coach/HistorySheet';
import { MessageBubble } from '../components/coach/MessageBubble';
import { SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useChat } from '../hooks/useChat';
import { usePulse } from '../hooks/usePulse';
import type { ChatMessage, Id } from '../types';
import type { TabProps } from '../navigation/types';

const BackgroundPulse = () => {
  const { colors } = useTheme();
  const pulse = usePulse(1500);
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] });
  return (
    <View style={styles.pulseWrap}>
      <Animated.View
        style={[styles.pulse, { backgroundColor: `${colors.primary}18`, opacity, transform: [{ scale }] }]}
      />
    </View>
  );
};

const renderMessage = ({ item }: ListRenderItemInfo<ChatMessage>) => <MessageBubble message={item} />;

export const CoachIAScreen = ({ navigation }: TabProps<'Coach'>) => {
  const { colors } = useTheme();
  const { conversationId, messages, loading, loadError, sending, openConversation, send } = useChat();
  const [draft, setDraft] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);

  // Liste inversée : elle reste calée en bas sans défilement forcé pendant la réponse
  const newestFirst = useMemo(() => [...messages].reverse(), [messages]);

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setDraft('');
    if (!(await send(text))) setDraft((current) => current || text);
  };

  const open = useCallback(
    (id: Id | null) => {
      setHistoryOpen(false);
      openConversation(id);
    },
    [openConversation],
  );

  const handleDeleted = (id: Id) => {
    if (id === conversationId) openConversation(null);
  };

  return (
    <Screen>
      <BackgroundPulse />
      <AppHeader title="Coach IA">
        <IconButton
          icon="bulb-outline"
          label="Voir les recommandations"
          onPress={() => navigation.navigate('Recommandations')}
        />
        <IconButton
          icon="time-outline"
          label="Historique des conversations"
          onPress={() => setHistoryOpen(true)}
        />
        <IconButton icon="create-outline" label="Nouvelle conversation" onPress={() => open(null)} />
      </AppHeader>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {messages.length > 0 ? (
          <FlatList
            inverted
            data={newestFirst}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.messages}
            keyboardShouldPersistTaps="handled"
          />
        ) : (
          <ScrollView contentContainerStyle={styles.intro} keyboardShouldPersistTaps="handled">
            {loading && (
              <ActivityIndicator size="large" color={colors.primary} accessibilityLabel="Chargement" />
            )}
            <ErrorBanner message={loadError} onRetry={() => openConversation(conversationId)} />
            {!loading && !loadError && (
              <EmptyState
                icon="sparkles-outline"
                title="Bonjour ! Je suis votre coach financier."
                hint="Posez-moi une question sur votre argent. Pour y répondre, vos messages et vos données FinCoach (soldes, budgets, transactions) sont transmis à un service d'IA externe."
              />
            )}
          </ScrollView>
        )}
        <Composer value={draft} onChange={setDraft} onSend={handleSend} sending={sending} />
      </KeyboardAvoidingView>

      <HistorySheet
        visible={historyOpen}
        currentId={conversationId}
        onSelect={open}
        onNew={() => open(null)}
        onDeleted={handleDeleted}
        onClose={() => setHistoryOpen(false)}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pulseWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  pulse: { width: 288, height: 288, borderRadius: 144 },
  messages: { paddingHorizontal: SPACING.marginX, paddingVertical: SPACING.stackLg, gap: SPACING.stackLg },
  intro: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: SPACING.marginX },
});
