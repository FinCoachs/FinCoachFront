import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import { plural } from '../utils/format';
import { IconButton } from './IconButton';

export const AlertsButton = ({ navigation }) => {
  const { colors }      = useTheme();
  const { unreadCount } = useNotifications();
  return (
    <IconButton
      icon="notifications-outline"
      color={colors.primary}
      badge={unreadCount}
      label={unreadCount > 0 ? `Alertes, ${plural(unreadCount, 'non lue')}` : 'Alertes'}
      onPress={() => navigation.navigate('Alerts')}
    />
  );
};
