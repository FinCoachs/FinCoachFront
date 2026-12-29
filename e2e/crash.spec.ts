import { expect, openTab, signIn, test, text } from './fixtures';
import { NOW } from './mockApi';

test('plantage : signalé, sans aucune donnée de l’utilisateur', async ({ page, api }) => {
  await page.clock.install({ time: NOW });
  await page.goto('/');
  await signIn(page);
  await openTab(page, 'Opérations');
  await expect(text(page, 'Zem du mois')).toBeVisible();

  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error('plantage simulé');
    });
  });
  await expect.poll(() => api.crashReports.join('\n')).toContain('plantage simulé');

  const sent = api.crashReports.join('\n');
  for (const secret of ['Awa', 'awa@test.dev', 'jeton-de-test', 'Dantokpa', '/transactions', 'breadcrumbs']) {
    expect(sent).not.toContain(secret);
  }
});
