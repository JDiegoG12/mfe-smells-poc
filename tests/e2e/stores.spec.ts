import { expect, test } from '@playwright/test';

/** One entry per store under test, with the port its shell listens on. */
const STORES = [
  { name: 'store-clean', shellPort: 3000 },
  { name: 'store-antipatterns', shellPort: 3100 },
] as const;

for (const store of STORES) {
  test.describe(store.name, () => {
    const shellUrl = `http://localhost:${String(store.shellPort)}/`;

    test('the shell loads and shows the cart summary in the header', async ({ page }) => {
      await page.goto(shellUrl);

      // The shell is served under its versioned path and the root redirects there.
      await expect(page).toHaveURL(/\/shell\/1\.0\.0\//);
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Tienda');

      // MiniCart belongs to the cart micro frontend: seeing it proves the host
      // composed a remote fragment into its own header.
      await expect(page.getByTestId('mini-cart')).toBeVisible();
      await expect(page.getByTestId('mini-cart-count')).toHaveText('0');
    });

    test('the catalogue screen lists products', async ({ page }) => {
      await page.goto(shellUrl);
      await page.getByTestId('nav-catalog').click();

      await expect(page.getByTestId('catalog-screen')).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Catalogo' })).toBeVisible();
      expect(await page.getByTestId('product-card').count()).toBeGreaterThan(0);
    });

    test('the cart screen loads and reacts to the catalogue event', async ({ page }) => {
      await page.goto(shellUrl);

      // Adding from the catalogue only dispatches a browser CustomEvent.
      await page.getByTestId('nav-catalog').click();
      await expect(page.getByTestId('catalog-screen')).toBeVisible();
      await page.getByTestId('product-card').first().getByRole('button').click();
      await expect(page.getByTestId('mini-cart-count')).toHaveText('1');

      await page.getByTestId('nav-cart').click();
      await expect(page.getByTestId('cart-screen')).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Carrito' })).toBeVisible();
    });

    test('the account screen shows the profile', async ({ page }) => {
      await page.goto(shellUrl);
      await page.getByTestId('nav-account').click();

      await expect(page.getByTestId('account-screen')).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Mi cuenta' })).toBeVisible();
      await expect(page.getByTestId('account-screen')).toContainText('Juan Diego Gomez');
    });
  });
}
