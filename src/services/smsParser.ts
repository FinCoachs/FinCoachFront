import { OPERATORS, detectOperator } from '../constants/operators';
import { TX_TYPE } from '../constants/transactions';
import type { TxType } from '../constants/transactions';
import type { SmsTransaction } from '../types';
import { parseAmount } from '../utils/amount';
import type { SmsMessage } from '../../modules/sms-reader';

/** `dedupKey` est destiné à être haché immédiatement (voir smsReader). */
export type ParsedSms = Omit<SmsTransaction, 'hash'> & { dedupKey: string };

// ── Fragments communs ────────────────────────────────────────────────────────

// FCFA | F CFA | F.CFA | XOF | CFA
const CFA = '(?:F(?:\\.?|\\s+)CFA|FCFA|XOF|CFA(?!\\w))';

// « 5 000 », « 5.000 », « 5,000.00 » ou « 5000,00 »
const AMT = '(\\d{1,3}(?:[\\s.,]\\d{3})+(?:[.,]\\d{1,2})?(?!\\d)|\\d+(?:[.,]\\d{1,2})?(?!\\d))';

const re = (tpl: string) => new RegExp(tpl.replace(/AMT/g, AMT).replace(/CFA/g, CFA), 'i');

const matchAmount = (body: string, patterns: RegExp[]) => {
  for (const pattern of patterns) {
    const amount = parseAmount(body.match(pattern)?.[1]);
    if (amount > 0) return amount;
  }
  return null;
};

// ── Mobile Money ─────────────────────────────────────────────────────────────

const MOMO_CREDIT = [
  re('vous\\s+avez\\s+re[çc]u\\s+AMT\\s*CFA'),
  re('(?:d[ée]p[ôo]t|cr[ée]dit[ée]?)\\s+(?:de\\s+)?AMT\\s*CFA'),
  re('AMT\\s*CFA\\s+(?:re[çc]u|cr[ée]dit[ée]?|d[ée]pos[ée])'),
  re('votre\\s+compte\\s+(?:\\S+\\s+)?a\\s+(?:[ée]t[ée]\\s+)?cr[ée]dit[ée]?\\s+de\\s+AMT'),
  re('received\\s+AMT\\s*CFA'),
  re('credit\\s+(?:of\\s+)?AMT\\s*CFA'),
  re('d[ée]p[ôo]t\\s+effectu[ée]\\s+AMT\\s*CFA'),
];

const MOMO_DEBIT = [
  re('(?:transfert|envoi|paiement|retrait)\\s+de\\s+AMT\\s*CFA'),
  re('vous\\s+avez\\s+(?:envoy[ée]|transf[ée]r[ée]|pay[ée]|retir[ée])\\s+AMT\\s*CFA'),
  re('AMT\\s*CFA\\s+(?:envoy[ée]|transf[ée]r[ée]|pay[ée]|retir[ée]|d[ée]bit[ée])'),
  re('montant\\s*:\\s*AMT\\s*CFA'),
  re('(?:sent|paid)\\s+AMT\\s*CFA'),
  re('payment\\s+(?:of\\s+)?AMT\\s*CFA'),
  re('withdrawal\\s+(?:of\\s+)?AMT\\s*CFA'),
  re('frais\\s+de\\s+transaction\\s*:\\s*AMT\\s*CFA'),
];

// ── Banques ──────────────────────────────────────────────────────────────────

const BANK_CREDIT = [
  re('cr[ée]dit[ée]?\\s+(?:de\\s+)?AMT\\s*CFA'),
  re('virement\\s+(?:re[çc]u|entrant|de|cr[ée]dit)[^\\d]*AMT\\s*CFA'),
  re('AMT\\s*CFA\\s+(?:cr[ée]dit[ée]?|re[çc]u|vers[ée])'),
  re('montant\\s+cr[ée]dit[ée]?\\s*[:\\-]?\\s*AMT\\s*CFA'),
  re('credited\\s+with\\s+AMT\\s*CFA'),
  re('credit\\s+(?:of\\s+)?AMT\\s*CFA'),
  re('(?:received|incoming)\\s+AMT\\s*CFA'),
  re('(?:salaire|remboursement|subvention)\\s+(?:de\\s+)?AMT\\s*CFA'),
];

const BANK_DEBIT = [
  re('d[ée]bit[ée]?\\s+(?:de\\s+)?AMT\\s*CFA'),
  re('AMT\\s*CFA\\s+(?:d[ée]bit[ée]?|pr[ée]lev[ée]?|retir[ée])'),
  re('retrait\\s+(?:(?:GAB|ATM|DAB|esp[èe]ces?)\\s+)?(?:de\\s+)?AMT\\s*CFA'),
  re('(?:achat|paiement)\\b.{0,35}?AMT\\s*CFA'),
  re('montant\\s+d[ée]bit[ée]?\\s*[:\\-]?\\s*AMT\\s*CFA'),
  re('debited\\s+with\\s+AMT\\s*CFA'),
  re('debit\\s+(?:of\\s+)?AMT\\s*CFA'),
  re('withdrawal\\s+(?:of\\s+)?AMT\\s*CFA'),
  re('(?:frais|commission|p[ée]nalit[ée]).{0,25}?AMT\\s*CFA'),
];

// ── Champs annexes ───────────────────────────────────────────────────────────

