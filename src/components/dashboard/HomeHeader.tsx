import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { usePrivacy } from '../../context/PrivacyContext';
import { useTheme } from '../../context/ThemeContext';
import { IconButton } from '../../ui/IconButton';
import { Press } from '../../ui/Press';
import { Txt } from '../../ui/Txt';
import { weekdayLabel } from '../../utils/date';

type Props = { onProfile: () => void; onAlerts: () => void };

export const HomeHeader = ({ onProfile, onAlerts }: Props) => {
  const { colors } = useTheme();
  const { firstName, initial } = useAuth();
  const { hidden, toggleHidden } = usePrivacy();
  const { unreadCount } = useNotifications();
  const unread = unreadCount > 1 ? 'non lues' : 'non lue';

  return (
    <View style={styles.header}>
      <Press onPress={onProfile} accessibilityLabel="Ouvrir mon profil" style={styles.avatarTouch}>
        <View style={[styles.avatar, { backgroundColor: colors.surfaceHigh }]}>
          <Txt type="bodyStrong" maxFontSizeMultiplier={1.3}>
            {initial}
          </Txt>
        </View>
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
  avatar: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
  },
  titles: { flex: 1, minWidth: 0, paddingLeft: 8 },
});
