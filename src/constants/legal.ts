import { PRIVACY_URL, TERMS_URL } from '../config';

export type LegalPage = { label: string; url: string };

/** Textes légaux publiés (voir src/config.ts). */
export const LEGAL_PAGES = [
  { label: 'conditions d’utilisation', url: TERMS_URL },
  { label: 'politique de confidentialité', url: PRIVACY_URL },
].filter((page): page is LegalPage => !!page.url);
