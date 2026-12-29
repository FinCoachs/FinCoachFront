import { MAX_STATUS } from '../../constants/financialProfile';
import { Field } from '../../ui/Field';

type Props = { value: string; onChange: (text: string) => void; onSubmit?: () => void };

/** Situation écrite à la main, après « Autre ». */
export const StatusField = ({ value, onChange, onSubmit }: Props) => (
  <Field
    label="Précisez votre situation"
    placeholder="Par exemple : retraitée"
    value={value}
    onChangeText={onChange}
    help={`${value.length} sur ${MAX_STATUS} caractères`}
    maxLength={MAX_STATUS}
    autoCapitalize="sentences"
    autoFocus
    returnKeyType="done"
    onSubmitEditing={onSubmit}
  />
);
