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

  await page.getByRole('button', { name: 'Couplet 4: Fav, copy or share' }).click()
  await expect(page.locator('#s4 .fav')).toBeVisible()
  await expect(page.locator('#s2 .fav')).toHaveCount(0)

  await page.locator('#s4 .fav').click()
  await page.getByRole('button', { name: 'Couplet 1: Fav, copy or share' }).click()
  await expect(page.locator('#s4 .saved')).toBeVisible() // a saved couplet keeps a small heart when closed
})

// A couplet's link must be reachable, not only openable: Share sends it through the phone's share sheet,
// or copies it where the browser can't share, and the link opens at that couplet.
test('Share gives a couplet its own link, and that link opens at the couplet', async ({ page, context, baseURL }) => {
  await page.addInitScript(() => { window.__shared = null; navigator.share = async (d) => { window.__shared = d } })
  await page.goto('./#k-1-1')
  await page.getByRole('button', { name: 'Couplet 3: Fav, copy or share' }).click()
  await page.getByRole('button', { name: 'Share couplet 3' }).click()
  const shared = await page.evaluate(() => window.__shared)
  expect(shared.url).toMatch(/#k-1-1-s3$/)
  expect(shared.text).toContain('—') // the verse, then "— poet, title"

  // No share sheet (a desktop browser): the link is copied instead
  const p2 = await context.newPage()
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await p2.addInitScript(() => { delete Navigator.prototype.share; delete navigator.share })
  await p2.goto('./#k-1-1')
  await p2.getByRole('button', { name: 'Couplet 3: Fav, copy or share' }).click()
  await p2.getByRole('button', { name: 'Share couplet 3' }).click()
  await expect(p2.locator('#s3').getByText('Link copied')).toBeVisible()
  const link = await p2.evaluate(() => navigator.clipboard.readText())
  expect(link).toBe(shared.url)

  // The link opens the kalaam at that couplet, picked and in view
  const p3 = await context.newPage()
  await p3.goto(link)
  await expect(p3.locator('#s3')).toHaveClass(/target/)
  await expect(p3.locator('#s3')).toBeInViewport()
})
