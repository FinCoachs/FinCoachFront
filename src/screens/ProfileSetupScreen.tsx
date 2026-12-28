import { type ReactNode, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Crypto from 'expo-crypto';
import { AppHeader, Button, Chip, FormError, Input, Screen } from '../components';
import { OPERATORS } from '../constants/operators';
import { SPACING } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import { accountsApi, authApi } from '../services/resources';
import type { IconName } from '../types';
import { makeAutoAccountNumber } from '../utils/smsImport';
import { createThemedStyles } from '../utils/themedStyles';

type Option = { id: string; label: string; icon?: IconName; dotColor?: string };

const STATUSES: Option[] = [
  { id: 'etudiant', label: 'Étudiant', icon: 'school-outline' },
  { id: 'salarie', label: 'Salarié', icon: 'briefcase-outline' },
  { id: 'freelance', label: 'Freelance / Auto-entrepreneur', icon: 'laptop-outline' },
  { id: 'autre', label: 'Autre', icon: 'person-outline' },
];

const INCOME_RANGES: Option[] = [
  { id: 'lt50', label: '< 50 000 FCFA' },
  { id: '50_150', label: '50 000 – 150 000 FCFA' },
  { id: '150_350', label: '150 000 – 350 000 FCFA' },
  { id: '350_700', label: '350 000 – 700 000 FCFA' },
  { id: 'gt700', label: '> 700 000 FCFA' },
];

const ACCOUNTS: Option[] = [
  ...(['mtn', 'moov', 'celtiis', 'boa', 'ecobank', 'uba', 'nsia'] as const).map((id) => ({
    id,
    label: OPERATORS[id].label,
    dotColor: OPERATORS[id].color,
  })),
  { id: 'cash', label: 'Espèces', dotColor: '#2E7D32' },
];

const GOALS: Option[] = [
  { id: 'save', label: 'Épargner', icon: 'trending-up-outline' },
  { id: 'track', label: 'Suivre mes dépenses', icon: 'analytics-outline' },
  { id: 'budget', label: 'Gérer mes budgets', icon: 'wallet-outline' },
  { id: 'invest', label: 'Investir', icon: 'bar-chart-outline' },
];

const HOUSEHOLDS: Option[] = [
  { id: 'single', label: 'Seul(e)', icon: 'person-outline' },
  { id: 'couple', label: 'En couple', icon: 'people-outline' },
  { id: 'family', label: 'Avec enfants', icon: 'home-outline' },
  { id: 'extended', label: 'Famille élargie', icon: 'people-circle-outline' },
];

type SectionProps = {
  title: string;
  subtitle: string;
  options: Option[];
  isSelected: (id: string) => boolean;
  onSelect: (id: string) => void;
  role?: 'radio' | 'checkbox';
  children?: ReactNode;
};

const Section = ({ title, subtitle, options, isSelected, onSelect, role, children }: SectionProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.sectionSubtitle}>{subtitle}</Text>
      <View style={styles.options}>
        {options.map(({ id, ...option }) => (
          <Chip key={id} {...option} role={role} selected={isSelected(id)} onPress={() => onSelect(id)} />
        ))}
      </View>
      {children}
    </View>
  );
};

export const ProfileSetupScreen = () => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { finishOnboarding } = useAuth();

  const [status, setStatus] = useState<string | null>(null);
  const [customStatus, setCustomStatus] = useState('');
  const [income, setIncome] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<string[]>([]);
  const [goal, setGoal] = useState<string | null>(null);
  const [household, setHousehold] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Comptes déjà créés : un nouvel essai après une erreur ne les recrée pas
  const createdAccounts = useRef(new Set<string>());

  const toggleAccount = (id: string) =>
    setAccounts((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));

  const effectiveStatus = status === 'autre' ? customStatus.trim() : status;
  const isComplete = !!(effectiveStatus && income && goal && household);

  const handleFinish = async () => {
    setSaving(true);
    setError('');
    try {
      await authApi.updateProfile({ status: effectiveStatus, income, accounts, goal, household });
      for (const { id, label } of ACCOUNTS) {
        if (!accounts.includes(id) || createdAccounts.current.has(id)) continue;
        await accountsApi.create({
          libelle: label,
          numero: makeAutoAccountNumber(id, Crypto.randomUUID()),
          solde_initial: 0,
        });
        createdAccounts.current.add(id);
      }
      await finishOnboarding();
    } catch (e) {
      logError('onboarding', e);
      setError(getErrorMessage(e, "Impossible d'enregistrer votre profil. Réessayez."));
      setSaving(false);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader title="Votre profil financier" subtitle="Pour adapter les conseils à votre situation">
        <Button
          title="Plus tard"
          size="sm"
          variant="secondary"
          onPress={finishOnboarding}
          disabled={saving}
        />
      </AppHeader>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Section
            title="Votre situation"
            subtitle="Pour adapter les conseils à votre quotidien."
            options={STATUSES}
            isSelected={(id) => status === id}
            onSelect={setStatus}
          >
            {status === 'autre' && (
              <Input
                label="Précisez votre situation"
                placeholder="Ex : Commerçant, Artisan, Retraité…"
                icon="create-outline"
                autoCapitalize="sentences"
                maxLength={60}
                autoFocus
                value={customStatus}
                onChangeText={setCustomStatus}
              />
            )}
          </Section>

          <Section
            title="Revenu mensuel"
            subtitle="Transmis au coach IA pour calibrer ses recommandations."
            options={INCOME_RANGES}
            isSelected={(id) => income === id}
            onSelect={setIncome}
          />
          <Section
            title="Vos comptes à suivre"
            subtitle="Ils seront créés avec un solde de 0. Facultatif : vous pourrez en ajouter plus tard."
            role="checkbox"
            options={ACCOUNTS}
            isSelected={(id) => accounts.includes(id)}
            onSelect={toggleAccount}
          />
          <Section
            title="Objectif principal"
            subtitle="Votre coach IA orientera ses conseils vers cet objectif."
            options={GOALS}
            isSelected={(id) => goal === id}
            onSelect={setGoal}
          />
          <Section
            title="Votre foyer"
            subtitle="Pour estimer vos charges incompressibles."
            options={HOUSEHOLDS}
            isSelected={(id) => household === id}
            onSelect={setHousehold}
          />
        </ScrollView>

        <View style={styles.footer}>
          {!isComplete && <Text style={styles.hint}>Répondez à chaque question pour continuer.</Text>}
          <FormError>{error}</FormError>
          <Button
            title="Commencer avec FinCoach"
            icon="arrow-forward"
            iconPosition="right"
            onPress={handleFinish}
            disabled={!isComplete}
            loading={saving}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    content: { paddingHorizontal: SPACING.marginX, paddingVertical: SPACING.stackLg, gap: SPACING.xl },

    section: { gap: 6 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
    sectionSubtitle: { fontSize: 13, lineHeight: 18, color: colors.textSecondary },
    options: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginVertical: 6 },

    footer: {
      gap: 8,
      paddingHorizontal: SPACING.marginX,
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: colors.divider,
      backgroundColor: colors.background,
    },
    hint: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
  }),
);
