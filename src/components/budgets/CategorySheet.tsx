import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { MAX_CATEGORY_NAME } from '../../constants/categories';
import { GUTTER } from '../../constants/theme';
import { type EntryType, TX_TYPE } from '../../constants/transactions';
import { useMoney } from '../../context/PrivacyContext';
import { useCategoryForm } from '../../hooks/useCategoryForm';
import type { Category, CategoryFields, Id } from '../../types';
import { Banner } from '../../ui/Banner';
import { Button } from '../../ui/Button';
import { CategoryIcon } from '../../ui/CategoryIcon';
import { ColorPicker } from '../../ui/ColorPicker';
import { ConfirmSheet } from '../../ui/ConfirmSheet';
import { Field } from '../../ui/Field';
import { IconPicker } from '../../ui/IconPicker';
import { Segmented } from '../../ui/Segmented';
import { Sheet } from '../../ui/Sheet';
import { useToast } from '../../ui/Toast';
import { Txt } from '../../ui/Txt';
import { MAX_DIGITS } from '../../utils/amount';
import { allowsLimit } from '../../utils/categoryForm';
import { formatAmount } from '../../utils/format';
import { MoveSheet } from './MoveSheet';

const TYPES: { value: EntryType; label: string }[] = [
  { value: TX_TYPE.EXPENSE, label: 'Dépense' },
  { value: TX_TYPE.INCOME, label: 'Revenu' },
];

type Props = {
  visible: boolean;
  /** Catégorie à modifier. Sans elle, le panneau en crée une. */
  category?: Category | null;
  /** « Fixer un plafond » : le reste de la catégorie ne se modifie pas. */
  limitOnly?: boolean;
  /** Type imposé par la saisie en cours. */
  type?: EntryType;
  /** Premiers pas : la catégorie rejoint une liste, enregistrée plus tard. */
  draftOnly?: { names: string[]; onAdd: (fields: CategoryFields) => void };
  onClose: () => void;
  onSaved?: (id: Id) => void;
  /** Appelé juste avant la suppression, puis après. */
  onDelete?: () => void;
  onDeleted?: () => void;
};

type Step = 'form' | 'leave' | 'delete';

