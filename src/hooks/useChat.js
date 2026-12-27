import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../services/api';
import { streamChatMessage } from '../services/chatStream';
import { logError } from '../services/logger';
import { chatApi } from '../services/resources';
import { STORAGE_KEYS, readJson, removeKeys, writeJson } from '../services/storage';

let lastId = 0;
const makeId = () => `local-${++lastId}`;
const now    = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

const describeError = ({ message, status }) => {
  if (message === 'http' && status === 429) return 'Trop de messages en peu de temps. Patientez un instant.';
  if (message === 'http')    return `Le serveur a répondu par une erreur (${status}). Réessayez dans quelques instants.`;
  if (message === 'empty')   return "Le coach n'a pas pu répondre. Réessayez.";
  if (message === 'timeout') return 'Le coach met trop de temps à répondre. Réessayez.';
  return 'Impossible de joindre le serveur. Vérifiez votre connexion.';
};

/**
 * Conversation avec le coach. Chaque message : { id, role, text, time, pending, error }.
 * Changer de conversation ou quitter l'écran annule la réponse en cours.
 */
export const useChat = () => {
  const [conversationId, setConversationId] = useState(null);
  const [messages,  setMessages]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [loadError, setLoadError] = useState('');
  const [sending,   setSending]   = useState(false);

  const stream  = useRef(null);
  const session = useRef(0); // incrémenté à chaque changement : les réponses tardives sont ignorées

  const startSession = useCallback(() => {
    stream.current?.abort();
    stream.current = null;
    return ++session.current;
  }, []);

  const openConversation = useCallback(async (id) => {
    const current = startSession();
    setConversationId(id);
    setMessages([]);
    setLoadError('');
    setSending(false);
    setLoading(!!id);
    if (!id) {
      await removeKeys(STORAGE_KEYS.CONVERSATION);
      return;
    }
    await writeJson(STORAGE_KEYS.CONVERSATION, id);
    try {
      const history = await chatApi.messages(id);
      if (current !== session.current) return;
      setMessages(history.map((m, i) => ({ id: `${id}-${i}`, role: m.role, text: m.content })));
    } catch (e) {
      logError('chat', e);
      if (current !== session.current) return;
      if (e.response?.status === 404) { // supprimée depuis un autre appareil
        setConversationId(null);
        await removeKeys(STORAGE_KEYS.CONVERSATION);
      } else {
        setLoadError(getErrorMessage(e, 'Impossible de charger cette conversation.'));
      }
    }
    if (current === session.current) setLoading(false);
  }, [startSession]);

  useEffect(() => {
    let mounted = true;
    readJson(STORAGE_KEYS.CONVERSATION).then((id) => { if (mounted) openConversation(id); });
    return () => { mounted = false; startSession(); };
  }, [openConversation, startSession]);

  /** Renvoie faux si l'envoi a échoué, pour que l'écran puisse rendre le texte à l'utilisateur. */
  const send = useCallback(async (text) => {
    const current = session.current;
    const replyId = makeId();
    const updateReply = (fields) =>
      setMessages((prev) => prev.map((m) => (m.id === replyId ? { ...m, ...fields } : m)));

    setSending(true);
    setMessages((prev) => [
      ...prev,
      { id: makeId(), role: 'user', text, time: now() },
      { id: replyId, role: 'assistant', text: '', pending: true },
    ]);

    let ok = true;
    try {
      stream.current = streamChatMessage({
        message: text,
        conversationId,
        onText: (partial) => updateReply({ text: partial }),
      });
      const result = await stream.current.promise;
      if (!result || current !== session.current) return true;
      updateReply({ pending: false, time: now() });

      if (!conversationId) {
        // Le flux ne donne pas toujours l'identifiant : à défaut, on prend la conversation la plus récente
        const id = result.conversationId ?? await chatApi.latestId().catch((e) => logError('chat', e));
        if (current !== session.current) return true;
        if (id) {
          setConversationId(id);
          await writeJson(STORAGE_KEYS.CONVERSATION, id);
        }
      }
    } catch (e) {
      logError('chat', e);
      if (current !== session.current) return true;
      updateReply({ pending: false, time: now(), error: describeError(e) });
      ok = false;
    }
    if (current === session.current) setSending(false);
    return ok;
  }, [conversationId]);

  return { conversationId, messages, loading, loadError, sending, openConversation, send };
};
