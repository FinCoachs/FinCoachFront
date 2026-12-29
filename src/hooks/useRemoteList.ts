import { useCallback, useMemo, useRef, useState } from 'react';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';

const FRESH_MS = 30_000;

export type Reload = (options?: { force?: boolean }) => Promise<void>;

/**
 * Liste chargée depuis l'API, avec états `loading` et `error`. `ready` reste
 * vrai après un premier succès : la page garde ses données pendant une actualisation.
 * `reload()` ne refait pas une requête en cours ou réussie il y a moins de 30 s ;
 * `reload({ force: true })` la refait toujours.
 */
export const useRemoteList = <T>(fetchItems: () => Promise<T[]>, errorText: string) => {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  const requestId = useRef(0);
  const inFlight = useRef<Promise<void> | null>(null);
  const loadedAt = useRef(0);

  const reload = useCallback<Reload>(
    ({ force = false } = {}) => {
      if (!force) {
        if (inFlight.current) return inFlight.current;
        if (Date.now() - loadedAt.current < FRESH_MS) return Promise.resolve();
      }
      // Seule la dernière requête lancée met à jour l'état
      const id = ++requestId.current;
      setLoading(true);

      const run = async () => {
        try {
          const next = await fetchItems();
          if (id !== requestId.current) return;
          setItems(next);
          setReady(true);
          setError('');
          loadedAt.current = Date.now();
        } catch (e) {
          logError('useRemoteList', e);
          if (id === requestId.current) setError(getErrorMessage(e, errorText));
        } finally {
          if (id === requestId.current) {
            inFlight.current = null;
            setLoading(false);
          }
        }
      };
      inFlight.current = run();
      return inFlight.current;
    },
    [fetchItems, errorText],
  );

  /** Modifie la liste localement. Un chargement déjà parti serait périmé : on le relance. */
  const mutate = useCallback(
    (updater: (prev: T[]) => T[]) => {
      setItems(updater);
      if (inFlight.current) reload({ force: true });
    },
    [reload],
  );

  return useMemo(
    () => ({ items, loading, ready, error, reload, mutate }),
    [items, loading, ready, error, reload, mutate],
  );
};
