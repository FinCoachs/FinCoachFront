import { OPERATORS, type Operator } from '../constants/operators';
import { isIncome, signedAmount } from '../constants/transactions';
import type { Account, Category, SmsTransaction, Transaction } from '../types';
import { toApiDate } from './date';

type Comparable = Pick<Transaction, 'date' | 'type' | 'montant' | 'name'>;

// ── Dédoublonnage ────────────────────────────────────────────────────────────

const contentKey = (tx: Comparable) =>
  [toApiDate(tx.date), tx.type, Math.round(tx.montant), tx.name].join('|');

/**
 * Renvoie les empreintes des SMS déjà importés. Deux sources :
 *  1. les empreintes mémorisées sur cet appareil ;
 *  2. les transactions du serveur, pour couvrir une réinstallation, un autre
 *     appareil ou un import fait par une ancienne version. Le nom tiré d'un SMS
 *     commence par l'opérateur : une saisie manuelle ne peut pas s'y confondre.
 *     On compare des quantités : deux paiements identiques le même jour restent
 *     deux opérations distinctes.
 */
export const findImportedHashes = (
  smsTxs: SmsTransaction[],
  knownHashes: Set<string>,
  serverTxs: Comparable[],
) => {
  const remaining = new Map<string, number>();
  serverTxs.forEach((t) => {
    const key = contentKey(t);
    remaining.set(key, (remaining.get(key) ?? 0) + 1);
  });

  const imported = new Set<string>();
  const consume = (tx: Comparable) => {
    const key = contentKey(tx);
    const count = remaining.get(key) ?? 0;
    if (count > 0) remaining.set(key, count - 1);
    return count > 0;
  };

  smsTxs
    .filter((tx) => knownHashes.has(tx.hash))
    .forEach((tx) => {
      imported.add(tx.hash);
      consume(tx);
    });
  smsTxs
    .filter((tx) => !knownHashes.has(tx.hash))
    .forEach((tx) => {
      if (consume(tx)) imported.add(tx.hash);
    });
  return imported;
};

// ── Comptes ──────────────────────────────────────────────────────────────────

// Le backend exige un numéro unique d'au moins 8 caractères. Quand l'utilisateur
// n'en a pas donné, on en génère un reconnaissable, jamais affiché.
const AUTO_PREFIX = 'AUTO-';

export const makeAutoAccountNumber = (kind: string, uuid: string) =>
  `${AUTO_PREFIX}${kind.toUpperCase()}-${uuid.replace(/-/g, '').slice(0, 12).toUpperCase()}`;

export const isAutoAccountNumber = (numero: string | null | undefined) =>
  (numero || '').startsWith(AUTO_PREFIX);

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/**
 * Compte correspondant à un opérateur, ou null. Le libellé doit être celui de
 * l'opérateur ou contenir l'un de ses noms en entier : « Atlantic Bank » ne doit
 * pas être rattaché à « Coris Bank » parce qu'ils partagent le mot « bank ».
 */
export const findAccountForOperator = <T extends Pick<Account, 'name' | 'numero'>>(
  accounts: T[],
  operator: Operator,
) => {
  const auto = accounts.find((a) => a.numero.startsWith(`${AUTO_PREFIX}${operator.toUpperCase()}-`));
  if (auto) return auto;

  const { label, senders } = OPERATORS[operator];
  const exact = accounts.find((a) => normalize(a.name) === normalize(label));
  if (exact) return exact;

  const names = new Set(senders.map(normalize));
  return (
    accounts.find((a) =>
      normalize(a.name)
        .split(' ')
        .some((word) => names.has(word)),
    ) ?? null
  );
};

/**
 * Solde initial d'un compte créé à l'import, pour qu'après ajout des opérations
 * le solde affiché soit celui annoncé par le SMS le plus récent.
 */
export const computeInitialBalance = (txs: SmsTransaction[]) => {
  const latest = txs
    .filter((tx) => tx.balance !== null)
    .reduce<SmsTransaction | null>((best, tx) => (!best || tx.date > best.date ? tx : best), null);
  if (!latest || latest.balance === null) return 0;
  const movements = txs.filter((tx) => tx.date <= latest.date).reduce((sum, tx) => sum + signedAmount(tx), 0);
  return Math.max(0, latest.balance - movements); // le backend refuse un solde négatif
};

// ── Catégories ───────────────────────────────────────────────────────────────

export const suggestCategory = (tx: SmsTransaction, categories: Category[]): Category | null => {
  const find = (pattern: RegExp) => categories.find((c) => pattern.test(c.libelle));
  if (isIncome(tx)) return find(/transfert|virement/i) ?? find(/salaire|revenu/i) ?? null;
  if (tx.isWithdrawal) return find(/esp[èe]ce|cash|retrait/i) ?? find(/transfert/i) ?? null;
  if (/paiement|achat/i.test(tx.name)) return find(/shopping|alimentation/i) ?? null;
  return find(/transfert/i) ?? null;
};
