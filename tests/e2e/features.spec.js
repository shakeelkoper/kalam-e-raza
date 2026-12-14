// Features (#features): a reader finds everything the app does, in detail, from the footer of any page.
// The theme menu (top bar, every page): Auto, Light or Dark, kept on this device and applied before first paint.
import { test, expect } from '@playwright/test'
import { open } from './helpers.js'

test('Features opens from the footer and describes every part of the app from the data', async ({ page }) => {
  await open(page)
  await page.locator('footer').getByRole('link', { name: 'Features' }).click()
  await expect(page).toHaveURL(/#features$/)
  await expect(page).toHaveTitle('Features · Kalam-e-Raza')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Features')

  for (const h of ['Find a kalaam', 'Read and understand', 'Recite', 'Keep and share', 'Offline and private'])
    await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible()
  for (const term of ['Search by what you remember', 'For an occasion', 'Word meanings', 'Light and dark theme', 'Fav', 'Works offline'])
    await expect(page.locator('dt', { hasText: new RegExp('^' + term + '$') })).toBeVisible()

  // Counts and names come from the data, not from the copy
  const data = await (await page.request.get('./data.json')).json()
  await expect(page.getByText(`${data.poems.length} kalaam by Ala Hazrat`)).toBeVisible()
  const occ = data.themes.filter(t => t.g === 'Occasions')
  await expect(page.locator('dd', { hasText: `opens on ${occ.length} occasions` })).toContainText(occ[0].name)

  // Drafts stay labelled (CLAUDE.md content rules)
  await expect(page.locator('main .draft')).toContainText('awaiting checking by a scholar')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

  // Back names Home, and About points here too
  await expect(page.locator('.back:visible')).toContainText('Home')
  await open(page, 'about')
  await page.getByRole('link', { name: 'Every feature, in detail' }).click()
  await expect(page).toHaveURL(/#features$/)
})

test('the theme menu sets Light or Dark, keeps it after a reload, and Auto follows the phone again', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await open(page)
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  const btn = page.getByRole('button', { name: /^Theme: / })
  await expect(btn).toHaveAccessibleName('Theme: Auto')
  const light = await bg()

  await btn.click()
  await expect(btn).toHaveAttribute('aria-expanded', 'true')
  await page.getByRole('radio', { name: /Dark/ }).click({ force: true }) // the radio is visually hidden inside its label
  await expect(btn).toHaveAttribute('aria-expanded', 'false')
  await expect(btn).toHaveAccessibleName('Theme: Dark')
  const dark = await bg()
  expect(dark).not.toBe(light)
  expect(await page.evaluate(() => localStorage.getItem('kalam-e-raza.theme.v1'))).toBe('dark')

  // Kept after a reload, and set before the app paints: the html carries it before React runs
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('button', { name: 'Theme: Dark' })).toBeVisible()
  expect(await bg()).toBe(dark)
  expect(await page.locator('meta[name=theme-color]').first().getAttribute('content')).toBe('#0b2e21')

  // Auto follows the phone again, and forgets the saved choice
  await page.getByRole('button', { name: 'Theme: Dark' }).click()
  await page.getByRole('radio', { name: /Auto/ }).click({ force: true })
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./)
  expect(await bg()).toBe(light)
  expect(await page.evaluate(() => localStorage.getItem('kalam-e-raza.theme.v1'))).toBeNull()
})

test('the theme menu works by keyboard: arrows preview, Esc closes and returns focus', async ({ page }) => {
  await open(page)
  const btn = page.getByRole('button', { name: /^Theme: / })
  await btn.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('radio', { name: /Auto/ })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.getByRole('group', { name: 'Theme' })).toBeVisible() // an arrow previews; the menu stays open
  await page.keyboard.press('Escape')
  await expect(page.getByRole('group', { name: 'Theme' })).toHaveCount(0)
  await expect(btn).toBeFocused()
  await expect(btn).toHaveAccessibleName('Theme: Light')
})

test('the theme menu closes on a tap outside', async ({ page }) => {
  await open(page, 'features')
  await page.getByRole('button', { name: /^Theme: / }).click()
  await expect(page.getByRole('group', { name: 'Theme' })).toBeVisible()
  await page.mouse.click(12, 600) // the page's left edge: on a phone the open menu covers the heading's middle
  await expect(page.getByRole('group', { name: 'Theme' })).toHaveCount(0)
})
