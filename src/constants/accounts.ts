export const ACCOUNT_KIND = { MOMO: 'Mobile Money', CASH: 'Espèces', BANK: 'Banque' };

/** Types de compte de l'API. */
export type AccountType = 'mobile_money' | 'banque' | 'especes';

export const KIND_OF_TYPE: Record<AccountType, string> = {
  mobile_money: ACCOUNT_KIND.MOMO,
  banque: ACCOUNT_KIND.BANK,
  especes: ACCOUNT_KIND.CASH,
};

export const detectAccountKind = (name: string) => {
  if (/momo|mtn|moov|wave|flooz|celtiis/i.test(name)) return ACCOUNT_KIND.MOMO;
  if (/esp[èe]ce|cash|liquid/i.test(name)) return ACCOUNT_KIND.CASH;
  return ACCOUNT_KIND.BANK;
};
