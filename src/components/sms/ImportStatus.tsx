// Étapes de l'import SMS sans liste : consentement, attente, erreur, résultat.
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import type { ImportProgress, ImportResult } from '../../hooks/useSmsImport';
import type { IconName } from '../../types';
import { plural } from '../../utils/format';
import { createThemedStyles } from '../../utils/themedStyles';
import { Button } from '../Button';
import { EmptyState, FormError } from '../Feedback';
import { LegalLinks } from '../LegalLinks';
import { ProgressBar } from '../ProgressBar';

const DISCLOSURE: { icon: IconName; text: string }[] = [
  {
    icon: 'mail-open-outline',
    text: 'FinCoach lit les SMS reçus depuis 12 mois et ne retient que ceux de votre opérateur Mobile Money (MTN, Moov, Celtiis) et de vos banques.',
  },
  {
    icon: 'calculator-outline',
    text: "Il en extrait le montant, la date, le solde et le nom du correspondant. Le texte de vos SMS n'est ni enregistré ni envoyé.",
  },
  {
    icon: 'cloud-upload-outline',
    text: 'Seules les transactions que vous sélectionnez sont envoyées à votre compte FinCoach. Le coach IA pourra alors les utiliser pour vous répondre.',
  },
  {
    icon: 'hand-left-outline',
    text: "La lecture n'a lieu que lorsque vous ouvrez cet écran, jamais en arrière-plan. Vous pouvez retirer l'autorisation à tout moment dans les paramètres d'Android.",
  },
];

export const ConsentStep = ({ onAccept, onDecline }: { onAccept: () => void; onDecline: () => void }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <ScrollView contentContainerStyle={styles.consent}>
      <Text style={styles.title} accessibilityRole="header">
        Autoriser la lecture de vos SMS ?
      </Text>
      {DISCLOSURE.map(({ icon, text }) => (
        <View key={icon} style={styles.point}>
          <Ionicons name={icon} size={22} color={colors.primary} />
          <Text style={styles.pointText}>{text}</Text>
        </View>
      ))}
      <LegalLinks prefix="En savoir plus : " />
      <Button title="J'accepte, lire mes SMS" icon="checkmark" onPress={onAccept} />
      <Button title="Non merci" variant="secondary" onPress={onDecline} />
    </ScrollView>
  );
};

export const WaitingStep = ({ title, progress }: { title: string; progress?: ImportProgress }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.center} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.title}>{title}</Text>
      {progress && (
        <View style={styles.progress}>
          <ProgressBar
            pct={Math.round((progress.done / progress.total) * 100)}
            color={colors.primary}
            height={8}
            label="Avancement de l'import"
          />
          <Text style={styles.caption}>
            {progress.done} / {plural(progress.total, 'transaction')}
          </Text>
        </View>
      )}
    </View>
  );
};

export const ErrorStep = ({ message, onRetry }: { message: string; onRetry: () => void }) => {
  const { colors } = useTheme();
  return (
    <View style={getStyles(colors).center}>
      <EmptyState icon="alert-circle-outline" title="Lecture impossible" hint={message}>
        <Button title="Réessayer" icon="refresh" onPress={onRetry} />
      </EmptyState>
    </View>
  );
};

type ResultStepProps = { result: ImportResult; onRetry: () => void; onClose: () => void };

export const ResultStep = ({ result, onRetry, onClose }: ResultStepProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { done, failed, failure } = result;
  return (
    <View style={styles.center} accessibilityLiveRegion="polite">
      <Ionicons
        name={failed ? 'warning-outline' : 'checkmark-circle-outline'}
        size={56}
        color={failed ? colors.warning : colors.success}
      />
      <Text style={styles.title}>
        {done > 0
          ? `${plural(done, 'transaction')} ${done > 1 ? 'ajoutées' : 'ajoutée'}`
          : 'Aucune transaction ajoutée'}
      </Text>
      {failed > 0 && (
        <Text style={styles.caption}>
          {plural(failed, 'transaction')} non {failed > 1 ? 'importées' : 'importée'}
        </Text>
      )}
      <FormError>{failure}</FormError>
      {failed > 0 && (
        <Button title="Revenir à la sélection" variant="secondary" onPress={onRetry} style={styles.action} />
      )}
      <Button title="Terminer" onPress={onClose} style={styles.action} />
    </View>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md, padding: SPACING.lg },
    title: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
    caption: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
    progress: { alignSelf: 'stretch', gap: 8 },
    action: { alignSelf: 'stretch' },
    consent: { flexGrow: 1, justifyContent: 'center', gap: SPACING.stackMd, padding: SPACING.marginX },
    point: { flexDirection: 'row', gap: 14 },
    pointText: { flex: 1, fontSize: 14, lineHeight: 21, color: colors.textPrimary },
  }),
);
