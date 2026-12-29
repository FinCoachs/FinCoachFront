import { button, expect, openTab, signIn, test, text } from './fixtures';

test.beforeEach(async ({ app }) => signIn(app));

test('accueil : solde, reste à dépenser et montants masqués', async ({ app }) => {
  await expect(
    button(app, /^Solde total, 325\s000\sFCFA. Reçu en juin, 150\s000\sFCFA. Dépensé en juin, 31\s000\sFCFA/),
  ).toBeVisible();
  await expect(button(app, /^Reste à dépenser, 39\s000\sFCFA sur 70\s000\sFCFA/)).toBeVisible();
  // Transport, à 95 %, passe devant Alimentation, à 24 %
  await expect(app.getByRole('button', { name: /du plafond/ }).first()).toHaveAccessibleName(
    /^Transport, 95\s% du plafond, Reste 1\s000\sFCFA/,
  );

  await button(app, 'Masquer les montants').click();
  await expect(button(app, /^Solde total, montant masqué/)).toBeVisible();
  await app.reload();
  await expect(button(app, /^BOA Bénin, montant masqué/)).toBeVisible();
});

test('accueil : un seul bloc en erreur laisse voir les autres', async ({ app, api }) => {
  api.failing = 'GET /transactions';
  await app.reload();
  await expect(text(app, 'Impossible de charger vos opérations.')).toBeVisible();
  await expect(button(app, /^BOA Bénin, 240\s000\sFCFA/)).toBeVisible();

  api.failing = '';
  await button(app, 'Réessayer').click();
  await expect(text(app, 'Marché Dantokpa')).toBeVisible();
});

test('premiers pas : ajout d’un compte', async ({ app, api }) => {
  api.accounts = [];
  api.transactions = [];
  api.categories = [];
  await app.reload();
  await expect(text(app, '0 sur 3')).toBeVisible();
  await button(app, 'Ajouter un compte').click();
  await app.getByRole('radio', { name: 'Espèces' }).click();
  await expect(app.getByLabel('Nom du compte')).toHaveValue('Espèces');
  await app.getByLabel('Nom du compte').fill('Caisse');
  await app.getByLabel('Solde actuel').fill('7500');
  await button(app, 'Ajouter ce compte').click();

  await expect(button(app, /^Caisse, 7\s500\sFCFA/)).toBeVisible();
  await expect(text(app, '1 sur 3')).toBeVisible();
  expect(api.accounts.at(-1)).toMatchObject({ libelle: 'Caisse', solde: 7_500 });
});

test('opérations : mois en cours seulement, recherche sans accents', async ({ app }) => {
  await openTab(app, 'Opérations');
  await expect(button(app, /^Marché Dantokpa/)).toBeVisible();
  await expect(app.getByRole('button', { name: /^Vieille course/ })).toHaveCount(0);

  await button(app, 'Rechercher').click();
  await app.getByLabel('Rechercher une opération').fill('marche');
  await expect(app.getByRole('button', { name: /^Zem du mois/ })).toHaveCount(0);
  await expect(button(app, /^Marché Dantokpa/)).toBeVisible();
});

test('transaction : saisie, détail, suppression', async ({ app, api }) => {
  await button(app, 'Ajouter').click();
  await button(app, 'Dépense').click();
  for (const key of ['2', '5', '0', '0']) await app.getByRole('button', { name: key, exact: true }).click();
  await button(app, 'Enregistrer la dépense').click();
  await expect(text(app, 'Choisissez une catégorie.')).toBeVisible();
  await app.getByRole('button', { name: 'Alimentation', exact: true }).click();
  await expect(text(app, /Alimentation.: il restera 35.500.FCFA/)).toBeVisible();
  await app.getByLabel('Description (facultative)').fill('Pain');
  await button(app, 'Enregistrer la dépense').click();

  await button(app, /^Pain/).click();
  expect(api.transactions[0]).toMatchObject({ montant: 2_500, date: '2026-06-15', type: 'depense' });
  await expect(text(app, 'Lundi 15 juin 2026')).toBeVisible();
  await expect(text(app, 'Saisie manuelle')).toBeVisible();

  await button(app, 'Supprimer').click();
  await app.getByRole('button', { name: 'Supprimer', exact: true }).last().click();
  await expect(text(app, 'Opération supprimée.')).toBeVisible();
  await expect(app.getByRole('button', { name: /^Pain/ })).toHaveCount(0);
  expect(api.transactions.some((t) => t.description === 'Pain')).toBe(false);
});

