import type { Page, Route } from '@playwright/test';
import type {
  ApiAccount,
  ApiAlert,
  ApiCategory,
  ApiConversation,
  ApiDevice,
  ApiRecommendation,
  ApiTransaction,
  ApiUser,
} from '../src/services/resources';

export const PASSWORD = 'motdepasse';
/** Code reçu par e-mail. */
export const CODE = '482915';
/** Adresse qui appartient à un autre compte. */
export const TAKEN_EMAIL = 'pris@test.dev';
/** Horloge du navigateur : les écrans dépendent du mois en cours. */
export const NOW = new Date('2026-06-15T10:00:00+01:00');
const TOKEN = 'jeton-de-test';

const account = (id: string, libelle: string, solde: number): ApiAccount => ({
  id,
  libelle,
  solde,
  numero: `NUM-${id}-0001`,
});
const category = (id: string, libelle: string, plafond: number | null): ApiCategory => ({
  id,
  libelle,
  plafond,
});

const createState = () => {
  const accounts = [account('a-mtn', 'MTN MoMo', 85_000), account('a-boa', 'BOA Bénin', 240_000)];
  const categories = [
    category('c-food', 'Alimentation', 50_000),
    category('c-bus', 'Transport', 20_000),
    category('c-pay', 'Salaire', null),
  ];
  const tx = (
    id: string,
    date: string,
    type: ApiTransaction['type'],
    montant: number,
    description: string,
    categorie: number,
    compte: number,
  ): ApiTransaction => ({
    id,
    date,
    type,
    montant,
    description,
    categorie: categories[categorie],
    compte: accounts[compte],
  });

  return {
    user: { id: 'u-1', name: 'Awa Test', email: 'awa@test.dev', profil: '{}' } as ApiUser,
    accounts,
    categories,
    transactions: [
      tx('t-1', '2026-06-15', 'depense', 12_000, 'Marché Dantokpa', 0, 0),
      tx('t-2', '2026-06-14', 'depense', 19_000, 'Zem du mois', 1, 0),
      tx('t-3', '2026-06-02', 'revenu', 150_000, 'Virement employeur', 2, 1),
      tx('t-4', '2026-05-06', 'depense', 8_000, 'Vieille course', 0, 0),
    ],
    alerts: [
      {
        id: 'n-1',
        type: 'alerte',
        message: 'Budget « Transport » à 95%. Il reste 1 000 FCFA.',
        lue: false,
        date: '2026-06-15',
        created_at: '2026-06-15T06:00:00Z',
        categorie_id: 'c-bus',
      },
      {
        id: 'n-2',
        type: 'alerte',
        message: 'Budget « Ancienne catégorie » dépassé ! Vous avez dépensé 12 000 FCFA sur 10 000 FCFA.',
        lue: true,
        date: '2026-05-20',
        created_at: '2026-05-20T10:00:00Z',
        categorie_id: 'c-disparue',
      },
    ] as ApiAlert[],
    recommendations: [
      {
        categorie: 'Alertes',
        label: 'Budget',
        icon: 'alert-circle-outline',
        iconLib: 'ionicons',
        texte: 'Votre budget transport est presque atteint.',
        temps: "Aujourd'hui",
      },
      {
        categorie: 'Épargne',
        label: 'Épargne',
        icon: 'piggy-bank-outline',
        iconLib: 'community',
        texte: 'Mettez 10 000 FCFA de côté.',
        temps: 'Cette semaine',
      },
    ] as ApiRecommendation[],
    conversations: [
      { id: 'v-1', title: 'Épargner pour un projet', updated_at: '2026-06-14T09:00:00Z' },
    ] as ApiConversation[],
    /** Contenu brut des rapports de plantage envoyés. */
    crashReports: [] as string[],
    /** Pannes à simuler. */
    down: false,
    /** Une seule route en panne : « GET /transactions ». */
    failing: '',
    /** Serveur actuel, sans les routes attendues par la refonte. */
    oldServer: false,
    sessionExpired: false,
    chatFails: false,
    password: PASSWORD,
    emailTaken: false,
    /** Nom d'un compte que le serveur n'arrive pas à créer. */
    refusedAccount: '',
    /** Même chose pour une catégorie. */
    refusedCategory: '',
    /** Appareils connectés, si le serveur sait les lister. */
    devices: null as ApiDevice[] | null,
    /** Compte supprimé par la personne. */
    deleted: false,
    /** Autorisations reçues : coach, sms. */
    consents: {} as Record<string, boolean>,
    /** Dernier profil financier reçu. */
    profile: null as Record<string, string | null> | null,
    /** Secondes d'attente imposées après trop d'essais. */
    loginBlockedFor: 0,
    /** Serveur qui vérifie les adresses avec un code. */
    asksEmailCode: false,
    /** Nouvelle adresse, active une fois son code saisi. */
    pendingEmail: '',
    codeTries: 3,
    codesSent: 0,
  };
};

