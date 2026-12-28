// Source unique des opérateurs reconnus : expéditeurs SMS, libellés, couleurs.
//
// `senders` est une liste blanche comparée EXACTEMENT (casse, espaces et tirets
// ignorés). Une correspondance partielle laisserait passer « DUBAI » pour UBA ou
// « MTN-PROMO » pour MTN. Un expéditeur légitime manquant s'ajoute ici.
export const OPERATORS = {
  // ── Mobile Money ──
  mtn:      { label: 'MTN MoMo',         abbr: 'MTN', color: '#FFCC00', textColor: '#000000', senders: ['MTN', 'MoMo', 'MTNMoMo', 'MTNMoney'] },
  moov:     { label: 'Moov Money',       abbr: 'MOV', color: '#0070B8', senders: ['Moov', 'MoovMoney', 'Flooz'] },
  celtiis:  { label: 'Celtiis Cash',     abbr: 'CEL', color: '#E30613', senders: ['Celtiis', 'CeltiisC', 'CeltiisCash', 'Glo'] },

  // ── Banques ──
  ecobank:  { bank: true, label: 'Ecobank',           abbr: 'ECO', color: '#006633', senders: ['Ecobank', 'ECOBNK'] },
  boa:      { bank: true, label: 'BOA Bénin',         abbr: 'BOA', color: '#003087', senders: ['BOA', 'BOABENIN', 'BOADSL', 'BOABN'] },
  uba:      { bank: true, label: 'UBA',               abbr: 'UBA', color: '#CC0000', senders: ['UBA', 'UBABENIN', 'UBABN'] },
  nsia:     { bank: true, label: 'NSIA Banque',       abbr: 'NSI', color: '#004B87', senders: ['NSIA', 'NSIABANQUE', 'NSIABNQ'] },
  orabank:  { bank: true, label: 'Orabank',           abbr: 'ORA', color: '#B84A00', senders: ['ORABANK', 'ORBNK'] },
  atlantic: { bank: true, label: 'Atlantic Bank',     abbr: 'ATL', color: '#003366', senders: ['ATLANTIC', 'ABB', 'ATLBANK'] },
  bsic:     { bank: true, label: 'BSIC',              abbr: 'BSI', color: '#006DB7', senders: ['BSIC', 'BSICBENIN', 'BSICBJ'] },
  coris:    { bank: true, label: 'Coris Bank',        abbr: 'COR', color: '#8B0000', senders: ['CORIS', 'CORISBANK', 'CORISBK'] },
  gtbank:   { bank: true, label: 'GTBank',            abbr: 'GTB', color: '#B84A00', senders: ['GTBANK', 'GTB'] },
  access:   { bank: true, label: 'Access Bank',       abbr: 'ACC', color: '#A85100', senders: ['ACCESS', 'ACCESSBANK', 'ACCESSBNK', 'DIAMOND', 'DIAMONDBNK'] },
  bhbf:     { bank: true, label: 'BHBF',              abbr: 'BHB', color: '#1A5276', senders: ['BHBF', 'BHBFBENIN'] },
  brs:      { bank: true, label: 'BRS',               abbr: 'BRS', color: '#1B7A43', senders: ['BRS', 'BRSBENIN'] },
  bgd:      { bank: true, label: 'BGD',               abbr: 'BGD', color: '#2471A3', senders: ['BGD', 'BGDBENIN'] },
  cbi:      { bank: true, label: 'CBI',               abbr: 'CBI', color: '#6C3483', senders: ['CBI', 'CBIBENIN'] },
  batl:     { bank: true, label: 'Banque Atlantique', abbr: 'BAT', color: '#17202A', senders: ['BATL', 'BANQUEATLANTIQUE', 'BATLANTIQUE'] },
};

// Même règle dans modules/sms-reader (SmsReaderModule.kt)
const normalizeSender = (s) => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

const SENDER_TO_OPERATOR = new Map(
  Object.entries(OPERATORS).flatMap(([op, { senders }]) =>
    senders.map((s) => [normalizeSender(s), op]),
  ),
);

/** Expéditeurs reconnus, normalisés : seuls leurs messages sont demandés au téléphone. */
export const KNOWN_SENDERS = [...SENDER_TO_OPERATOR.keys()];

/** Opérateur correspondant à l'expéditeur d'un SMS, ou null s'il est inconnu. */
export const detectOperator = (address) =>
  SENDER_TO_OPERATOR.get(normalizeSender(address)) ?? null;
