import { StyleSheet, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { usePrivacy } from '../../context/PrivacyContext';
import { Avatar } from '../../ui/Avatar';
import { IconButton } from '../../ui/IconButton';
import { Press } from '../../ui/Press';
import { Txt } from '../../ui/Txt';
import { weekdayLabel } from '../../utils/date';

type Props = { onProfile: () => void; onAlerts: () => void };

export const HomeHeader = ({ onProfile, onAlerts }: Props) => {
  const { firstName, initial, user } = useAuth();
  const { hidden, toggleHidden } = usePrivacy();
  const { unreadCount } = useNotifications();
  const unread = unreadCount > 1 ? 'non lues' : 'non lue';

  return (
    <View style={styles.header}>
      <Press onPress={onProfile} accessibilityLabel="Ouvrir mon profil" style={styles.avatarTouch}>
        <Avatar initial={initial} photo={user?.photo} size={40} />
      </Press>
      <View style={styles.titles}>
        <Txt type="heading" clip accessibilityRole="header">
          {firstName ? `Bonjour, ${firstName}` : 'Bonjour'}
        </Txt>
        <Txt type="caption" color="textSecondary">
          {weekdayLabel(new Date())}
        </Txt>
      </View>
      <IconButton
        icon={hidden ? 'eye-off' : 'eye'}
        label={hidden ? 'Afficher les montants' : 'Masquer les montants'}
        onPress={toggleHidden}
      />
      <IconButton
        icon="notifications"
        label={unreadCount ? `Alertes, ${unreadCount} ${unread}` : 'Alertes'}
        badge={unreadCount}
        onPress={onAlerts}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingLeft: 12, paddingRight: 4 },
  avatarTouch: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  titles: { flex: 1, minWidth: 0, paddingLeft: 8 },
});
