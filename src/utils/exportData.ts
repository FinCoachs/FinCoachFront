import { TX_TYPE, type TxType } from '../constants/transactions';
import type { Account, Category, Transaction } from '../types';
import { dayWithYear, toApiDate } from './date';
import { formatMoney } from './format';

export type ExportFormat = 'csv' | 'pdf';
export const exportName = (format: ExportFormat, now = new Date()) => `fincoach-${toApiDate(now)}.${format}`;

type Data = { accounts: Account[]; categories: Category[]; transactions: Transaction[] };
type Cell = string | number;
type Table = { title: string; head: string[]; rows: Cell[][] };

const TYPE_NAMES: Record<TxType, string> = {
  [TX_TYPE.EXPENSE]: 'Dépense',
  [TX_TYPE.INCOME]: 'Revenu',
  [TX_TYPE.TRANSFER]: 'Transfert',
  [TX_TYPE.CORRECTION]: 'Correction de solde',
};

const pad = (n: number) => String(n).padStart(2, '0');
/** « 14/12/2026 », reconnu comme une date par les tableurs. */
const slashDate = (date: Date) => `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;

const tablesOf = ({ accounts, categories, transactions }: Data): Table[] => [
  {
    title: 'Comptes',
    head: ['Nom', 'Type', 'Numéro', 'Solde (FCFA)'],
    rows: accounts.map((a) => [a.name, a.kind, a.displayNumber ?? '', a.balance]),
  },
  {
    title: 'Plafonds',
    head: ['Catégorie', 'Plafond mensuel (FCFA)'],
    rows: categories.map((c) => [c.libelle, c.plafond || 'Aucun']),
  },
  {
    title: 'Opérations',
    head: ['Date', 'Type', 'Montant (FCFA)', 'Frais (FCFA)', 'Description', 'Catégorie', 'Compte', 'Vers'],
    rows: transactions.map((t) => [
      slashDate(t.date),
      TYPE_NAMES[t.type],
      t.montant,
      t.fees ?? 0,
      t.description,
      t.categorie,
      t.source,
      t.toAccount?.name ?? '',
    ]),
  },
];

/** Un texte qui commence par = + - ou @ serait lu comme une formule par un tableur. */
const csvCell = (cell: Cell) => {
  if (typeof cell === 'number') return String(cell);
  const safe = /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell;
  return /[";\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** Séparé par des points-virgules, avec la marque qui fait lire les accents à Excel. */
export const toCsv = (data: Data) =>
  `\uFEFF${tablesOf(data)
    .map(({ title, head, rows }) =>
      [[title], head, ...rows].map((row) => row.map(csvCell).join(';')).join('\r\n'),
    )
    .join('\r\n\r\n')}\r\n`;

const html = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const htmlCell = (cell: Cell) =>
  typeof cell === 'number' ? `<td class="n">${html(formatMoney(cell))}</td>` : `<td>${html(cell)}</td>`;

const STYLE = `
@page { margin: 16mm 12mm; }
body { font: 11px/1.45 Helvetica, Arial, sans-serif; color: #0b1526; }
h1 { margin: 0; font-size: 20px; } h2 { margin: 24px 0 8px; font-size: 14px; }
table { width: 100%; border-collapse: collapse; } tr { break-inside: avoid; }
th, td { padding: 5px 6px; text-align: left; vertical-align: top; border-bottom: 1px solid #d5deeb; }
.n { text-align: right; white-space: nowrap; }`;

/** Document mis en page, à transformer en PDF. */
export const toHtml = (data: Data, now = new Date()) => {
  const tables = tablesOf(data).map(({ title, head, rows }) => {
    const heads = head.map((h) => `<th>${html(h.replace(' (FCFA)', ''))}</th>`).join('');
    const lines = rows.map((row) => `<tr>${row.map(htmlCell).join('')}</tr>`).join('');
    return `<h2>${title}</h2><table><thead><tr>${heads}</tr></thead><tbody>${lines}</tbody></table>`;
  });
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Mes données FinCoach</title><style>${STYLE}</style></head><body><h1>Mes données FinCoach</h1><p>Exportées le ${dayWithYear(now)}.</p>${tables.join('')}</body></html>`;
};