const sse = (...events: object[]) =>
  [...events.map((e) => `data: ${JSON.stringify(e)}`), 'data: [DONE]', ''].join('\n\n');

/**
 * Faux backend FinCoach, propre à chaque test. Toute requête vers un autre
 * serveur est bloquée : un test ne peut pas toucher aux vraies données.
 */
export const mockApi = async (page: Page) => {
  const state = createState();
  let lastId = 0;
  const newId = () => `nouveau-${++lastId}`;

  const handle = async (route: Route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^\/api|\/$/g, '');
    if (path === '/1/envelope') {
      // Sentry
      state.crashReports.push(request.postData() ?? '');
      return route.fulfill({ json: {} });
    }
    const key = `${request.method()} ${path}`;
    const body = request.postDataJSON() ?? {};
    const json = (data: object, status = 200) => route.fulfill({ status, json: data });
    const ok = (data: unknown) => json({ success: true, data });

    if (state.down || state.failing === key) return json({ message: 'Service indisponible' }, 503);

    if (key === 'POST /login') {
      if (state.loginBlockedFor) {
        const headers = { 'retry-after': String(state.loginBlockedFor) };
        return route.fulfill({ status: 429, headers, json: { message: 'Too Many Attempts.' } });
      }
      return body.password === state.password
        ? json({ token: TOKEN, user: state.user })
        : json({ message: 'Identifiants incorrects.', errors: { email: ['Identifiants incorrects.'] } }, 422);
    }
    if (key.startsWith('POST /forgot-password/') && state.oldServer) return json({ message: '' }, 404);
    if (key === 'POST /forgot-password/code') {
      state.codesSent += 1;
      return json({ success: true });
    }
    if (key === 'POST /forgot-password/verifier') {
      if (body.code === CODE) return json({ token: 'jeton-reset' });
      return json({ message: '', errors: { code: ['Code incorrect.'] }, essais_restants: 2 }, 422);
    }
    if (key === 'POST /reset-password') {
      state.password = body.password;
      return json({ message: 'ok' });
    }
    if (key === 'POST /register') {
      if (state.emailTaken) {
        return json({ message: 'Adresse déjà utilisée', errors: { email: ['Adresse déjà utilisée'] } }, 422);
      }
      state.user = { ...state.user, name: body.name, email: body.email, profil: null };
      if (state.asksEmailCode) state.user.email_verifie = false;
      return json({ token: TOKEN, user: state.user }, 201);
    }
    if (state.sessionExpired || request.headers().authorization !== `Bearer ${TOKEN}`) {
      return json({ message: 'Unauthenticated.' }, 401);
    }

    const operationOf = (fields: typeof body): Omit<ApiTransaction, 'id'> => ({
      date: fields.date,
      type: fields.type,
      montant: fields.montant,
      description: fields.description,
      frais: fields.frais,
      categorie: state.categories.find((c) => c.id === fields.categorie_id),
      compte: state.accounts.find((a) => a.id === fields.compte_id),
      compte_destination: state.accounts.find((a) => a.id === fields.compte_destination_id),
    });

    // Routes attendues par la refonte : absentes tant que `devices` est vide
    if (path.startsWith('/user/appareils')) {
      if (!state.devices) return json({ message: '' }, 404);
      if (request.method() === 'GET') return ok(state.devices);
      const gone = path.split('/')[3];
      state.devices = state.devices.filter((d) => (gone ? d.id !== gone : d.actuel));
      return json({ success: true });
    }

    const [, resource, id] =
      path.match(/^\/(comptes|budgets|transactions|chat\/conversations)\/([^/]+)$/) ?? [];
    if (request.method() === 'DELETE' && id) {
      const without = <T extends { id: string }>(list: T[]) => list.filter((item) => item.id !== id);
      if (resource === 'comptes') state.accounts = without(state.accounts);
      if (resource === 'transactions') state.transactions = without(state.transactions);
      if (resource === 'chat/conversations') state.conversations = without(state.conversations);
      if (resource === 'budgets') {
        state.categories = without(state.categories);
        state.transactions = state.transactions.filter((t) => t.categorie?.id !== id);
      }
      return json({ success: true });
    }
    if (request.method() === 'PUT' && resource === 'transactions' && !state.oldServer) {
      const edited = state.transactions.find((t) => t.id === id);
      if (!edited) return json({ message: 'Opération introuvable' }, 404);
      return ok(Object.assign(edited, operationOf(body)));
    }
    const [, movedId] = key.match(/^POST \/budgets\/([^/]+)\/reclasser$/) ?? [];
    if (movedId && !state.oldServer) {
      const target = state.categories.find((c) => c.id === body.vers);
      if (!target) return json({ message: 'Catégorie introuvable' }, 404);
      state.transactions.filter((t) => t.categorie?.id === movedId).forEach((t) => (t.categorie = target));
      return json({ success: true });
    }
    if (request.method() === 'PUT' && resource === 'budgets') {
      Object.assign(state.categories.find((c) => c.id === id) ?? {}, body);
      return json({ success: true });
    }

    switch (key) {
      case 'GET /user':
        return ok(state.user);
      case 'PATCH /user':
        Object.assign(state.user, body);
        return ok(state.user);
      case 'POST /user/email':
        if (body.password !== state.password) {
          return json({ message: 'Refusé', errors: { password: ['Mot de passe incorrect.'] } }, 422);
        }
        if (body.email === TAKEN_EMAIL) {
          return json({ message: 'Refusé', errors: { email: ['Adresse déjà utilisée.'] } }, 422);
        }
        state.pendingEmail = body.email;
        state.codesSent += 1;
        return json({ success: true });
      case 'POST /user/email/code':
        state.codesSent += 1;
        state.codeTries = 3;
        return json({ success: true });
      case 'POST /user/email/verifier':
        if (body.code !== CODE) {
          state.codeTries -= 1;
          const refusal = { errors: { code: ['Code incorrect.'] }, essais_restants: state.codeTries };
          return json({ message: 'Code incorrect.', ...refusal }, 422);
        }
        state.user.email_verifie = true;
        state.user.email = state.pendingEmail || state.user.email;
        state.pendingEmail = '';
        return ok(state.user);
      case 'PATCH /user/password':
        if (state.user.a_mot_de_passe !== false && body.current_password !== state.password) {
          return json({ success: false, message: 'Mot de passe actuel incorrect.' }, 422);
        }
        state.password = body.password;
        if (state.user.a_mot_de_passe === false) state.user.a_mot_de_passe = true;
        return json({ success: true });
      case 'POST /user/password/verifier':
        return body.password === state.password
          ? json({ success: true })
          : json({ message: 'Refusé', errors: { password: ['Mot de passe incorrect.'] } }, 422);
      case 'DELETE /user':
        if (body.password !== state.password) {
          return json({ message: '', errors: { password: ['Mot de passe incorrect.'] } }, 422);
        }
        state.deleted = true;
        state.sessionExpired = true;
        return json({ success: true });
      case 'POST /user/consentements':
        state.consents[body.type] = body.accorde;
        return json({ success: true });
      case 'PATCH /user/profil':
        state.profile = body.profil && JSON.parse(body.profil);
        state.user.profil = body.profil;
        return json({ success: true });
      case 'POST /logout':
        return json({});
      case 'GET /comptes':
        return ok(state.accounts);
      case 'GET /budgets/categories':
        return ok(state.categories);
      case 'GET /transactions':
        return ok(state.transactions);
      case 'GET /alertes':
        return ok(state.alerts);
      case 'GET /recommandations':
        return ok(state.recommendations);
      case 'GET /chat/conversations':
        return ok(state.conversations);
      case 'GET /chat/conversations/v-1/messages':
        return ok([
          { role: 'user', content: 'Bonjour' },
          { role: 'assistant', content: 'Bonjour Awa, que puis-je faire ?' },
        ]);
      case 'POST /alertes/lire':
        state.alerts.forEach((a) => {
          a.lue = true;
        });
        return json({});
      case 'POST /comptes': {
        if (body.libelle === state.refusedAccount) return json({ message: 'Erreur' }, 500);
        const created = {
          id: newId(),
          libelle: body.libelle,
          numero: body.numero,
          solde: body.solde_initial,
        };
        state.accounts.push(created);
        return ok(created);
      }
      case 'POST /budgets': {
        if (body.libelle === state.refusedCategory) return json({ message: 'Erreur' }, 500);
        const created = { id: newId(), libelle: body.libelle, plafond: body.plafond };
        state.categories.push(created);
        return ok(created);
      }
      case 'POST /transactions': {
        if (!['depense', 'revenu'].includes(body.type) && state.oldServer) {
          return json({ message: 'Type invalide', errors: { type: ['Le type est invalide'] } }, 422);
        }
        const created: ApiTransaction = { id: newId(), ...operationOf(body) };
        state.transactions.unshift(created);
        return ok(created);
      }
      case 'POST /chat/messages':
        if (state.chatFails) return json({ message: 'Erreur' }, 500);
        return route.fulfill({
          contentType: 'text/event-stream',
          body: sse(
            { type: 'stream_start', conversation_id: 'v-2' },
            { type: 'text_delta', delta: 'Votre solde est ' },
            { type: 'text_delta', delta: 'de 325 000 FCFA.' },
          ),
        });
      default:
        return json({ message: `Route inconnue : ${key}` }, 404);
    }
  };

  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.abort(),
  );
  await page.route('**/api/**', handle);
  return state;
};
