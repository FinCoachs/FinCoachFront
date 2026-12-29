import type { Page } from '@playwright/test';
import { button, expect, openTab, signIn, test, text } from './fixtures';

test.beforeEach(async ({ app }) => {
  await signIn(app);
  await openTab(app, 'Coach');
  await expect(text(app, 'Ce qui est transmis')).toBeVisible();
});

const activate = async (app: Page) => {
  await button(app, 'Activer le coach').click();
  await expect(text(app, 'Je suis votre coach financier')).toBeVisible();
};

test('accord : refusé une fois, il ne se redemande pas, puis donné et gardé', async ({ app, api }) => {
  await button(app, 'Non merci').click();
  await expect(text(app, 'Il ne modifie rien')).toBeVisible();
  await expect(app.getByLabel('Message au coach')).toHaveCount(0);
  await openTab(app, 'Accueil');
  await openTab(app, 'Coach');
  await expect(text(app, 'Il ne modifie rien')).toBeVisible();

  await button(app, 'Activer le coach').click();
  api.failing = 'POST /user/consentements';
  await button(app, 'Activer le coach').click();
  await expect(text(app, 'Le service ne répond pas. Réessayez dans un instant.')).toBeVisible();
  api.failing = '';
  await activate(app);
  expect(api.consents).toEqual({ coach: true });

  await app.reload();
  await expect(text(app, 'Bonjour, Awa')).toBeVisible();
  await openTab(app, 'Coach');
  await expect(text(app, 'Je suis votre coach financier')).toBeVisible();
});

test('réponse reçue, puis panne : le message est rendu à l’utilisateur', async ({ app, api }) => {
  await activate(app);
  await button(app, 'Mon solde actuel').click();
  await button(app, 'Envoyer').click();
  await expect(text(app, 'Votre solde est de 325 000 FCFA.')).toBeVisible();

  api.chatFails = true;
  await button(app, 'Conseils épargne').click();
  await button(app, 'Envoyer').click();
  await expect(text(app, 'répondu par une erreur (500)')).toBeVisible();
  await expect(app.getByLabel('Message au coach')).toHaveValue('Conseils épargne');
});

test('historique : ouvrir puis supprimer une conversation', async ({ app, api }) => {
  await activate(app);
  await button(app, 'Historique des conversations').click();
  await button(app, 'Épargner pour un projet').click();
  await expect(text(app, 'Bonjour Awa, que puis-je faire ?')).toBeVisible();

  await button(app, 'Historique des conversations').click();
  await button(app, 'Supprimer « Épargner pour un projet »').click();
  await app.getByRole('button', { name: 'Supprimer', exact: true }).click();
  await expect(text(app, 'Aucune conversation')).toBeVisible();
  expect(api.conversations).toEqual([]);
});

test('recommandations : affichage et filtre', async ({ app }) => {
  await activate(app);
  await button(app, 'Voir les recommandations').click();
  await expect(text(app, 'Mettez 10 000 FCFA de côté.')).toBeVisible();
  await app.getByRole('radio', { name: 'Alertes' }).click();
  await expect(app.getByText('Mettez 10 000 FCFA de côté.')).toHaveCount(0);
});
