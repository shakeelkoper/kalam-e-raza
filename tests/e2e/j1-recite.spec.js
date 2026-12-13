// J1 Recite it right: open a kalaam, make the verse bigger, recite couplet by couplet, and come back where you were.
import { test, expect } from '@playwright/test'
import { open } from './helpers.js'

test('recite a kalaam from a shared couplet link', async ({ page }) => {
  await open(page, 'k-1-1-s3')
  await expect(page).toHaveTitle(/^Couplet 3 · .+ · Kalam-e-Raza$/)
  await expect(page.locator('#s3')).toHaveClass(/target/)

  // A+ grows the verse and is remembered on the device
  const verse = page.locator('#s3 .v')
  const before = parseFloat(await verse.evaluate(el => getComputedStyle(el).fontSize))
  await page.getByRole('button', { name: /larger verse text/ }).click()
  expect(parseFloat(await verse.evaluate(el => getComputedStyle(el).fontSize))).toBeGreaterThan(before)

  // Recite opens on the linked couplet, which is lit
  await page.getByRole('button', { name: 'Recite' }).click()
  const recite = page.getByRole('dialog', { name: /^Recite: / })
  await expect(recite).toBeVisible()
  await expect(recite.locator('.rcount')).toHaveText(/^3 \/ \d+$/)
  await expect(recite.locator('[aria-current="step"]')).toHaveAttribute('data-i', '2')

  // Next steps on; tapping a dimmed couplet lights it; tapping the lit one moves to the next
  await recite.getByRole('button', { name: 'Next' }).click()
  await expect(recite.locator('.rcount')).toHaveText(/^4 \//)
  await recite.locator('[data-i="0"]').click({ position: { x: 4, y: 4 } })
  await expect(recite.locator('.rcount')).toHaveText(/^1 \//)
  await recite.locator('[data-i="0"]').click({ position: { x: 4, y: 4 } })
  await expect(recite.locator('.rcount')).toHaveText(/^2 \//)

  // The page behind is inert while reciting, and Done returns to it
  await expect(page.locator('header')).toHaveJSProperty('inert', true)
  await recite.getByRole('button', { name: 'Done' }).click()
  await expect(recite).toBeHidden()
  await expect(page.locator('header')).toHaveJSProperty('inert', false)
})
