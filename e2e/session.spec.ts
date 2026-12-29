import type { Page } from '@playwright/test';
import { button, expect, signIn, submitLogin, test, text } from './fixtures';
import { CODE, PASSWORD } from './mockApi';

/** Nom exact : « Tout passer » contient aussi « passer ». */
const skip = (app: Page) => app.getByRole('button', { name: 'Passer', exact: true }).click();

/** Crée un compte, jusqu'à la première question du profil. */
const startOnboarding = async (app: Page) => {
  await button(app, 'Créer un compte').click();
  await app.getByLabel('Nom complet').fill('Awa Test');
  await app.getByLabel('E-mail').fill('awa@test.dev');
  await app.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
  await button(app, 'Créer mon compte').click();
  await expect(text(app, 'Étape 1 sur 6')).toBeVisible();
};

test('inscription : erreurs, puis premiers pas, puis tableau de bord', async ({ app, api }) => {
  await button(app, 'Créer un compte').click();
  await button(app, 'Créer mon compte').click();
  await expect(text(app, 'Indiquez votre nom complet.')).toBeVisible();

  await app.getByLabel('Nom complet').fill('Awa Test');
  await app.getByLabel('E-mail').fill('awa@test.dev');
  await app.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
  await button(app, 'Créer mon compte').click();

  // Un choix fait avancer tout seul ; la flèche revient à la question d'avant
  await expect(text(app, 'Étape 1 sur 6')).toBeVisible();
  await app.getByRole('radio', { name: 'Autre' }).click();
  await app.getByLabel('Précisez votre situation').fill('Couturière à domicile');
  await button(app, 'Continuer').click();
  await app.getByRole('radio', { name: /^50.000 à 150.000.FCFA/ }).click();
  await expect(text(app, 'Objectif principal')).toBeVisible();
  await button(app, 'Retour').click();
  await expect(text(app, 'Revenu mensuel')).toBeVisible();
  await skip(app);
  await app.getByRole('radio', { name: 'Épargner' }).click();
  await app.getByRole('radio', { name: 'Avec enfants' }).click();
  await expect(text(app, 'Vos comptes')).toBeVisible();
  await button(app, 'Tout passer').click();

  await expect(text(app, 'Bonjour, Awa')).toBeVisible();
  expect(api.profile).toEqual({
    status: 'Couturière à domicile',
    income: null,
    goal: 'save',
    household: 'family',
  });
  expect(api.categories.map((c) => c.libelle)).toContain('Aide reçue');
});

test('comptes de départ : solde oublié, création partielle, puis nouvel essai', async ({ app, api }) => {
  api.accounts = [];
  await startOnboarding(app);
  for (let i = 0; i < 4; i++) {
    await expect(text(app, `Étape ${i + 1} sur 6`)).toBeVisible();
    await skip(app);
  }
  await app.getByRole('checkbox', { name: 'Moov Money' }).click();
  await app.getByRole('checkbox', { name: 'Autre' }).click();
  await button(app, 'Continuer').click();
  await expect(text(app, 'Indiquez le solde, ou 0 si le compte est vide.')).toBeVisible();
  await app.getByLabel('Nom du compte').fill('Tontine');
  await app.getByLabel('Solde actuel, Moov Money').fill('23750');
  await app.getByLabel('Solde actuel, Tontine').fill('0');

  api.refusedAccount = 'Tontine';
  await button(app, 'Continuer').click();
  await expect(text(app, 'Tontine n’a pas pu être créé. Les autres comptes sont prêts.')).toBeVisible();
  await expect(app.getByRole('checkbox', { name: 'Moov Money, compte créé' })).toBeDisabled();
  api.refusedAccount = '';
  await button(app, 'Je ne connais pas mes soldes').click();
  await button(app, 'Terminer').click();

  await expect(text(app, 'Vos soldes de départ sont à 0.')).toBeVisible();
  expect(api.accounts.map((a) => [a.libelle, a.solde])).toEqual([
    ['Moov Money', 23_750],
    ['Tontine', 0],
  ]);
  expect(api.profile).toBeNull();
  await button(app, 'Corriger').click();
  await expect(text(app, 'Mes comptes')).toBeVisible();
});

