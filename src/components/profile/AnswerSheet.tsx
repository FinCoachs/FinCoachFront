import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { OTHER, type ProfileQuestion } from '../../constants/financialProfile';
import { Button } from '../../ui/Button';
import { Rows } from '../../ui/Card';
import { ChoiceRow } from '../../ui/ChoiceRow';
import { FieldMessage } from '../../ui/FieldMessage';
import { Sheet } from '../../ui/Sheet';
import { Txt } from '../../ui/Txt';
import { isFreeStatus } from '../../utils/financialProfile';
import { StatusField } from './StatusField';

type Props = {
  question: ProfileQuestion | null;
  answer: string | null;
  saving: boolean;
  error: string;
  onAnswer: (answer: string) => void;
  onClose: () => void;
};

/** Une question du profil. Un choix s'enregistre tout de suite ; « Autre » demande de préciser. */
export const AnswerSheet = ({ question, ...rest }: Props) => {
  // Garde la question affichée pendant que le panneau redescend
  const [shown, setShown] = useState(question);
  if (question && question !== shown) setShown(question);
  if (!shown) return null;
  return (
    <Sheet visible={!!question} title={shown.title} onClose={rest.onClose}>
      <Choices question={shown} {...rest} />
    </Sheet>
  );
};

/** Monté avec le panneau : la saisie repart de la réponse enregistrée à chaque ouverture. */
const Choices = ({
  question,
  answer,
  saving,
  error,
  onAnswer,
}: Omit<Props, 'onClose' | 'question'> & { question: ProfileQuestion }) => {
  const free = isFreeStatus(question, answer);
  const [picked, setPicked] = useState(free ? OTHER : answer);
  const [text, setText] = useState(free && answer !== OTHER ? (answer ?? '') : '');
  const saveText = () => {
    if (text.trim()) onAnswer(text.trim());
  };

  return (
    <View style={styles.body}>
      <Txt type="small" color="textSecondary">
        {question.why}
      </Txt>
      <View accessibilityRole="radiogroup" accessibilityLabel={question.title}>
        <Rows>
          {question.choices.map(({ id, label }) => (
            <ChoiceRow
              key={id}
              label={label}
              selected={picked === id}
              onPress={() => {
                setPicked(id);
                if (id !== OTHER) onAnswer(id);
              }}
              disabled={saving}
            />
          ))}
        </Rows>
      </View>
      <FieldMessage error={error} />
      {picked === OTHER && (
        <View style={styles.free}>
          <StatusField value={text} onChange={setText} onSubmit={saveText} />
          <Button label="Enregistrer" onPress={saveText} disabled={!text.trim()} loading={saving} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({ body: { gap: 8 }, free: { gap: 24, paddingTop: 8 } });
