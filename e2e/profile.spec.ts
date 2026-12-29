import { button, expect, signIn, test, text } from './fixtures';
import { CODE, PASSWORD, TAKEN_EMAIL } from './mockApi';

test('apparence : le choix est appliqué, puis retrouvé au prochain lancement', async ({ app }) => {
  await signIn(app);
  await button(app, 'Ouvrir mon profil').click();
  await button(app, 'Apparence, Comme le téléphone').click();
  await app.getByRole('radio', { name: 'Sombre' }).click();
  await expect(button(app, 'Apparence, Sombre')).toBeVisible();

  await app.reload();
  await button(app, 'Ouvrir mon profil').click();
  await expect(button(app, 'Apparence, Sombre')).toBeVisible();
});

test('masquer les montants depuis le profil vaut pour l’accueil', async ({ app }) => {
  await signIn(app);
  await button(app, 'Ouvrir mon profil').click();
  const hide = app.getByRole('switch', { name: 'Masquer les montants' });
  await expect(hide).not.toBeChecked();
  await hide.click();
  await expect(hide).toBeChecked();
  await button(app, 'Retour').click();
  await expect(button(app, 'Afficher les montants')).toBeVisible();
});

test('mes informations : nom et adresse modifiés avec le serveur actuel', async ({ app, api }) => {
  await signIn(app);
  await button(app, 'Ouvrir mon profil').click();
  await button(app, 'Mes informations').click();
  await expect(button(app, 'Enregistrer')).toBeDisabled();
  await app.getByLabel('Nom complet').fill('');
  await button(app, 'Enregistrer').click();
  await expect(text(app, 'Indiquez votre nom complet.')).toBeVisible();
  await app.getByLabel('Nom complet').fill('Awa Dossou');
  await button(app, 'Fermer').click();
  await expect(text(app, 'Quitter sans enregistrer ?')).toBeVisible();
  await button(app, 'Continuer la saisie').click();

  await app.getByLabel('E-mail').fill('awa.dossou@test.dev');
  await button(app, 'Enregistrer').click();
  await expect(text(app, 'Modifications enregistrées.')).toBeVisible();
  await expect(button(app, 'Enregistrer')).toBeDisabled();
  expect(api.user).toMatchObject({ name: 'Awa Dossou', email: 'awa.dossou@test.dev' });
  await button(app, 'Fermer').click();
  await expect(text(app, 'Awa Dossou')).toBeVisible();
});

test('mes informations : la nouvelle adresse attend le mot de passe, puis le code', async ({ app, api }) => {
  api.user.email_verifie = true;
  await signIn(app);
  await button(app, 'Ouvrir mon profil').click();
  await button(app, 'Mes informations').click();
  await app.getByLabel('Nom complet').fill('Awa Dossou');
  await app.getByLabel('E-mail').fill(TAKEN_EMAIL);
  await expect(text(app, 'L’ancienne adresse reste active jusqu’à la vérification.')).toBeVisible();

  const password = app.getByRole('textbox', { name: 'Mot de passe' });
  await button(app, 'Enregistrer').click();
  await password.fill('mauvais-mot-de-passe');
  await button(app, 'Envoyer le code').click();
  await expect(text(app, 'Mot de passe incorrect. Vérifiez-le.')).toBeVisible();
  await password.fill(PASSWORD);
  await button(app, 'Envoyer le code').click();
  await expect(text(app, /Un autre compte utilise déjà cette adresse/)).toBeVisible();

  await app.getByLabel('E-mail').fill('awa.dossou@test.dev');
  await button(app, 'Enregistrer').click();
  await expect(password).toHaveValue('');
  await password.fill(PASSWORD);
  await button(app, 'Envoyer le code').click();
  await expect(text(app, 'Vérifiez votre e-mail')).toBeVisible();
  expect(api.user.email).toBe('awa@test.dev');
  await app.getByLabel('Code à 6 chiffres').fill(CODE);
  await expect(text(app, 'Adresse modifiée.')).toBeVisible();
  await expect(button(app, 'Enregistrer')).toBeDisabled();
  expect(api.user).toMatchObject({ name: 'Awa Dossou', email: 'awa.dossou@test.dev' });
});

test('profil financier : réponse modifiée, précisée, puis tout effacé', async ({ app, api }) => {
  api.user.profil = JSON.stringify({ status: 'salarie', income: '50_150', goal: null, household: null });
  await signIn(app);
  await button(app, 'Ouvrir mon profil').click();
  await button(app, 'Mon profil financier').click();
  await expect(button(app, 'Votre situation, Salarié')).toBeVisible();

  await button(app, 'Objectif principal, Non renseigné').click();
  api.failing = 'PATCH /user/profil';
  await app.getByRole('radio', { name: 'Épargner' }).click();
  await expect(text(app, 'Le service ne répond pas. Réessayez dans un instant.')).toBeVisible();
  api.failing = '';
  await app.getByRole('radio', { name: 'Épargner' }).click();
  await expect(text(app, 'Réponse enregistrée.')).toBeVisible();
  await expect(button(app, 'Objectif principal, Épargner')).toBeVisible();

  await button(app, 'Votre situation, Salarié').click();
  await app.getByRole('radio', { name: 'Autre' }).click();
  await expect(button(app, 'Enregistrer')).toBeDisabled();
  await app.getByLabel('Précisez votre situation').fill('Couturière');
  await button(app, 'Enregistrer').click();
  await expect(button(app, 'Votre situation, Couturière')).toBeVisible();
  expect(api.profile).toEqual({ status: 'Couturière', income: '50_150', goal: 'save', household: null });

  await button(app, 'Effacer mes réponses').click();
  await app.getByRole('button', { name: 'Effacer', exact: true }).click();
  await expect(text(app, 'Réponses effacées.')).toBeVisible();
  await expect(button(app, 'Effacer mes réponses')).toBeDisabled();
  expect(api.profile).toBeNull();
});