test('catégories de départ : choix, ajout, puis reprise après une panne', async ({ app, api }) => {
  api.categories = [];
  await startOnboarding(app);
  for (let i = 0; i < 4; i++) {
    await expect(text(app, `Étape ${i + 1} sur 6`)).toBeVisible();
    await skip(app);
  }
  // Des comptes existent déjà : rien n'est à cocher pour continuer
  await button(app, 'Continuer').click();
  await expect(text(app, '11 sur 11')).toBeVisible();
  for (const name of ['Salaire', 'Vente et activité', 'Aide reçue', 'Autre revenu']) {
    await app.getByRole('checkbox', { name }).click();
  }
  await expect(text(app, 'Gardez au moins une catégorie de revenu.')).toBeVisible();
  await expect(button(app, 'Terminer')).toBeDisabled();
  await app.getByRole('checkbox', { name: 'Salaire' }).click();

  await button(app, 'Ajouter une catégorie').click();
  await app.getByLabel('Nom', { exact: true }).fill('transport');
  await app.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(text(app, /Une catégorie porte déjà ce nom/)).toBeVisible();
  await app.getByLabel('Nom', { exact: true }).fill('Tontine');
  await app.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(text(app, '12 sur 12')).toBeVisible();

  api.refusedCategory = 'Loisirs';
  await button(app, 'Terminer').click();
  await expect(text(app, /Vos choix sont conservés/)).toBeVisible();
  api.refusedCategory = '';
  await button(app, 'Terminer').click();
  await expect(text(app, 'Bonjour, Awa')).toBeVisible();
  const names = api.categories.map((c) => c.libelle);
  expect(names).toHaveLength(13);
  expect(new Set(names).size).toBe(13);
  expect(names).toContain('Tontine');
  expect(names).not.toContain('Aide reçue');
});

test('inscription : adresse déjà prise, puis sortie confirmée', async ({ app, api }) => {
  api.emailTaken = true;
  await button(app, 'Créer un compte').click();
  await app.getByLabel('Nom complet').fill('Awa Test');
  await app.getByLabel('E-mail').fill('awa@test.dev');
  await app.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
  await button(app, 'Créer mon compte').click();
  await expect(text(app, 'Cette adresse a déjà un compte.')).toBeVisible();

  await button(app, 'Retour').click();
  await expect(text(app, 'Quitter l’inscription ?')).toBeVisible();
  await app.getByRole('button', { name: 'Quitter', exact: true }).click();
  await expect(text(app, 'Votre argent, enfin sous contrôle.')).toBeVisible();
});

test('adresse à vérifier : code faux, renvoi, correction, puis profil', async ({ app, api }) => {
  api.asksEmailCode = true;
  await button(app, 'Créer un compte').click();
  await app.getByLabel('Nom complet').fill('Awa Test');
  await app.getByLabel('E-mail').fill('awa@test.dev');
  await app.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
  await button(app, 'Créer mon compte').click();
  await expect(text(app, 'Vérifiez votre e-mail')).toBeVisible();

  const code = app.getByLabel('Code à 6 chiffres');
  await code.fill('111111');
  await expect(text(app, /Il reste 2.essais/)).toBeVisible();
  await expect(app.getByRole('button', { name: 'Renvoyer le code' })).toHaveCount(0);
  await app.clock.fastForward(61_000);
  await button(app, 'Renvoyer le code').click();
  await expect(text(app, 'Code renvoyé.')).toBeVisible();

  await button(app, 'Modifier l’adresse').click();
  await app.getByLabel('E-mail').fill('awa.test@test.dev');
  await button(app, 'Envoyer un nouveau code').click();
  await expect(text(app, 'awa.test@test.dev')).toBeVisible();
  expect(api.codesSent).toBe(2);

  // Fermer l'application ne fait pas sauter l'étape
  await app.reload();
  await code.fill(CODE);
  await expect(text(app, 'Adresse vérifiée')).toBeVisible();
  await expect(text(app, 'Votre situation')).toBeVisible();
});

