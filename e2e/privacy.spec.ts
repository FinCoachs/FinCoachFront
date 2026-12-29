/// <reference types="node" />
import { readFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { button, expect, openTab, signIn, test, text } from './fixtures';

const openPrivacy = async (app: Page) => {
  await button(app, 'Ouvrir mon profil').click();
  await button(app, 'Confidentialité et données').click();
};
const consent = (app: Page, name: string) => app.getByRole('switch', { name });

test('accord au coach : expliqué, donné, puis retiré avec effet immédiat', async ({ app, api }) => {
  await signIn(app);
  await openPrivacy(app);
  const coach = consent(app, 'Envoi des données au coach');
  await expect(coach).toHaveAccessibleName(/Pas encore autorisé/);
  await expect(consent(app, 'Lecture des SMS')).toHaveCount(0); // aucune lecture possible ici

  await coach.click();
  await expect(text(app, 'Ce qui est transmis')).toBeVisible();
  await button(app, 'Activer le coach').click();
  await expect(coach).toBeChecked();
  await expect(coach).toHaveAccessibleName(/Accepté le/);

  await coach.click();
  await button(app, 'Garder l’autorisation').click();
  await expect(coach).toBeChecked();
  await coach.click();
  api.failing = 'POST /user/consentements';
  await app.getByRole('button', { name: 'Retirer', exact: true }).click();
  await expect(text(app, 'Autorisation retirée.')).toBeVisible();
  await expect(coach).not.toBeChecked();
  await expect(coach).toHaveAccessibleName(/Retiré le/);

  await coach.click();
  await expect(text(app, 'Le service ne répond pas. Réessayez dans un instant.')).toBeVisible();
  await expect(coach).not.toBeChecked();

  // Le retrait n'avait pas atteint le serveur : il est renvoyé, et le coach reste coupé
  api.failing = '';
  api.user.consentements = { coach: { accorde: true, le: '2026-06-01T10:00:00Z' } };
  await app.reload();
  await openTab(app, 'Coach');
  await expect(text(app, 'Il ne modifie rien')).toBeVisible();
  await expect.poll(() => api.consents.coach).toBe(false);
});

test('accord pour les SMS donné sur un autre téléphone : il se retire ici', async ({ app, api }) => {
  // Plus tard que l'horloge de ce téléphone, qui retarde : le retrait s'applique quand même
  api.user.consentements = { sms: { accorde: true, le: '2026-11-02T10:00:00Z' } };
  await signIn(app);
  await openPrivacy(app);
  const sms = consent(app, 'Lecture des SMS');
  await expect(sms).toHaveAccessibleName('Lecture des SMS, Accepté le 2 novembre 2026');
  await sms.click();
  await expect(text(app, 'Aucun nouveau SMS ne sera lu.')).toBeVisible();
  await app.getByRole('button', { name: 'Retirer', exact: true }).click();
  await expect(sms).not.toBeChecked();
  await expect.poll(() => api.consents.sms).toBe(false);
});

test('export : le CSV contient les comptes, les plafonds et les opérations', async ({ app }) => {
  await signIn(app);
  await openPrivacy(app);
  await button(app, 'Exporter mes données').click();
  await expect(text(app, /Le fichier contient .+ et vos plafonds\./)).toBeVisible();

  const [download] = await Promise.all([
    app.waitForEvent('download'),
    button(app, 'Exporter en CSV').click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^fincoach-\d{4}-\d{2}-\d{2}\.csv$/);
  const csv = await readFile(await download.path(), 'utf8');
  expect(csv).toContain('Nom;Type;Numéro;Solde (FCFA)');
  expect(csv).toContain('Catégorie;Plafond mensuel (FCFA)');
  expect(csv).toMatch(/\d{2}\/\d{2}\/\d{4};Dépense;\d+;0;/);
  await expect(text(app, 'Fichier CSV enregistré dans vos téléchargements.')).toBeVisible();

  await button(app, 'Exporter mes données').click();
  await app.getByRole('radio', { name: 'PDF' }).click();
  await button(app, 'Exporter en PDF').click();
  await expect(text(app, 'Fichier PDF préparé.')).toBeVisible();
});

test('export : pas de fichier incomplet quand les opérations manquent', async ({ app, api }) => {
  await signIn(app);
  api.failing = 'GET /transactions';
  await app.reload();
  await openPrivacy(app);
  await button(app, 'Exporter mes données').click();
  await expect(text(app, 'Vos données n’ont pas pu être chargées.')).toBeVisible();
  api.failing = '';
  await button(app, 'Réessayer').click();
  await expect(button(app, 'Exporter en CSV')).toBeEnabled();
});
