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

  await page.getByRole('button', { name: 'Couplet 4: Fav, copy, share or report' }).click()
  await expect(page.locator('#s4 .fav')).toBeVisible()
  await expect(page.locator('#s2 .fav')).toHaveCount(0)

  await page.locator('#s4 .fav').click()
  await page.getByRole('button', { name: 'Couplet 1: Fav, copy, share or report' }).click()
  await expect(page.locator('#s4 .saved')).toBeVisible() // a saved couplet keeps a small heart when closed
})

// A couplet's link must be reachable, not only openable, and the verse travels with it: Share sends one text,
// verse + "— poet, kalaam" + link, through the phone's share sheet, or copies that text where it can't share.
test('Share sends the verse with its link, and that link opens at the couplet', async ({ page, context }) => {
  await page.addInitScript(() => { window.__shared = null; navigator.share = async (d) => { window.__shared = d } })
  await page.goto('./#k-1-1')
  const verse = (await page.locator('#s3 .ln').first().textContent()).trim()
  await page.getByRole('button', { name: 'Couplet 3: Fav, copy, share or report' }).click()
  await page.getByRole('button', { name: 'Share couplet 3' }).click()
  const shared = await page.evaluate(() => window.__shared)
  expect(shared.url).toBeUndefined() // the link rides inside the text, so no app can drop the verse
  expect(shared.text).toContain(verse)
  expect(shared.text).toMatch(/\n— .+, .+\nhttp.*#k-1-1-s3$/)

  // No share sheet (a desktop browser): the same text is copied
  const p2 = await context.newPage()
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await p2.addInitScript(() => { delete Navigator.prototype.share; delete navigator.share })
  await p2.goto('./#k-1-1')
  await p2.getByRole('button', { name: 'Couplet 3: Fav, copy, share or report' }).click()
  await p2.getByRole('button', { name: 'Share couplet 3' }).click()
  await expect(p2.locator('#s3').getByText('Copied with link')).toBeVisible()
  const copied = await p2.evaluate(() => navigator.clipboard.readText())
  expect(copied).toBe(shared.text)

  // The link opens the kalaam at that couplet, picked and in view
  const p3 = await context.newPage()
  await p3.goto(copied.split('\n').pop())
  await expect(p3.locator('#s3')).toHaveClass(/target/)
  await expect(p3.locator('#s3')).toBeInViewport()
})
