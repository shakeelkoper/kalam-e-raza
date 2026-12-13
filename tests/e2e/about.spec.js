// About: a first-time visitor finds what the site is, who it covers, how to use it and how far to trust it,
// from the footer of any page.
import { test, expect } from '@playwright/test'
import { open } from './helpers.js'

test('About opens from the footer and says what the site is and how far to trust it', async ({ page }) => {
  await open(page)
  await page.locator('footer').getByRole('link', { name: 'About this site' }).click()
  await expect(page).toHaveURL(/#about$/)
  await expect(page).toHaveTitle('About · Kalam-e-Raza')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About Kalam-e-Raza')

  // Every collection is listed, each a link to its poet page; counts come from the data
  const data = await (await page.request.get('./data.json')).json()
  const poets = page.locator('main a.row[href^="#poet-"]')
  await expect(poets).toHaveCount(data.collections.length)
  await expect(page.getByText(`${data.poems.length} kalaam by Ala Hazrat and ${data.collections.length - 1} poets`)).toBeVisible()
  await expect(poets.first()).toContainText('Hadaiq-e-Bakhshish')

  for (const h of ['Poets and collections', 'How to use it', 'How far to trust it'])
    await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible()
  for (const term of ['Word meanings', 'Search', 'Recite', 'Fav'])
    await expect(page.locator('dt', { hasText: new RegExp('^' + term + '$') }).first()).toBeVisible()

  // Drafts are labelled as drafts (CLAUDE.md content rules)
  await expect(page.locator('main .draft')).toContainText('awaiting checking by a scholar')

  // No sideways scroll at phone width
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

  // A poet row leads into the library
  await poets.nth(1).click()
  await expect(page).toHaveURL(/#poet-hr$/)
})
