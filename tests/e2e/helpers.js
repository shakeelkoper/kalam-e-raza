import { expect } from '@playwright/test'
// The app fetches data.json and builds its index before the first view; wait for the real header, not the splash.
export async function open(page, hash = '') {
  await page.goto('./' + (hash ? '#' + hash : ''))
  await expect(page.getByRole('link', { name: 'Search' }).first()).toBeVisible()
}
