import { useCallback, useEffect } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, Button, EmptyState, ErrorBanner, Screen } from '../components';
import { BORDER_RADIUS, SPACING } from '../constants/theme';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { relativeTime } from '../utils/date';
import { createThemedStyles } from '../utils/themedStyles';

const AlertRow = ({ alert }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={[styles.row, !alert.lue && styles.unread]} accessible>
      <Ionicons
        name={alert.lue ? 'notifications-outline' : 'notifications'}
        size={20}
        color={alert.lue ? colors.textSecondary : colors.warning}
      />
      <View style={styles.info}>
        <Text style={styles.message}>{alert.message}</Text>
        <Text style={styles.date}>
          {!alert.lue && 'Non lue · '}{relativeTime(alert.created_at ?? alert.date)}
        </Text>
      </View>
    </View>
  );
};

export const AlertsScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { alerts, loading, error, unreadCount, loadAlerts, markAllRead } = useNotifications();

  useEffect(() => { loadAlerts(); }, [loadAlerts]);

  const renderItem = useCallback(({ item }) => <AlertRow alert={item} />, []);

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader title="Alertes" onBack={() => navigation.goBack()}>
        {unreadCount > 0 && <Button title="Tout marquer lu" size="sm" variant="secondary" onPress={markAllRead} />}
      </AppHeader>
      <FlatList
        data={alerts}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadAlerts} tintColor={colors.primary} />}
        ListHeaderComponent={<ErrorBanner message={error} onRetry={loadAlerts} loading={loading} />}
        ListEmptyComponent={!loading && !error && (
          <EmptyState
            icon="notifications-off-outline"
            title="Aucune alerte"
            hint="Vous serez prévenu quand un budget approche de son plafond."
          />
        )}
      />
    </Screen>
  );
};

const getStyles = createThemedStyles((colors) => StyleSheet.create({
  list: { padding: SPACING.marginX, gap: 10 },
  row: {
    flexDirection: 'row', gap: 12, padding: SPACING.md, borderRadius: BORDER_RADIUS.md,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.cardBg,
  },
  unread:  { borderColor: `${colors.warning}60`, backgroundColor: `${colors.warning}12` },
  info:    { flex: 1, gap: 4 },
  message: { fontSize: 14, lineHeight: 20, color: colors.textPrimary },
  date:    { fontSize: 12, color: colors.textSecondary },
}));
