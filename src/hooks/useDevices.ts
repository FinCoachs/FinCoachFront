import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage, isRouteMissing } from '../services/api';
import { deviceName } from '../services/device';
import { logError } from '../services/logger';
import { type ApiDevice, devicesApi } from '../services/resources';
import { useToast } from '../ui/Toast';
import { plural } from '../utils/format';
import type { Id } from '../types';

const UNREACHABLE = 'Le service ne répond pas. Réessayez dans un instant.';
const thisDevice = (): ApiDevice => ({ id: '', nom: deviceName(), actuel: true, actif_le: null });

/** Appareils connectés au compte, celui-ci en premier. */
export const useDevices = () => {
  const { showToast } = useToast();
  const [devices, setDevices] = useState<ApiDevice[] | null>(null);
  /** Le serveur ne sait pas encore lister les autres appareils. */
  const [alone, setAlone] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const list = await devicesApi.list();
      setDevices([...list].sort((a, b) => Number(b.actuel) - Number(a.actuel)));
    } catch (e) {
      if (isRouteMissing(e)) {
        setAlone(true);
        setDevices([thisDevice()]);
        return;
      }
      logError('devices', e);
      setLoadError(getErrorMessage(e, UNREACHABLE));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chargement à l'ouverture de l'écran
    load();
  }, [load]);

  /** Sans identifiant : tous les autres. Vrai si c'est fait. */
  const disconnect = async (id?: Id) => {
    if (busy || !devices) return false;
    setBusy(true);
    setError('');
    try {
      await (id ? devicesApi.disconnect(id) : devicesApi.disconnectOthers());
      const left = devices.filter((d) => (id ? d.id !== id : d.actuel));
      setDevices(left);
      const gone = devices.length - left.length;
      showToast({ text: gone > 1 ? `${plural(gone, 'appareil')} déconnectés.` : 'Appareil déconnecté.' });
      return true;
    } catch (e) {
      logError('devices', e);
      setError(getErrorMessage(e, UNREACHABLE));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { devices, alone, loadError, load, error, clearError: () => setError(''), busy, disconnect };
};
