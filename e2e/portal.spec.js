const { test, expect } = require('@playwright/test');

test.describe('ATEA Portal E2E', () => {
  test('loads the login portal and toggles auth modes', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByText('Portail de Gestion des Besoins')).toBeVisible();

    await page.getByText("S'inscrire ici").click();
    await expect(page.getByText('Créer un Compte')).toBeVisible();

    await page.getByText('Se connecter').click();
    await page.getByText('Mot de passe oublié ?').click();
    await expect(page.getByRole('button', { name: 'Envoyer le code' })).toBeVisible();
  });

  test('shows error banner on invalid login', async ({ page }) => {
    test.setTimeout(60000);
    await page.goto('/');

    await page.getByPlaceholder('nom@atea.tn').fill('invalid-user@atea.tn');
    await page.getByPlaceholder('••••••••').fill('WrongPass123');
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page.locator('.error-banner')).toBeVisible({ timeout: 45000 });
  });
});