test('opération lue dans un SMS : vérifiée, et gardée au rechargement', async ({ app, api }) => {
  api.transactions[0].description = 'SMS · Marché Dantokpa';
  await app.reload();
  await button(app, /^Marché Dantokpa/).click();
  await expect(text(app, 'Lue dans un SMS, non vérifiée')).toBeVisible();
  await button(app, 'Marquer comme vérifiée').click();
  await expect(text(app, 'Lue dans un SMS, vérifiée')).toBeVisible();

  await app.reload();
  await button(app, /^Marché Dantokpa/).click();
  await expect(text(app, 'Lue dans un SMS, vérifiée')).toBeVisible();
});

test('opération : copie, puis annulation depuis le message', async ({ app, api }) => {
  await button(app, /^Marché Dantokpa/).click();
  await button(app, 'Dupliquer').click();
  await expect(button(app, /^Montant, 12.000.FCFA/)).toBeVisible();
  await button(app, 'Enregistrer la dépense').click();
  await expect.poll(() => api.transactions.length).toBe(5);

  await button(app, 'Annuler').click();
  await expect.poll(() => api.transactions.length).toBe(4);
});

test('opération : modification, l’origine SMS est conservée', async ({ app, api }) => {
  api.transactions[0].description = 'SMS · Marché Dantokpa';
  await app.reload();
  await button(app, /^Marché Dantokpa/).click();
  await button(app, 'Modifier').click();
  await expect(button(app, 'Enregistrer les modifications')).toBeDisabled();
  await button(app, /^Montant/).click();
  await app.getByRole('button', { name: 'Effacer', exact: true }).click();
  await button(app, 'Enregistrer les modifications').click();

  await expect(text(app, 'Modifications enregistrées.')).toBeVisible();
  await expect(text(app, /^−1.200/)).toBeVisible();
  expect(api.transactions[0]).toMatchObject({ montant: 1_200, description: 'SMS · Marché Dantokpa' });
});

test('opération : un serveur sans modification garde la saisie et le dit', async ({ app, api }) => {
  api.oldServer = true;
  await button(app, /^Marché Dantokpa/).click();
  await button(app, 'Modifier').click();
  await app.getByLabel('Description (facultative)').fill('Marché');
  await button(app, 'Enregistrer les modifications').click();
  await expect(text(app, /pas encore disponible sur le serveur/)).toBeVisible();
  await expect(app.getByLabel('Description (facultative)')).toHaveValue('Marché');
  expect(api.transactions[0].description).toBe('Marché Dantokpa');

  await button(app, 'Supprimer').click();
  await app.getByRole('button', { name: 'Supprimer', exact: true }).last().click();
  await expect(text(app, 'Bonjour, Awa')).toBeVisible();
  await expect.poll(() => api.transactions.length).toBe(3);
});

test('transfert : ni dépense ni revenu, seuls les frais comptent', async ({ app, api }) => {
  await app.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await button(app, /^Transfert entre mes comptes/).click();
  await button(app, /^Vers/).click();
  const from = await button(app, /^De : /).getAttribute('aria-label');
  const same = api.accounts.find((a) => from?.includes(a.libelle))!;
  await app.getByRole('radio', { name: new RegExp(`^${same.libelle}`) }).click();
  await expect(text(app, 'Choisissez deux comptes différents.')).toBeVisible();

  const other = api.accounts.find((a) => a.id !== same.id)!;
  await button(app, /^Vers/).click();
  await app.getByRole('radio', { name: new RegExp(`^${other.libelle}`) }).click();
  await button(app, /^Montant/).click();
  await app.getByRole('button', { name: '5', exact: true }).click();
  await app.getByRole('button', { name: 'Trois zéros' }).click();
  await button(app, /^Frais/).click();
  for (const key of ['1', '0', '0']) await app.getByRole('button', { name: key, exact: true }).click();
  await button(app, 'Enregistrer le transfert').click();

  await expect(text(app, 'Transfert enregistré.')).toBeVisible();
  expect(api.transactions[0]).toMatchObject({ type: 'transfert', montant: 5_000, frais: 100 });
  expect(api.transactions[0].compte_destination?.id).toBe(other.id);
  await expect(button(app, /^Solde total.*Dépensé en juin, 31.100.FCFA/)).toBeVisible();

  await button(app, /^Transfert, de/).click();
  await expect(text(app, `${same.libelle} → ${other.libelle}`)).toBeVisible();
});

