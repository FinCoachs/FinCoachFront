import { View } from 'react-native';
import { Rows } from '../../ui/Card';
import { ChoiceRow } from '../../ui/ChoiceRow';
import { Sheet } from '../../ui/Sheet';
import { Txt } from '../../ui/Txt';
import { DELAYS } from '../../utils/lock';

type Props = { visible: boolean; delayMs: number; onChange: (ms: number) => void; onClose: () => void };

export const DelaySheet = ({ visible, delayMs, onChange, onClose }: Props) => (
  <Sheet visible={visible} title="Délai de verrouillage" onClose={onClose}>
    <Txt type="small" color="textSecondary" style={{ paddingBottom: 8 }}>
      Le code est demandé quand l’application est restée en arrière-plan plus longtemps que ce délai.
    </Txt>
    <View accessibilityRole="radiogroup" accessibilityLabel="Délai de verrouillage">
      <Rows>
        {DELAYS.map(({ ms, label }) => (
          <ChoiceRow
            key={ms}
            label={label}
            selected={ms === delayMs}
            onPress={() => {
              onChange(ms);
              onClose();
            }}
          />
        ))}
      </Rows>
    </View>
  </Sheet>
);
