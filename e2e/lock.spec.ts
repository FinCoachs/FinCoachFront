import type { Page } from '@playwright/test';
import { button, expect, signIn, test, text } from './fixtures';
import { CODE } from './mockApi';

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