test('transfert : un serveur qui ne les connaît pas garde la saisie et le dit', async ({ app, api }) => {
  api.oldServer = true;
  await app.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await button(app, /^Transfert entre mes comptes/).click();
  await app.getByRole('button', { name: '5', exact: true }).click();
  await button(app, 'Enregistrer le transfert').click();
  await expect(text(app, /transferts ne sont pas encore disponibles/)).toBeVisible();
  await expect(button(app, /^Montant, 5.FCFA/)).toBeVisible();
  expect(api.transactions).toHaveLength(4);
});

test('comptes : sous-totaux, et ordre changé en glissant', async ({ app, api }) => {
  api.accounts.push({ id: 'a-moov', libelle: 'Moov Money', numero: '22901000003', solde: 15_000 });
  await app.reload();
  await button(app, 'Voir tous mes comptes').click();
  await expect(text(app, 'Mobile Money')).toBeVisible();
  await expect(text(app, /^100.000/)).toBeVisible();

  const rowsTop = async (name: RegExp) => (await button(app, name).boundingBox())!.y;
  expect(await rowsTop(/^MTN MoMo/)).toBeLessThan(await rowsTop(/^Moov Money/));

  await button(app, 'Changer l’ordre').click();
  const box = (await button(app, /^MTN MoMo/).boundingBox())!;
  await app.mouse.move(box.x + 100, box.y + box.height / 2);
  await app.mouse.down();
  await app.waitForTimeout(400);
  await app.mouse.move(box.x + 100, box.y + box.height, { steps: 5 });
  await app.mouse.move(box.x + 100, box.y + box.height * 1.5, { steps: 5 });
  await app.mouse.up();
  await button(app, 'Enregistrer l’ordre').click();
  await expect(text(app, 'Ordre enregistré.')).toBeVisible();

  await app.reload();
  await button(app, 'Voir tous mes comptes').click();
  await expect(text(app, 'Mes comptes')).toBeVisible();
  expect(await rowsTop(/^Moov Money/)).toBeLessThan(await rowsTop(/^MTN MoMo/));
});

test('compte : détail, archivage annulable, puis suppression', async ({ app, api }) => {
  api.oldServer = true;
  await button(app, /^BOA Bénin/).click();
  await expect(text(app, 'Solde sur 30 jours')).toBeVisible();
  await expect(text(app, 'Entrées en juin')).toBeVisible();

  await button(app, 'Menu du compte').click();
  await button(app, 'Archiver').click();
  await expect(text(app, /Son opération est conservée/)).toBeVisible();
  await button(app, 'Archiver le compte').click();
  await expect(text(app, 'Compte archivé.')).toBeVisible();
  await button(app, 'Annuler').click();
  await expect(text(app, 'Compte remis en service.')).toBeVisible();

  await button(app, 'Menu du compte').click();
  await button(app, 'Corriger le solde').click();
  await app.getByLabel('Solde réel').fill('250000');
  await expect(text(app, /Écart de \+10.000.FCFA/)).toBeVisible();
  await button(app, 'Enregistrer le solde').click();
  await expect(text(app, /correction du solde n’est pas encore disponible/)).toBeVisible();
  await button(app, 'Fermer').click();

  await button(app, 'Menu du compte').click();
  await button(app, 'Supprimer').click();
  await expect(text(app, 'Son opération sera effacée.')).toBeVisible();
  await app.getByRole('button', { name: 'Supprimer', exact: true }).last().click();
  await expect(text(app, 'Compte supprimé.')).toBeVisible();
  expect(api.accounts.map((a) => a.libelle)).toEqual(['MTN MoMo']);
});

