import type { Tint } from './theme';

type OperatorInfo = {
  label: string;
  abbr: string;
  color: string;
  textColor?: string;
  /** Teinte et initiales de la pastille. */
  tint: Tint;
  bank?: boolean;
  senders: string[];
};

// Garde les identifiants comme type (Operator) tout en vérifiant chaque fiche
const defineOperators = <K extends string>(operators: Record<K, OperatorInfo>) => operators;

// Source unique des opérateurs reconnus : expéditeurs SMS, libellés, couleurs.
//
// `senders` est une liste blanche comparée EXACTEMENT (casse, espaces et tirets
// ignorés). Une correspondance partielle laisserait passer « DUBAI » pour UBA ou
// « MTN-PROMO » pour MTN. Un expéditeur légitime manquant s'ajoute ici.
export const OPERATORS = defineOperators({
  // ── Mobile Money ──
  mtn: {
    label: 'MTN MoMo',
    tint: 'jaune',
    abbr: 'MTN',
    color: '#FFCC00',
    textColor: '#000000',
    senders: ['MTN', 'MoMo', 'MTNMoMo', 'MTNMoney'],
  },
  moov: {
    label: 'Moov Money',
    tint: 'bleu',
    abbr: 'MOV',
    color: '#0070B8',
    senders: ['Moov', 'MoovMoney', 'Flooz'],
  },
  celtiis: {
    label: 'Celtiis Cash',
    tint: 'sarcelle',
    abbr: 'CEL',
    color: '#E30613',
    senders: ['Celtiis', 'CeltiisC', 'CeltiisCash', 'Glo'],
  },

  // ── Banques ──
  ecobank: {
    bank: true,
    label: 'Ecobank',
    tint: 'ciel',
    abbr: 'ECO',
    color: '#006633',
    senders: ['Ecobank', 'ECOBNK'],
  },
  boa: {
    bank: true,
    label: 'BOA Bénin',
    tint: 'vert',
    abbr: 'BOA',
    color: '#003087',
    senders: ['BOA', 'BOABENIN', 'BOADSL', 'BOABN'],
  },
  uba: {
    bank: true,
    label: 'UBA',
    tint: 'corail',
    abbr: 'UBA',
    color: '#CC0000',
    senders: ['UBA', 'UBABENIN', 'UBABN'],
  },
  nsia: {
    bank: true,
    label: 'NSIA Banque',
    tint: 'ambre',
    abbr: 'NSI',
    color: '#004B87',
    senders: ['NSIA', 'NSIABANQUE', 'NSIABNQ'],
  },
  orabank: {
    bank: true,
    label: 'Orabank',
    tint: 'peche',
    abbr: 'ORA',
    color: '#B84A00',
    senders: ['ORABANK', 'ORBNK'],
  },
  atlantic: {
    bank: true,
    label: 'Atlantic Bank',
    tint: 'mauve',
    abbr: 'ATL',
    color: '#003366',
    senders: ['ATLANTIC', 'ABB', 'ATLBANK'],
  },
  bsic: {
    bank: true,
    label: 'BSIC',
    tint: 'bleu',
    abbr: 'BSI',
    color: '#006DB7',
    senders: ['BSIC', 'BSICBENIN', 'BSICBJ'],
  },
  coris: {
    bank: true,
    label: 'Coris Bank',
    tint: 'rose',
    abbr: 'COR',
    color: '#8B0000',
    senders: ['CORIS', 'CORISBANK', 'CORISBK'],
  },
  gtbank: {
    bank: true,
    label: 'GTBank',
    tint: 'peche',
    abbr: 'GTB',
    color: '#B84A00',
    senders: ['GTBANK', 'GTB'],
  },
  access: {
    bank: true,
    label: 'Access Bank',
    tint: 'ambre',
    abbr: 'ACC',
    color: '#A85100',
    senders: ['ACCESS', 'ACCESSBANK', 'ACCESSBNK', 'DIAMOND', 'DIAMONDBNK'],
  },
  bhbf: {
    bank: true,
    label: 'BHBF',
    tint: 'sarcelle',
    abbr: 'BHB',
    color: '#1A5276',
    senders: ['BHBF', 'BHBFBENIN'],
  },
  brs: {
    bank: true,
    label: 'BRS',
    tint: 'sauge',
    abbr: 'BRS',
    color: '#1B7A43',
    senders: ['BRS', 'BRSBENIN'],
  },
  bgd: {
    bank: true,
    label: 'BGD',
    tint: 'ciel',
    abbr: 'BGD',
    color: '#2471A3',
    senders: ['BGD', 'BGDBENIN'],
  },
  cbi: {
    bank: true,
    label: 'CBI',
    tint: 'mauve',
    abbr: 'CBI',
    color: '#6C3483',
    senders: ['CBI', 'CBIBENIN'],
  },
  batl: {
    bank: true,
    label: 'Banque Atlantique',
    tint: 'rose',
    abbr: 'BAT',
    color: '#17202A',
    senders: ['BATL', 'BANQUEATLANTIQUE', 'BATLANTIQUE'],
  },
});

export type Operator = keyof typeof OPERATORS;

// Même règle dans modules/sms-reader (SmsReaderModule.kt)
const normalizeSender = (s: string | null | undefined) => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

const SENDER_TO_OPERATOR = new Map(
  (Object.keys(OPERATORS) as Operator[]).flatMap((op) =>
    OPERATORS[op].senders.map((s): [string, Operator] => [normalizeSender(s), op]),
  ),
);

/** Expéditeurs reconnus, normalisés : seuls leurs messages sont demandés au téléphone. */
export const KNOWN_SENDERS = [...SENDER_TO_OPERATOR.keys()];

/** Opérateur correspondant à l'expéditeur d'un SMS, ou null s'il est inconnu. */
export const detectOperator = (address: string | null | undefined) =>
  SENDER_TO_OPERATOR.get(normalizeSender(address)) ?? null;

/** « MTN MoMo » → « MT ». */
export const initialsOf = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f\s'’.-]/g, '')
    .slice(0, 2)
    .toUpperCase();

const CASH_TINT: Tint = 'sauge';
const OTHER_TINT: Tint = 'mauve';

/** Opérateur d'un compte d'après le début de son nom : « BOA épargne » → BOA. */
export const operatorOfAccount = (name: string) => {
  const [first = '', second = ''] = name.trim().split(/\s+/);
  return detectOperator(first + second) ?? detectOperator(first);
};

/** Teinte d'un compte : celle de son opérateur s'il est reconnu. */
export const accountTint = (name: string): Tint => {
  const operator = operatorOfAccount(name);
  if (operator) return OPERATORS[operator].tint;
  return /esp[èe]ce|cash|liquid|caisse/i.test(name) ? CASH_TINT : OTHER_TINT;
};
