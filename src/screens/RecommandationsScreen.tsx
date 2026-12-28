import { type ComponentProps, useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, type ListRenderItemInfo, StyleSheet, Text, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { AppHeader, Chip, EmptyState, ErrorBanner, IconButton, Input, Screen } from '../components';
import { BORDER_RADIUS, SPACING, getShadow } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useRemoteList } from '../hooks/useRemoteList';
import type { StackProps } from '../navigation/types';
import { type ApiRecommendation, recommendationsApi } from '../services/resources';
import type { IconName } from '../types';
import { createThemedStyles } from '../utils/themedStyles';

const ALL = 'Tout';
const FILTERS = [ALL, 'Alertes', 'Rapports', 'Épargne']; // catégories renvoyées par l'API

type Recommendation = ApiRecommendation & { key: string };

// L'API ne donne pas d'identifiant : le contenu en tient lieu
const fetchRecommendations = async (): Promise<Recommendation[]> =>
  (await recommendationsApi.list()).map((r) => ({ ...r, key: `${r.categorie}|${r.label}|${r.texte}` }));

// L'API choisit le jeu d'icônes ; un nom inconnu s'affiche comme un « ? »
const RecommendationIcon = ({ icon, iconLib, color }: { icon: string; iconLib: string; color: string }) =>
  iconLib === 'community' ? (
    <MaterialCommunityIcons
      name={icon as ComponentProps<typeof MaterialCommunityIcons>['name']}
      size={18}
      color={color}
    />
  ) : (
    <Ionicons name={icon as IconName} size={18} color={color} />
  );

const RecommendationCard = ({ item }: { item: Recommendation }) => {
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={[styles.card, getShadow(isDark).sm]} accessible>
      <View style={styles.cardHeader}>
        <RecommendationIcon icon={item.icon} iconLib={item.iconLib} color={colors.secondary} />
        <Text style={styles.cardLabel}>{item.label}</Text>
        <Text style={styles.cardTime}>{item.temps}</Text>
      </View>
      <Text style={styles.cardText}>{item.texte}</Text>
    </View>
  );
};

const renderItem = ({ item }: ListRenderItemInfo<Recommendation>) => <RecommendationCard item={item} />;

export const RecommandationsScreen = ({ navigation }: StackProps<'Recommandations'>) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { items, loading, error, reload } = useRemoteList(
    fetchRecommendations,
    'Impossible de charger les recommandations.',
  );
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(ALL);

  useEffect(() => {
    reload();
  }, [reload]);
  const refresh = useCallback(() => reload({ force: true }), [reload]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter(
      (r) =>
        (filter === ALL || r.categorie === filter) &&
        (!query || `${r.label} ${r.texte}`.toLowerCase().includes(query)),
    );
  }, [items, filter, search]);

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader title="Recommandations" onBack={() => navigation.goBack()}>
        <IconButton icon="refresh-outline" label="Actualiser" onPress={refresh} disabled={loading} />
      </AppHeader>
      <FlatList
        data={visible}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.header}>
            <ErrorBanner message={error} onRetry={refresh} loading={loading} />
            <Input
              label="Rechercher une recommandation"
              showLabel={false}
              placeholder="Rechercher une recommandation…"
              icon="search-outline"
              value={search}
              onChangeText={setSearch}
              maxLength={80}
            />
            <View style={styles.filters}>
              {FILTERS.map((f) => (
                <Chip key={f} label={f} selected={f === filter} onPress={() => setFilter(f)} />
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
          ) : error ? null : (
            <EmptyState
              icon="bulb-outline"
              title={items.length === 0 ? 'Aucune recommandation pour le moment' : 'Aucun résultat'}
            />
          )
        }
      />
    </Screen>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    list: { gap: SPACING.stackMd, padding: SPACING.marginX },
    header: { gap: SPACING.stackMd },
    filters: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.stackSm },
    loader: { marginVertical: SPACING.xxl },
    card: {
      gap: 8,
      padding: SPACING.stackMd,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: colors.border,
      borderLeftWidth: 3,
      borderLeftColor: colors.secondary,
      backgroundColor: colors.cardBg,
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    cardLabel: {
      flex: 1,
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 0.6,
      textTransform: 'uppercase',
      color: colors.secondary,
    },
    cardTime: { fontSize: 12, color: colors.textSecondary },
    cardText: { fontSize: 14, lineHeight: 21, color: colors.textPrimary },
  }),
);
