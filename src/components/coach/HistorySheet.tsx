import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { useRemoteList } from '../../hooks/useRemoteList';
import { getErrorMessage } from '../../services/api';
import { logError } from '../../services/logger';
import { type ApiConversation, chatApi } from '../../services/resources';
import type { Id } from '../../types';
import { relativeTime } from '../../utils/date';
import { createThemedStyles } from '../../utils/themedStyles';
import { BottomSheet } from '../BottomSheet';
import { Button } from '../Button';
import { ConfirmBox, EmptyState, ErrorBanner } from '../Feedback';
import { IconButton } from '../IconButton';

type RowProps = {
  conversation: ApiConversation;
  active: boolean;
  onSelect: (id: Id) => void;
  onDelete: (id: Id) => Promise<void>;
};

const ConversationRow = ({ conversation, active, onSelect, onDelete }: RowProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const title = conversation.title || 'Conversation';

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await onDelete(conversation.id);
    } catch (e) {
      logError('chat', e);
      setError(getErrorMessage(e, 'Impossible de supprimer cette conversation.'));
      setDeleting(false);
    }
  };

  return (
    <View style={[styles.row, active && styles.rowActive]}>
      <View style={styles.rowTop}>
        <TouchableOpacity
          style={styles.main}
          onPress={() => onSelect(conversation.id)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={title}
          accessibilityState={{ selected: active }}
        >
          <Ionicons name="chatbubble-outline" size={18} color={colors.primary} />
          <View style={styles.info}>
            <Text style={[styles.title, active && { color: colors.primary }]} numberOfLines={1}>
              {title}
            </Text>
            <Text style={styles.date}>{relativeTime(conversation.updated_at)}</Text>
          </View>
        </TouchableOpacity>
        <IconButton
          plain
          icon="trash-outline"
          label={`Supprimer « ${title} »`}
          onPress={() => setConfirming(true)}
        />
      </View>
      {confirming && (
        <ConfirmBox
          message="Supprimer définitivement cette conversation ?"
          confirmLabel="Supprimer"
          onConfirm={handleDelete}
          onCancel={() => setConfirming(false)}
          loading={deleting}
          error={error}
        />
      )}
    </View>
  );
};

type HistoryProps = {
  currentId: Id | null;
  onSelect: (id: Id) => void;
  /** Appelé une fois la suppression confirmée par le serveur. */
  onDeleted: (id: Id) => void;
};

const History = ({ currentId, onSelect, onDeleted }: HistoryProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { items, loading, error, reload, mutate } = useRemoteList(
    chatApi.conversations,
    "Impossible de charger l'historique.",
  );

  useEffect(() => {
    reload();
  }, [reload]);

  const handleDelete = async (id: Id) => {
    await chatApi.remove(id);
    mutate((prev) => prev.filter((c) => c.id !== id));
    onDeleted(id);
  };

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <ConversationRow
          conversation={item}
          active={item.id === currentId}
          onSelect={onSelect}
          onDelete={handleDelete}
        />
      )}
      ListHeaderComponent={
        <ErrorBanner message={error} onRetry={() => reload({ force: true })} loading={loading} />
      }
      ListEmptyComponent={
        loading ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : error ? null : (
          <EmptyState icon="chatbubbles-outline" title="Aucune conversation pour l'instant" />
        )
      }
    />
  );
};

type Props = HistoryProps & { visible: boolean; onNew: () => void; onClose: () => void };

export const HistorySheet = ({ visible, currentId, onSelect, onNew, onDeleted, onClose }: Props) => (
  <BottomSheet
    visible={visible}
    title="Historique"
    onClose={onClose}
    scroll={false}
    headerRight={<Button title="Nouvelle" icon="add" size="sm" onPress={onNew} />}
  >
    {visible && <History currentId={currentId} onSelect={onSelect} onDeleted={onDeleted} />}
  </BottomSheet>
);

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    list: { gap: SPACING.stackSm },
    loader: { marginVertical: SPACING.xl },
    row: { borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.cardBg },
    rowActive: { borderColor: `${colors.primary}60`, backgroundColor: `${colors.primary}12` },
    rowTop: { flexDirection: 'row', alignItems: 'center', paddingRight: 6 },
    main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
    info: { flex: 1, gap: 2 },
    title: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
    date: { fontSize: 12, color: colors.textSecondary },
  }),
);
