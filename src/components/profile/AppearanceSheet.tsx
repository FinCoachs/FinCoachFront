import { View } from 'react-native';
import { type Appearance, useTheme } from '../../context/ThemeContext';
import { Rows } from '../../ui/Card';
import { ChoiceRow } from '../../ui/ChoiceRow';
import { Sheet } from '../../ui/Sheet';

export const APPEARANCE_NAMES: Record<Appearance, string> = {
  light: 'Clair',
  dark: 'Sombre',
  auto: 'Comme le téléphone',
};
const CHOICES: Appearance[] = ['light', 'dark', 'auto'];

export const AppearanceSheet = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => {
  const { appearance, setAppearance } = useTheme();
  return (
    <Sheet visible={visible} title="Apparence" onClose={onClose}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Apparence">
        <Rows>
          {CHOICES.map((choice) => (
            <ChoiceRow
              key={choice}
              label={APPEARANCE_NAMES[choice]}
              selected={choice === appearance}
              onPress={() => {
                setAppearance(choice);
                onClose();
              }}
            />
          ))}
        </Rows>
      </View>
    </Sheet>
  );
};
