import type { ApiAlert } from '../services/resources';
import type { Id } from '../types';
import { tidyAmounts } from './format';

/** Budget proche du plafond ou dépassé, rapport du mois, conseil, ou autre message. */
export type AlertKind = 'near' | 'over' | 'report' | 'advice' | 'other';

export type Alert = {
  id: Id;
  kind: AlertKind;
  title: string;
  text: string;
  read: boolean;
  date: Date;
  /** Budget concerné : l'identifiant, ou le nom pour les alertes écrites avant lui. */
  categoryId: Id | null;
  categoryName: string;
};

// Phrases écrites par le serveur (BudgetAlertService, GenerateMonthlyReports)
const BUDGET = /^Budget «\s*(.+?)\s*» (?:dépassé\s*!|à (\d+)\s*%\.)/;
const REPORT = /^Votre rapport de .+? est prêt/;
const FIRST_SENTENCE = /^.+?[.!?](?=\s|$)/;

/** La première phrase devient le titre, le reste l'explication. */
const describe = (message: string, type?: string) => {
  const [head, name = '', percent] = BUDGET.exec(message) ?? [];
  if (head) {
    return {
      kind: percent ? ('near' as const) : ('over' as const),
      title: `${name}\u00a0: ${percent ? `${percent}\u00a0% du plafond` : 'plafond dépassé'}`,
      text: message.slice(head.length).trim(),
      categoryName: name,
    };
  }
  const sentence = FIRST_SENTENCE.exec(message)?.[0] ?? message;
  const kind: AlertKind = REPORT.test(message) ? 'report' : type === 'conseil' ? 'advice' : 'other';
  return {
    kind,
    title: sentence.replace(/\.$/, ''),
    text: message.slice(sentence.length).trim(),
    categoryName: '',
  };
};

/** `readIds` : alertes lues sur ce téléphone, que le serveur ne sait pas marquer une par une. */
export const toAlert = (alert: ApiAlert, readIds: Id[] = []): Alert => ({
  ...describe(tidyAmounts(alert.message.trim()), alert.type),
  id: alert.id,
  read: alert.lue || readIds.includes(alert.id),
  date: new Date(alert.created_at ?? alert.date),
  categoryId: alert.categorie_id ?? null,
});

export const byNewest = (a: Alert, b: Alert) => b.date.getTime() - a.date.getTime();