test('connexion : refus, blocage, puis succès conservé au rechargement', async ({ app, api }) => {
  await button(app, 'J’ai déjà un compte').click();
  await button(app, 'Se connecter').click();
  await expect(text(app, 'Indiquez votre mot de passe.')).toBeVisible();

  await submitLogin(app, 'mauvais-mot-de-passe');
  await expect(text(app, 'E-mail ou mot de passe incorrect.')).toBeVisible();
  await submitLogin(app, 'encore-un-mauvais');
  await expect(text(app, 'Vous vous êtes peut-être inscrit avec Google.')).toBeVisible();

  api.loginBlockedFor = 90;
  await submitLogin(app);
  await expect(text(app, /Réessayez dans 1.min/)).toBeVisible();
  await expect(button(app, 'Se connecter')).toBeDisabled();
  api.loginBlockedFor = 0;
  await app.clock.fastForward(91_000);

  await submitLogin(app);
  await expect(text(app, 'Bonjour, Awa')).toBeVisible();
  await app.reload();
  await expect(text(app, 'Bonjour, Awa')).toBeVisible();
});

test('mot de passe oublié : code, nouveau mot de passe, puis connexion', async ({ app, api }) => {
  await button(app, 'J’ai déjà un compte').click();
  await app.getByLabel('E-mail').fill('awa@test.dev');
  await button(app, 'Mot de passe oublié ?').click();

  api.oldServer = true;
  await button(app, 'Recevoir le code').click();
  await expect(text(app, /Rien n’a été envoyé/)).toBeVisible();
  api.oldServer = false;
  await button(app, 'Recevoir le code').click();
  await expect(text(app, 'Étape 2 sur 3')).toBeVisible();

  // La flèche ramène à l'adresse, pas à la connexion
  await button(app, 'Retour').click();
  await expect(text(app, 'Étape 1 sur 3')).toBeVisible();
  await button(app, 'Recevoir le code').click();
  await app.getByLabel('Code à 6 chiffres').fill(CODE);

  await expect(text(app, 'Étape 3 sur 3')).toBeVisible();
  await app.getByLabel('Nouveau mot de passe').fill('court');
  await button(app, 'Enregistrer et se connecter').click();
  await expect(text(app, /Il manque 3.caractères/)).toBeVisible();
  await app.getByLabel('Nouveau mot de passe').fill('nouveau-mot-de-passe');
  await button(app, 'Enregistrer et se connecter').click();
  await expect(text(app, 'Bonjour, Awa')).toBeVisible();
});

test('serveur en panne au démarrage : la session est gardée', async ({ app, api }) => {
  await signIn(app);
  api.down = true;
  await app.reload();
  await expect(text(app, 'Serveur injoignable')).toBeVisible({ timeout: 20_000 });

  api.down = false;
  await button(app, 'Réessayer').click();
  await expect(text(app, 'Bonjour, Awa')).toBeVisible();
});

test("session expirée : retour à l'accueil avec une explication", async ({ app, api }) => {
  await signIn(app);
  api.sessionExpired = true;
  await app.reload();
  await expect(text(app, 'Votre session a expiré')).toBeVisible();
  await expect(app.getByRole('img', { name: 'Aperçu du tableau de bord' })).toBeVisible();
});

test('déconnexion : aucun jeton ne reste sur l’appareil', async ({ app }) => {
  await signIn(app);
  await button(app, 'Ouvrir mon profil').click();
  await button(app, 'Se déconnecter').click();
  await expect(text(app, 'Se déconnecter ?')).toBeVisible();
  await button(app, 'Rester connecté').click();
  await expect(text(app, 'Se déconnecter ?')).toBeHidden();
  await button(app, 'Se déconnecter').click();
  await expect(text(app, 'Se déconnecter ?')).toBeVisible();
  await app.getByRole('button', { name: 'Se déconnecter' }).last().click();
  await expect(text(app, 'Votre argent, enfin sous contrôle.')).toBeVisible();
  expect(await app.evaluate(() => JSON.stringify(localStorage))).not.toContain('jeton-de-test');
});
