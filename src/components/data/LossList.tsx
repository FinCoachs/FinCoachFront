import { StyleSheet, View } from 'react-native';
import type { Loss } from '../../hooks/useDeletionLosses';
import { Card, Rows } from '../../ui/Card';
import { Icon } from '../../ui/Icon';
import { Skeleton } from '../../ui/Skeleton';
import { Txt } from '../../ui/Txt';

/** Ce qui sera effacé, avec les nombres du compte. */
export const LossList = ({ losses, loading }: { losses: Loss[]; loading: boolean }) => (
  <Card>
    <Rows>
      {losses.map(({ icon, name, count }) => (
        <View
          key={name}
          accessible
          accessibilityLabel={`${name}, ${count ?? 'nombre inconnu'}`}
          style={styles.row}
        >
          <Icon name={icon} color="textSecondary" />
          <Txt style={styles.name}>{name}</Txt>
          {loading ? <Skeleton width={40} /> : <Txt type="bodyStrong">{count ?? '—'}</Txt>}
        </View>
      ))}
    </Rows>
  </Card>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 },
  name: { flex: 1, minWidth: 0 },
});
