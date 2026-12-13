// J2 Understand: tap an underlined word for its meaning, close it, and keep reading where you were.
import { test, expect } from '@playwright/test'
import { open } from './helpers.js'

test('look up a word in a couplet', async ({ page }) => {
  await open(page, 'k-1-1')
  const word = page.locator('#s1 button.w').first()
  const text = (await word.textContent()).trim()
  await word.click()

  const sheet = page.getByRole('dialog')
  await expect(sheet).toBeVisible()
  await expect(sheet.getByRole('heading', { level: 2 })).toBeVisible()
  await expect(word).toHaveClass(/\bon\b/) // the word stays marked while its meaning is open
  await expect(page.locator('main')).toHaveJSProperty('inert', true)

  await page.keyboard.press('Escape')
  await expect(sheet).toBeHidden()
  await expect(word).toBeFocused() // focus goes back to the word
  expect(text.length).toBeGreaterThan(0)
})

test('Fav and Copy show only under the picked couplet', async ({ page }) => {
  await open(page, 'k-1-1-s2')
  await expect(page.locator('#s2 .fav')).toBeVisible() // the linked couplet starts picked
  await expect(page.locator('#s1 .fav')).toHaveCount(0)

  await page.getByRole('button', { name: 'Couplet 4: Fav or copy' }).click()
  await expect(page.locator('#s4 .fav')).toBeVisible()
  await expect(page.locator('#s2 .fav')).toHaveCount(0)

  await page.locator('#s4 .fav').click()
  await page.getByRole('button', { name: 'Couplet 1: Fav or copy' }).click()
  await expect(page.locator('#s4 .saved')).toBeVisible() // a saved couplet keeps a small heart when closed
})
