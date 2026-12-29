import { StyleSheet, View } from 'react-native';
import { useExport } from '../../hooks/useExport';
import { Button } from '../../ui/Button';
import { Segmented } from '../../ui/Segmented';
import { Sheet } from '../../ui/Sheet';
import { Txt } from '../../ui/Txt';

const FORMATS = [
  { value: 'csv' as const, label: 'CSV' },
  { value: 'pdf' as const, label: 'PDF' },
];

type Props = { visible: boolean; onClose: () => void; onDone: (message: string) => void };

export const ExportSheet = ({ visible, onClose, onDone }: Props) => {
  const { format, setFormat, summary, busy, error, run, ready, reload } = useExport(onDone);
  const close = () => {
    if (!busy) onClose();
  };
  const label = busy ? 'Préparation du fichier…' : `Exporter en ${format.toUpperCase()}`;

  return (
    <Sheet visible={visible} title="Exporter mes données" onClose={close}>
      <View style={styles.content}>
        <Txt color="textSecondary" accessibilityLiveRegion="polite">
          {summary}
        </Txt>
        <Segmented
          label="Format du fichier"
          options={FORMATS}
          value={format}
          onChange={setFormat}
          disabled={busy}
        />
        {!!error && (
          <Txt type="small" color="danger" accessibilityLiveRegion="polite">
            {error}
          </Txt>
        )}
        {reload ? (
          <Button label="Réessayer" onPress={reload} />
        ) : (
          <Button label={label} onPress={run} loading={busy} disabled={!ready} />
        )}
      </View>
    </Sheet>
  );
};

const styles = StyleSheet.create({ content: { gap: 24 } });