test('nouveau compte depuis une saisie : il est choisi au retour', async ({ app, api }) => {
  await app.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await button(app, 'Dépense').click();
  await app.getByRole('button', { name: '9', exact: true }).click();
  await button(app, /^Compte :/).click();
  await app.getByRole('button', { name: 'Ajouter un compte' }).last().click();

  await button(app, /^Opérateur/).click();
  await app.getByRole('radio', { name: 'Moov Money' }).click();
  await expect(app.getByLabel('Nom du compte')).toHaveValue('Moov Money');
  await app.getByLabel('Numéro (facultatif)').fill('0140');
  await button(app, 'Ajouter ce compte').click();
  await expect(text(app, /au moins 8 caractères/)).toBeVisible();
  await app.getByLabel('Numéro (facultatif)').fill('0140607080');
  await button(app, 'Ajouter ce compte').click();

  await expect(button(app, 'Compte : Moov Money')).toBeVisible();
  await expect(button(app, /^Montant, 9.FCFA/)).toBeVisible();
  expect(api.accounts.at(-1)).toMatchObject({ libelle: 'Moov Money', numero: '0140607080' });
});

test('compte : couleur gardée sur l’appareil, nom refusé par l’ancien serveur', async ({ app, api }) => {
  api.oldServer = true;
  await button(app, /^BOA Bénin/).click();
  await button(app, 'Menu du compte').click();
  await button(app, 'Modifier').click();
  await expect(button(app, 'Enregistrer')).toBeDisabled();
  await app.getByLabel('Nom du compte').fill('BOA courant');
  await button(app, 'Enregistrer').click();
  await expect(text(app, /ne permet pas encore de changer le nom/)).toBeVisible();

  await app.getByLabel('Nom du compte').fill('BOA Bénin');
  await app.getByRole('radio', { name: 'Mauve' }).click();
  await button(app, 'Enregistrer').click();
  await expect(text(app, 'Modifications enregistrées.')).toBeVisible();
});

test('panneau « Ajouter » : sans compte, il propose d’en créer un', async ({ app, api }) => {
  api.accounts = [];
  await app.reload();
  await expect(text(app, 'Aucun compte.')).toBeVisible();
  // Noms exacts : l'accueil a aussi « Ajouter un compte » et « Reste à dépenser »
  await app.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(app.getByRole('button', { name: 'Fermer', exact: true })).toBeVisible();
  await expect(app.getByRole('button', { name: 'Dépense', exact: true })).toHaveCount(0);
  await app.getByRole('button', { name: 'Ajouter un compte' }).last().click();
  await expect(app.getByLabel('Nom du compte')).toBeVisible();
});

test('budgets : mois passé en lecture seule, plafond fixé', async ({ app, api }) => {
  api.categories.push({ ...api.categories[2], id: 'c-fun', libelle: 'Loisirs' });
  await app.reload();
  await openTab(app, 'Budgets');
  await expect(text(app, 'Reste à dépenser')).toBeVisible();
  await button(app, 'Mois précédent').click();
  await expect(text(app, 'Mois terminé')).toBeVisible();
  await expect(app.getByRole('button', { name: 'Nouvelle catégorie' })).toHaveCount(0);

  await button(app, 'Mois suivant').click();
  await button(app, 'Fixer un plafond pour Loisirs').click();
  await app.getByLabel('Plafond mensuel').fill('25000');
  await button(app, 'Enregistrer le plafond').click();
  await expect(button(app, /^Loisirs, 0.% du plafond/)).toBeVisible();
  expect(api.categories.at(-1)).toMatchObject({ libelle: 'Loisirs', plafond: 25_000 });
});

test('détail d’une catégorie : reste, mois précédents, saisie préremplie', async ({ app }) => {
  await openTab(app, 'Budgets');
  await button(app, /^Transport, .*95\s%/).click();
  await expect(text(app, 'Reste')).toBeVisible();
  await expect(app.getByRole('img', { name: /juin 19.000.*plafond 20.000/i })).toBeVisible();
  await expect(button(app, /^Zem du mois/)).toBeVisible();

  await button(app, 'Ajouter une dépense').click();
  await expect(app.getByRole('button', { name: 'Transport', exact: true, pressed: true })).toBeVisible();
});

