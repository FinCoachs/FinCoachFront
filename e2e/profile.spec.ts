import { button, expect, signIn, test } from './fixtures';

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
