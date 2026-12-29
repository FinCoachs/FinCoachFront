import type { Page } from '@playwright/test';
import { button, expect, signIn, test, text } from './fixtures';
import { CODE, PASSWORD } from './mockApi';

const press = async (app: Page, code: string) => {
  for (const key of code) await app.getByRole('button', { name: key, exact: true }).click();
};

/** Pose un code sur l'appareil, comme le fera l'écran Sécurité. */
const setCode = (app: Page) =>
  app.evaluate(async (code) => {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`sel:${code}`));
    const hash = [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
    const lock = { hash, salt: 'sel', biometrics: false, delayMs: 120_000, failures: 0, blockedUntil: 0 };
    localStorage.setItem('appLock', JSON.stringify(lock));
  }, CODE);

/** Passe l'application en arrière-plan, ou la ramène. */
const setHidden = (app: Page, hidden: boolean) =>
  app.evaluate((value) => {
    Object.defineProperty(document, 'visibilityState', {
      value: value ? 'hidden' : 'visible',
      configurable: true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);

test('déverrouillage : essais comptés, attente, puis retour après 2 minutes', async ({ app }) => {
  await signIn(app);
  await setCode(app);
  await app.reload();
  await expect(text(app, 'Saisissez votre code')).toBeVisible();

  await press(app, '111111');
  await expect(text(app, /Code incorrect. Il reste 4.essais/)).toBeVisible();
  for (let i = 0; i < 4; i++) {
    await press(app, '222222');
    if (i < 3) await expect(text(app, new RegExp(`Il reste ${3 - i}.essai`))).toBeVisible();
  }
  await expect(text(app, /5 codes incorrects. Réessayez dans/)).toBeVisible();

  // Relancer l'application ne raccourcit pas l'attente
  await app.reload();
  await expect(text(app, /5 codes incorrects. Réessayez dans/)).toBeVisible();
  await app.clock.fastForward(31_000);
  await expect(text(app, 'Saisissez votre code')).toBeVisible();
  await press(app, CODE);
  await expect(text(app, 'Bonjour, Awa')).toBeVisible();
  await expect(app.getByText('Saisissez votre code')).toHaveCount(0);

  await setHidden(app, true);
  await app.clock.fastForward(60_000);
  await setHidden(app, false);
  await expect(app.getByText('Saisissez votre code')).toHaveCount(0);

  // Un panneau ouvert ne reste pas affiché par-dessus le code
  await button(app, 'Ajouter').click();
  await setHidden(app, true);
  await app.clock.fastForward(121_000);
  await setHidden(app, false);
  await expect(text(app, 'Saisissez votre code')).toBeVisible();
});

test('code oublié : la déconnexion efface le code', async ({ app }) => {
  await signIn(app);
  await setCode(app);
  await app.reload();
  await button(app, 'Code oublié ?').click();
  await button(app, 'Se déconnecter').click();
  await expect(text(app, 'Votre argent, enfin sous contrôle.')).toBeVisible();
  expect(await app.evaluate(() => localStorage.getItem('appLock'))).toBeNull();
});

const openSecurity = async (app: Page) => {
  await button(app, 'Ouvrir mon profil').click();
  await button(app, 'Sécurité').click();
};

test('sécurité : code activé, demandé au lancement, puis retiré', async ({ app }) => {
  await signIn(app);
  await openSecurity(app);
  const toggle = app.getByRole('switch', { name: /^Code de verrouillage/ });
  await toggle.click();
  await expect(text(app, 'Nouveau code')).toBeVisible();
  await press(app, CODE);
  await expect(text(app, 'Confirmez le code')).toBeVisible();
  await press(app, '111111');
  await expect(text(app, 'Les deux codes sont différents. Recommencez.')).toBeVisible();
  await press(app, CODE);
  await expect(text(app, 'Confirmez le code')).toBeVisible();
  await press(app, CODE);
  await expect(text(app, 'Code activé.')).toBeVisible();
  await expect(toggle).toBeChecked();
  // Le code lui-même n'est écrit nulle part
  expect(await app.evaluate(() => localStorage.getItem('appLock'))).not.toContain(CODE);

  await button(app, 'Délai, 2 minutes').click();
  await app.getByRole('radio', { name: 'Immédiat' }).click();
  await expect(button(app, 'Délai, Immédiat')).toBeVisible();
  await setHidden(app, true);
  await setHidden(app, false);
  await expect(text(app, 'Saisissez votre code')).toBeVisible();
  await press(app, CODE);
  await expect(text(app, 'Appareils connectés')).toBeVisible();

  await toggle.click();
  await expect(text(app, 'Code actuel')).toBeVisible();
  await press(app, '111111');
  await expect(text(app, /Code incorrect. Il reste 4.essais/)).toBeVisible();
  await press(app, CODE);
  await expect(text(app, 'Code retiré.')).toBeVisible();
  await expect(toggle).not.toBeChecked();
  expect(await app.evaluate(() => localStorage.getItem('appLock'))).toBeNull();
});

test('sécurité : identité vérifiée, mot de passe modifié, appareils déconnectés', async ({ app, api }) => {
  api.user.a_mot_de_passe = true;
  api.devices = [
    { id: 'd-2', nom: 'Tecno Spark 20', actuel: false, actif_le: '2026-06-14T21:40:00' },
    { id: 'd-1', nom: 'Samsung Galaxy A15', actuel: true, actif_le: null },
    { id: 'd-3', nom: 'iPhone 12', actuel: false, actif_le: '2026-06-02T08:00:00' },
    { id: 'd-4', nom: 'Itel A70', actuel: false, actif_le: null },
  ];
  await signIn(app);
  await openSecurity(app);
  await expect(text(app, 'Actif hier à 21:40')).toBeVisible();
  await button(app, 'Déconnecter Tecno Spark 20').click();
  await app.getByRole('button', { name: 'Déconnecter', exact: true }).click();
  await expect(text(app, 'Appareil déconnecté.')).toBeVisible();
  await button(app, 'Déconnecter tous les autres').click();
  await expect(text(app, /Déconnecter 2.appareils/)).toBeVisible();
  await app.getByRole('button', { name: 'Déconnecter', exact: true }).click();
  await expect(text(app, /2.appareils déconnectés/)).toBeVisible();
  expect(api.devices.map((d) => d.id)).toEqual(['d-1']);

  await app.getByRole('switch', { name: /^Code de verrouillage/ }).click();
  const password = app.getByLabel('Mot de passe', { exact: true });
  await password.fill('mauvais');
  await button(app, 'Continuer').click();
  await expect(text(app, 'Mot de passe incorrect. Vérifiez-le.')).toBeVisible();
  await password.fill(PASSWORD);
  await button(app, 'Continuer').click();
  await expect(text(app, 'Nouveau code')).toBeVisible();
  await button(app, 'Fermer').click();

  await button(app, 'Modifier le mot de passe').click();
  await app.getByLabel('Mot de passe actuel').fill('mauvais');
  await app.getByLabel('Nouveau mot de passe').fill('zemi');
  await button(app, 'Enregistrer le mot de passe').click();
  await expect(text(app, /Il manque 4.caractères/)).toBeVisible();
  await app.getByLabel('Nouveau mot de passe').fill('zemidjan-2026');
  await button(app, 'Enregistrer le mot de passe').click();
  await expect(text(app, 'Mot de passe incorrect. Vérifiez-le.')).toBeVisible();
  await app.getByLabel('Mot de passe actuel').fill(PASSWORD);
  await button(app, 'Enregistrer le mot de passe').click();
  await expect(text(app, 'Mot de passe modifié.')).toBeVisible();
  expect(api.password).toBe('zemidjan-2026');
});
