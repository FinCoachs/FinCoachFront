import { LEGAL_NOTICE_URL, PRIVACY_URL, TERMS_URL } from '../config';

export type LegalPage = { label: string; url: string };

const published = (page: LegalPage) => !!page.url;

/** Textes à accepter à l'inscription, s'ils sont publiés (voir src/config.ts). */
export const LEGAL_PAGES = [
  { label: 'conditions d’utilisation', url: TERMS_URL },
  { label: 'politique de confidentialité', url: PRIVACY_URL },
].filter(published);

/** Tout ce qui peut se lire dans Confidentialité et données. */
export const LEGAL_TEXTS = [
  ...LEGAL_PAGES,
  ...[{ label: 'mentions légales', url: LEGAL_NOTICE_URL }].filter(published),
];

/** Destinataire des données du coach. À changer en même temps que `default` dans config/ai.php du serveur. */
export const AI_PROVIDER = 'À Google, dont l’IA Gemini fait fonctionner le coach.';
