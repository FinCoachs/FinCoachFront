import { type Page, test as base, expect } from '@playwright/test';
import { NOW, PASSWORD, mockApi } from './mockApi';

type Fixtures = {
  api: Awaited<ReturnType<typeof mockApi>>;
  /** Page ouverte sur l'accueil, sans session. */
  app: Page;
};

export const test = base.extend<Fixtures>({
  api: async ({ page }, provide) => provide(await mockApi(page)),
  app: async ({ page, api: _api }, provide) => {
    const crashes: string[] = [];
    page.on('pageerror', (e) => crashes.push(e.message));
    // `install` laisse le temps s'écouler : une horloge figée bloquerait les animations
    await page.clock.install({ time: NOW });
    await page.goto('/');
    await provide(page);
    expect(crashes, 'erreurs JavaScript dans la page').toEqual([]);
  },
});

export { expect };

/** Les onglets déjà ouverts restent dans la page : on ne cherche que ce qui est visible. */
export const text = (page: Page, value: string | RegExp) =>
  page.getByText(value).filter({ visible: true }).first();
export const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name }).filter({ visible: true }).first();
export const openTab = (page: Page, name: string) => page.getByRole('tab', { name }).click();

export const submitLogin = async (page: Page, password = PASSWORD) => {
  await page.getByLabel('E-mail').fill('awa@test.dev');
  await page.getByLabel('Mot de passe', { exact: true }).fill(password);
  await button(page, 'Se connecter').click();
};

/** Connecte l'utilisateur et attend toutes ses données : aucune requête ne reste en vol. */
export const signIn = async (page: Page) => {
  await button(page, "J'ai déjà un compte").click();
  await submitLogin(page);
  for (const loaded of ['Bonjour, Awa', 'BOA Bénin', 'À surveiller', 'Marché Dantokpa']) {
    await expect(text(page, loaded)).toBeVisible();
  }
  await expect(button(page, 'Alertes, 1 non lue')).toBeVisible();
};
