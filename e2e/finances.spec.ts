import { button, expect, openTab, signIn, test, text } from './fixtures';

test.beforeEach(async ({ app }) => signIn(app));

test('tableau de bord : ajout d’un compte', async ({ app, api }) => {
  await expect(text(app, 'Budgets du mois')).toBeVisible();
  await button(app, 'Ajouter un compte').click();
  await app.getByLabel('Nom du compte').fill('Caisse');
  await app.getByLabel('Solde actuel (facultatif)').fill('7500');
  await button(app, 'Ajouter ce compte').click();

  await expect(text(app, 'Caisse')).toBeVisible();
  expect(api.accounts.at(-1)).toMatchObject({ libelle: 'Caisse', solde: 7_500 });
});

test('transactions : mois en cours seulement, recherche sans accents', async ({ app }) => {
  await openTab(app, 'Transactions');
  await expect(button(app, /^Marché Dantokpa/)).toBeVisible();
  await expect(app.getByRole('button', { name: /^Vieille course/ })).toHaveCount(0);

  await app.getByLabel('Rechercher une transaction').fill('marche');
  await expect(app.getByRole('button', { name: /^Zem du mois/ })).toHaveCount(0);
  await expect(button(app, /^Marché Dantokpa/)).toBeVisible();
});

test('transaction : saisie, détail, suppression', async ({ app, api }) => {
  await openTab(app, 'Transactions');
  await button(app, 'Ajouter une transaction').click();
  for (const key of ['2', '5', '00']) await app.getByRole('button', { name: key, exact: true }).click();
  await app.getByRole('radio', { name: 'Alimentation' }).filter({ visible: true }).last().click();
  await app.getByLabel('Description (facultatif)').fill('Pain');
  await button(app, 'Enregistrer la dépense').click();

  await button(app, /^Pain/).click();
  expect(api.transactions[0]).toMatchObject({ montant: 2_500, date: '2026-06-15', type: 'depense' });
  await expect(text(app, 'Saisie manuelle')).toBeVisible();

  await button(app, 'Supprimer la transaction').click();
  await app.getByRole('button', { name: 'Supprimer', exact: true }).click();
  await expect(app.getByRole('button', { name: /^Pain/ })).toHaveCount(0);
  expect(api.transactions.some((t) => t.description === 'Pain')).toBe(false);
});

test('budget : la suppression annonce les transactions perdues', async ({ app, api }) => {
  await openTab(app, 'Budget');
  await expect(text(app, 'Dépenses budgétées ce mois-ci')).toBeVisible();
  await button(app, /^Transport, .*95 %/).click();
  await button(app, 'Supprimer la catégorie').click();
  await expect(text(app, 'supprimera aussi 1 transaction')).toBeVisible();

  await app.getByRole('button', { name: 'Supprimer', exact: true }).click();
  await expect(app.getByRole('button', { name: /^Transport/ })).toHaveCount(0);
  expect(api.categories.map((c) => c.libelle)).toEqual(['Alimentation', 'Salaire']);
});

test('statistiques et alertes', async ({ app, api }) => {
  await button(app, 'Voir les statistiques').click();
  await expect(text(app, 'Répartition des dépenses')).toBeVisible();
  await button(app, 'Retour').click();

  await button(app, 'Alertes, 1 non lue').click();
  await expect(text(app, 'Budget Transport presque atteint')).toBeVisible();
  await button(app, 'Tout marquer lu').click();
  await expect(app.getByRole('button', { name: 'Tout marquer lu' })).toHaveCount(0);
  expect(api.alerts.every((a) => a.lue)).toBe(true);
});
