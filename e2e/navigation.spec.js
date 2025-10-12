const { test, expect } = require('@playwright/test');

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authentication
    await page.goto('/login');
  });

  test('should navigate through main pages', async ({ page }) => {
    const pages = [
      '/',
      '/recipes',
      '/rotation',
      '/reports',
      '/users',
      '/settings',
    ];

    for (const path of pages) {
      await page.goto(path);
      await expect(page).toHaveURL(path);
    }
  });

  test('sidebar should be visible on desktop', async ({ page, viewport }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    await expect(page.locator('text=DinnerRotation')).toBeVisible();
  });

  test('should show mobile menu button on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    const menuButton = page.locator('button').first();
    await expect(menuButton).toBeVisible();
  });
});