const BALANCE_RE = re(
  '(?:nouveau\\s+)?(?:solde|balance)\\s*' +
  '(?:(?:MoMo|Moov|Celtiis|Mobile Money|disponible|actuel|courant|apr[eè]s\\s+op[ée]ration)\\s*)?' +
  '(?:est\\s+de\\s+)?[:\\-]?\\s*AMT\\s*CFA',
);

// Le mot-clé doit être un mot entier (« paid 50000 » n'est pas « ID 50000 »),
// suivi de « : » ou « # », et la référence doit contenir au moins un chiffre.
const REF_RE =
  /\b(?:r[ée]f(?:[ée]rence)?|id)\b\.?\s*(?:n[o°]\.?\s*)?[:#]\s*(?=[A-Z-]*\d)([A-Z0-9][A-Z0-9-]{3,24})/i;

// Qui a envoyé ou reçu. Le lookbehind évite le « a » final de FCFA.
const COUNTERPART_RE =
  /(?<![a-zA-Z])(?:de|from|[àa]|vers|to|chez|au|par)\s+(\+?[\d]{8,15}|[A-ZÀÂÉÈÊÎÔÙÛÇ][a-zA-ZÀ-ÿ\s&'.-]{2,35}?)(?=\s*[.,]|\s+(?:votre|nouveau|solde|fin|ref|réf|via|le\s+\d|\d{2}[/-])|$)/i;

const REASON_RE =
  /(?:motif|objet|nature|libell[ée])\s*[:-]\s*([A-ZÀÂÉÈÊÎÔÙÛÇ][A-ZÀ-ÿa-z\s/-]{2,50}?)(?=\.|,|$|\s+(?:nouveau|solde|r[ée]f|N°|\d))/i;

const CARD_RE = /\*{2,4}(\d{4})\b/;

// Codes à usage unique : ces SMS citent un montant sans qu'aucune opération ait eu lieu.
const OTP_RE =
  /\b(?:otp|one[- ]time|mot de passe|code\s+(?:secret|de\s+(?:confirmation|validation|v[ée]rification|s[ée]curit[ée]))|code\s*(?:est\s*)?:?\s*\d{4,8})\b/i;

const isWithdrawal = (body: string) => /retrait|withdrawal|\b(?:GAB|ATM|DAB)\b/i.test(body);

const describeOperation = (body: string, isBank: boolean, type: TxType) => {
  if (isWithdrawal(body))                                 return 'Retrait';
  if (isBank && /salaire|\bpaie\b|salary/i.test(body))    return 'Salaire';
  if (/remboursement|refund/i.test(body))                 return 'Remboursement';
  if (isBank && /virement/i.test(body))                   return 'Virement';
  if (/paiement|achat|payment|purchase/i.test(body))      return 'Paiement';
  if (/frais|\bfee|commission/i.test(body))               return 'Frais';
  if (type === TX_TYPE.INCOME)                            return 'Réception';
  return isBank ? 'Paiement' : 'Transfert';
};

export const MAX_DESCRIPTION = 80;

/**
 * Le contenu d'un SMS n'est pas fiable (l'expéditeur se falsifie) et la
 * description est lue ensuite par le coach IA : on ne garde que des caractères
 * de texte courant, sur une seule ligne et une longueur limitée.
 */
export const sanitizeDescription = (text: string) =>
  text
    .replace(/[^\p{L}\p{N}\s.,'&+*/–-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_DESCRIPTION)
    .trim();

// ── Parseur ──────────────────────────────────────────────────────────────────

/**
 * Transforme un SMS en transaction, ou renvoie null s'il ne décrit pas une
 * opération d'un expéditeur reconnu. Le corps du SMS n'est jamais conservé.
 */
export const parseSms = (sms: SmsMessage): ParsedSms | null => {
  const operator = detectOperator(sms.address);
  if (!operator) return null;

  const body = sms.body.replace(/\s+/g, ' ').trim();
  if (!body || OTP_RE.test(body)) return null;

  const { label, bank: isBank = false } = OPERATORS[operator];

  let type: TxType = TX_TYPE.INCOME;
  let montant = matchAmount(body, isBank ? BANK_CREDIT : MOMO_CREDIT);
  if (!montant) {
    type    = TX_TYPE.EXPENSE;
    montant = matchAmount(body, isBank ? BANK_DEBIT : MOMO_DEBIT);
  }
  if (!montant) return null;

  const balanceMatch = body.match(BALANCE_RE);
  const ref          = body.match(REF_RE)?.[1]?.toUpperCase() ?? null;
  const counterpart  = body.match(COUNTERPART_RE)?.[1]?.trim();
  const reason       = isBank ? body.match(REASON_RE)?.[1]?.trim() : null;
  const card         = isBank ? body.match(CARD_RE)?.[1] : null;
  const detail       = counterpart || reason || describeOperation(body, isBank, type);

  return {
    type,
    montant,
    operator,
    source:       label,
    name:         sanitizeDescription(`${label}${card ? ` ****${card}` : ''} – ${detail}`),
    isWithdrawal: type === TX_TYPE.EXPENSE && isWithdrawal(body),
    date:         new Date(sms.date),
    balance:      balanceMatch ? parseAmount(balanceMatch[1]) : null,
    // La référence identifie l'opération même si l'opérateur renvoie le SMS.
    dedupKey: ref
      ? [operator, 'ref', ref, type, montant].join('|')
      : [operator, sms.date, type, montant, body].join('|'),
  };
};