test('catégorie supprimée : ses opérations passent dans une autre', async ({ app, api }) => {
  await openTab(app, 'Budgets');
  await button(app, /^Transport, .*95\s%/).click();
  await button(app, 'Modifier la catégorie').click();
  await button(app, 'Supprimer la catégorie').click();
  await expect(text(app, /1.opération utilise cette catégorie/)).toBeVisible();
  await button(app, 'Alimentation').click();
  await button(app, 'Déplacer vers Alimentation').click();

  await expect(text(app, 'Opérations déplacées vers Alimentation.')).toBeVisible();
  await expect(app.getByRole('button', { name: /^Transport/ })).toHaveCount(0);
  expect(api.categories.map((c) => c.libelle)).toEqual(['Alimentation', 'Salaire']);
  expect(api.transactions).toHaveLength(4);
  expect(api.transactions[1].categorie?.libelle).toBe('Alimentation');
});

test('ancien serveur : une catégorie utilisée ne se supprime pas', async ({ app, api }) => {
  api.oldServer = true;
  await openTab(app, 'Budgets');
  await button(app, /^Transport, .*95\s%/).click();
  await button(app, 'Modifier la catégorie').click();
  await button(app, 'Supprimer la catégorie').click();
  await button(app, 'Alimentation').click();
  await button(app, 'Déplacer vers Alimentation').click();
  await expect(text(app, /Rien n’a été supprimé/)).toBeVisible();
  expect(api.categories).toHaveLength(3);
  expect(api.transactions).toHaveLength(4);
});

test('nouvelle catégorie : nom déjà pris, icône et type', async ({ app, api }) => {
  await openTab(app, 'Budgets');
  await button(app, 'Nouvelle catégorie').click();
  await app.getByLabel('Nom', { exact: true }).fill('transport');
  await app.getByLabel('Plafond mensuel (facultatif)').fill('0');
  await button(app, 'Créer la catégorie').click();
  await expect(text(app, /porte déjà ce nom/)).toBeVisible();
  await expect(text(app, /supérieur à 0/)).toBeVisible();

  await app.getByLabel('Nom', { exact: true }).fill('Primes');
  await app.getByRole('radio', { name: 'Revenu' }).click();
  await expect(app.getByLabel('Plafond mensuel (facultatif)')).toHaveCount(0);
  await app.getByRole('radio', { name: 'Cadeau' }).click();
  await button(app, 'Fermer').click();
  await expect(text(app, 'Quitter sans enregistrer ?')).toBeVisible();
  await button(app, 'Continuer la saisie').click();
  await button(app, 'Créer la catégorie').click();
  await expect(button(app, /^Primes, 0/)).toBeVisible();
  expect(api.categories.at(-1)).toMatchObject({ libelle: 'Primes', plafond: null });
});

test('statistiques', async ({ app }) => {
  await button(app, /^Solde total/).click();
  await expect(text(app, 'Répartition des dépenses')).toBeVisible();
});

test('alertes : un appui ouvre le budget et marque l’alerte comme lue', async ({ app }) => {
  await button(app, 'Alertes, 1 non lue').click();
  await expect(text(app, 'Nouvelles')).toBeVisible();
  await button(app, /^Non lue, Transport.: 95.% du plafond/).click();
  await expect(app.getByRole('heading', { name: 'Transport' })).toBeVisible();
  await button(app, 'Retour').click();
  await expect(text(app, 'Plus anciennes')).toBeVisible();
  await expect(app.getByText('Nouvelles')).toHaveCount(0);

  // Le serveur ne sait pas la marquer seule : elle reste lue sur ce téléphone
  await app.reload();
  await expect(text(app, 'Bonjour, Awa')).toBeVisible();
  await button(app, /^Alertes/).click();
  await expect(button(app, /^Transport.: 95.% du plafond/)).toBeVisible();

  // Catégorie supprimée depuis : la liste des budgets
  await button(app, /^Ancienne catégorie.: plafond dépassé/).click();
  await expect(app.getByRole('tab', { name: 'Budgets', selected: true })).toBeVisible();
});

test('alertes : tout marquer comme lu, avec un service en panne puis rétabli', async ({ app, api }) => {
  await button(app, 'Alertes, 1 non lue').click();
  api.failing = 'POST /alertes/lire';
  await button(app, 'Tout marquer comme lu').click();
  await expect(text(app, 'Le service ne répond pas. Réessayez dans un instant.')).toBeVisible();
  api.failing = '';
  await button(app, 'Tout marquer comme lu').click();
  await expect(app.getByRole('button', { name: 'Tout marquer comme lu' })).toHaveCount(0);
  expect(api.alerts.every((a) => a.lue)).toBe(true);
});