const Panels = ({ visible, onClose, onSaved, onDelete, onDeleted = onClose, ...opened }: Props) => {
  // Le panneau garde son contenu pendant qu'il redescend
  const [{ category, limitOnly = false, type, draftOnly }] = useState(opened);
  const edited = category ?? undefined;
  const form = useCategoryForm({ edited, type, names: draftOnly?.names });
  const { draft, patch, errors, average, busy } = form;
  const { showToast } = useToast();
  const { money } = useMoney();
  const [step, setStep] = useState<Step>('form');

  const quit = () => (form.changed ? setStep('leave') : onClose());
  const backToForm = () => {
    form.clearError();
    setStep('form');
  };

  const submit = async () => {
    if (draftOnly) {
      const fields = form.check();
      if (!fields) return;
      draftOnly.onAdd(fields);
      onClose();
      return;
    }
    const id = await form.save();
    if (!id) return;
    if (limitOnly) showToast({ text: 'Plafond enregistré.' });
    else showToast({ text: edited ? 'Modifications enregistrées.' : 'Catégorie créée.' });
    onSaved?.(id);
    onClose();
  };

  const remove = async (target: Category | null) => {
    onDelete?.();
    if (!(await form.remove(target?.id ?? null))) return;
    showToast({
      text: target ? `Opérations déplacées vers ${target.libelle}.` : 'Catégorie supprimée.',
    });
    onDeleted();
  };

  const title = () => {
    if (!edited) return 'Nouvelle catégorie';
    return limitOnly ? 'Fixer un plafond' : 'Modifier la catégorie';
  };
  const label = () => {
    if (!edited) return draftOnly ? 'Ajouter' : 'Créer la catégorie';
    return limitOnly ? 'Enregistrer le plafond' : 'Enregistrer';
  };

  return (
    <>
      <Sheet visible={visible && step === 'form'} title={title()} onClose={quit}>
        {!!form.error && (
          <View style={styles.banner}>
            <Banner variant="error" text={form.error} action="Réessayer" onAction={submit} busy={busy} />
          </View>
        )}
        <View style={styles.form}>
          {limitOnly ? (
            <View style={styles.head}>
              <CategoryIcon icon={draft.icon} tint={draft.tint} />
              <Txt type="bodyStrong" style={styles.name}>
                {draft.name}
              </Txt>
            </View>
          ) : (
            <>
              <Field
                label="Nom"
                placeholder={`${MAX_CATEGORY_NAME} caractères au plus`}
                value={draft.name}
                onChangeText={(name) => patch({ name })}
                error={errors.name}
                maxLength={MAX_CATEGORY_NAME}
                autoCapitalize="sentences"
                returnKeyType="done"
              />
              {!edited && !type && (
                <Segmented
                  options={TYPES}
                  value={draft.type ?? TX_TYPE.EXPENSE}
                  onChange={(next) => patch({ type: next })}
                  label="Type de catégorie"
                />
              )}
              <IconPicker value={draft.icon} onChange={(icon) => patch({ icon })} tint={draft.tint} />
              <ColorPicker value={draft.tint} onChange={(tint) => patch({ tint })} />
            </>
          )}
          {allowsLimit(draft) && (
            <Field
              label={limitOnly ? 'Plafond mensuel' : 'Plafond mensuel (facultatif)'}
              placeholder="Aucun plafond"
              value={draft.limit && formatAmount(Number(draft.limit))}
              onChangeText={(text) => patch({ limit: text.replace(/\D/g, '').slice(0, MAX_DIGITS) })}
              keyboardType="number-pad"
              suffix="FCFA"
              error={errors.limit}
              help={
                average
                  ? `Vous dépensez en moyenne ${money(average)} par mois dans cette catégorie.`
                  : undefined
              }
              autoFocus={limitOnly}
            />
          )}
          <View style={styles.buttons}>
            <Button
              label={label()}
              onPress={submit}
              disabled={!draft.name.trim() || (!!edited && !form.changed)}
              loading={busy}
            />
            {edited && !limitOnly && (
              <Button
                label="Supprimer la catégorie"
                variant="danger"
                small
                onPress={() => {
                  form.clearError();
                  setStep('delete');
                }}
                disabled={busy}
              />
            )}
          </View>
        </View>
      </Sheet>

      {edited && form.mustMove && (
        <MoveSheet
          visible={visible && step === 'delete'}
          category={edited}
          count={form.count}
          uncertain={form.uncertain}
          targets={form.targets}
          busy={busy}
          error={form.error}
          onMove={remove}
          onClose={backToForm}
        />
      )}
      {edited && !form.mustMove && (
        <ConfirmSheet
          visible={visible && step === 'delete'}
          title={`Supprimer «\u00a0${edited.libelle}\u00a0» ?`}
          text="Aucune opération n’utilise cette catégorie."
          confirm="Supprimer"
          onConfirm={() => remove(null)}
          keep="Annuler"
          onKeep={backToForm}
          busy={busy}
          error={form.error}
        />
      )}
      <ConfirmSheet
        visible={visible && step === 'leave'}
        title="Quitter sans enregistrer ?"
        text="Vos modifications seront perdues."
        keep="Continuer la saisie"
        onKeep={backToForm}
        keepFirst
        confirm="Quitter"
        onConfirm={onClose}
      />
    </>
  );
};

/** Création, modification ou suppression d'une catégorie. La saisie repart de zéro à chaque ouverture. */
export const CategorySheet = (props: Props) => {
  const { visible } = props;
  const [wasVisible, setWasVisible] = useState(visible);
  const [opening, setOpening] = useState(0);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setOpening(opening + 1);
  }
  return <Panels key={opening} {...props} />;
};

const styles = StyleSheet.create({
  banner: { marginHorizontal: -GUTTER, paddingBottom: 16 },
  form: { gap: 16 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { flex: 1, minWidth: 0 },
  buttons: { gap: 8 },
});
