export const ACCOUNT_KIND = { MOMO: 'Mobile Money', CASH: 'Espèces', BANK: 'Banque' };

export const detectAccountKind = (name: string) => {
  if (/momo|mtn|moov|wave|flooz|celtiis/i.test(name)) return ACCOUNT_KIND.MOMO;
  if (/esp[èe]ce|cash|liquid/i.test(name)) return ACCOUNT_KIND.CASH;
  return ACCOUNT_KIND.BANK;
};
