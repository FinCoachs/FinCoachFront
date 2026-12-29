import { StyleSheet, View } from 'react-native';
import { Txt } from '../../ui/Txt';

/** Titre d'une étape des premiers pas, et ce à quoi elle sert. */
export const StepIntro = ({ title, text }: { title: string; text: string }) => (
  <View style={styles.intro}>
    <Txt type="title" accessibilityRole="header">
      {title}
    </Txt>
    <Txt type="small" color="textSecondary">
      {text}
    </Txt>
  </View>
);

const styles = StyleSheet.create({ intro: { gap: 4 } });
