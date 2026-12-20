// Reader details (#details; ia.md §9): asked once on first open with Skip, never in front of a shared verse, kept on
// the phone and sent to the editor's Sheet (answered here by page.route), changed or removed from Your details.
import { test, expect } from '@playwright/test'
import { open, KNOWN, READER_KEY, COLL_KEY, SHEET_URL, catchSheet } from './helpers.js'

const mainNav = (page) => page.getByRole('navigation', { name: 'Main' }).locator('visible=true')
const h1 = (page) => page.getByRole('heading', { level: 1 })
const welcome = (page) => page.getByRole('heading', { name: 'Welcome. Who is reading?' })
const stored = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), READER_KEY)
const goTo = (page, hash) => page.evaluate((h) => { location.hash = h }, hash)

test('first open asks once: Skip for now lands on the page, and it never shows again', async ({ page }) => {
  const sent = await catchSheet(page)
  await open(page, '', 'new')
  await expect(mainNav(page)).toHaveCount(0) // no tabs: the two ways on are Save and Skip
  await expect(page.getByRole('button', { name: 'Skip', exact: true })).toBeInViewport()
  await expect(page).toHaveTitle('Welcome · Kalam-e-Raza')
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab') // skip link, the site's name, then Skip: before any field
  await expect(page.getByRole('button', { name: 'Skip', exact: true })).toBeFocused()
  await page.getByRole('button', { name: 'Skip for now' }).click()
  await expect(h1(page)).toContainText('The na’at of Ala Hazrat')
  await expect(h1(page)).toBeFocused()
  await expect(mainNav(page).getByRole('link', { name: 'Collections (locked)' })).toBeVisible()
  await page.reload()
  await expect(mainNav(page).getByRole('link', { name: 'Search' })).toBeVisible()
  await expect(welcome(page)).toHaveCount(0)
  expect(sent).toHaveLength(0) // skipping sends nothing
})

test('first open: details are checked, kept on the phone and sent to the editor once', async ({ page }) => {
  const sent = await catchSheet(page)
  await open(page, 'occasions', 'new')
  const save = page.getByRole('button', { name: 'Save and continue' })
  await save.click()
  await expect(page.getByText('Enter your name: 2 letters or more.')).toBeVisible()
  await expect(page.getByLabel('Your name')).toBeFocused()
  await page.getByLabel('Your name').fill('Bilal Ahmed')
  await save.click()
  await expect(page.getByText('Add a phone number or an email: one is enough.')).toBeVisible()
  await page.getByLabel(/Phone number/).fill('12')
  await save.click()
  await expect(page.getByText(/Check the phone number/)).toBeVisible()
  await expect(page.getByLabel('Your name')).toHaveValue('Bilal Ahmed') // what was typed is kept
  await page.getByLabel(/Phone number/).fill('(082) 555-0142')
  await save.click()

  await expect(h1(page)).toHaveText('Occasions') // the page first asked for
  await expect(page.getByRole('status').filter({ hasText: 'Collections and Report a problem are unlocked' })).toBeVisible()
  await expect(mainNav(page).getByRole('link', { name: 'Collections', exact: true })).toBeVisible()
  await expect.poll(() => sent.length).toBe(1)
  expect(sent[0]).toMatchObject({ kind: 'reader', name: 'Bilal Ahmed', phone: '(082) 555-0142', email: '', via: 'welcome', again: false })
  expect(sent[0].rid).toMatch(/^r[a-z0-9]+$/)
  await expect.poll(async () => (await stored(page)).sent).toBe(true)
  await page.reload()
  await expect(h1(page)).toHaveText('Occasions')
  expect(sent).toHaveLength(1) // not sent again
})

test('a shared verse is never behind the details page; its invitation leads there and back', async ({ page }) => {
  await open(page, 'k-1-1-s3', 'new')
  await expect(page.locator('#s3')).toHaveClass(/target/)
  const tip = page.getByRole('complementary', { name: 'Tip' })
  await expect(tip).toContainText('New here?')
  await tip.getByRole('link', { name: 'Add your details' }).click()
  await expect(welcome(page)).toBeVisible()
  await page.getByRole('button', { name: 'Skip', exact: true }).click()
  await expect(page).toHaveURL(/#k-1-1-s3$/) // back at the verse
  await expect(tip).toHaveCount(0)
  await goTo(page, 'fav')
  await expect(h1(page)).toHaveText('Fav') // asked once: the next page is not gated
})

test('dismissing the invitation, Esc and Back all count as Skip', async ({ page }) => {
  await open(page, 'k-1-1', 'new')
  await page.getByRole('button', { name: 'Dismiss this tip' }).click()
  await expect(h1(page)).toBeFocused()
  expect(await stored(page)).toEqual({ skipped: true })
  await goTo(page, 'fav')
  await expect(h1(page)).toHaveText('Fav')

  // Esc on the first-open page
  await page.evaluate((k) => localStorage.removeItem(k), READER_KEY)
  await page.reload()
  await expect(welcome(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(h1(page)).toHaveText('Fav')
  expect(await stored(page)).toEqual({ skipped: true })

  // Back from the first-open page
  await page.evaluate((k) => localStorage.removeItem(k), READER_KEY)
  await goTo(page, 'k-1-1')
  await page.reload()
  await expect(page.locator('#s1')).toBeVisible()
  await goTo(page, 'occasions')
  await expect(welcome(page)).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(/#k-1-1$/)
  await goTo(page, 'occasions')
  await expect(h1(page)).toHaveText('Occasions')
})

test('Your details: a change replaces the earlier row; removing locks again, keeps collections and asks the editor to delete', async ({ page }) => {
  const sent = await catchSheet(page)
  await open(page, '', KNOWN, { [COLL_KEY]: [{ id: 'c1', title: 'Milad at the masjid', k: ['1-1', '1-2'], at: 1 }] })
  await page.getByRole('contentinfo').getByRole('link', { name: 'Your details' }).click()
  await expect(h1(page)).toHaveText('Your details')
  await expect(page.getByLabel('Your name')).toHaveValue('Bilal Ahmed')
  await page.getByLabel('Email').fill('bilal@example.org')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect.poll(() => sent.length).toBe(1)
  expect(sent[0]).toMatchObject({ kind: 'reader', rid: KNOWN.id, email: 'bilal@example.org', again: true })

  await page.getByRole('button', { name: 'Remove my details' }).click()
  const dlg = page.getByRole('dialog', { name: 'Remove your details?' })
  await expect(dlg).toContainText('Milad at the masjid')
  await expect(dlg).toContainText('The editor is asked to delete your name, phone and email')
  await page.keyboard.press('Escape') // Esc keeps them
  await expect(dlg).toHaveCount(0)
  expect((await stored(page)).name).toBe('Bilal Ahmed')
  await page.getByRole('button', { name: 'Remove my details' }).click()
  await dlg.getByRole('button', { name: 'Remove', exact: true }).click()
  await expect(h1(page)).toHaveText('Add your details')
  await expect(page.getByLabel('Your name')).toHaveValue('')
  await expect.poll(() => sent.length).toBe(2)
  expect(sent[1]).toEqual({ kind: 'reader', rid: KNOWN.id, remove: true })
  await expect.poll(() => stored(page)).toEqual({ skipped: true })

  // Collections lock again; the reader's own collection is still listed and can be read, not changed
  await mainNav(page).getByRole('link', { name: 'Collections (locked)' }).click()
  await page.getByRole('link', { name: /Milad at the masjid/ }).click()
  await expect(h1(page)).toHaveText('Milad at the masjid')
  await expect(page.locator('.olist > li')).toHaveCount(2)
  await expect(page.getByRole('button', { name: /^Edit/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Unlock Collections' })).toBeVisible()
})

test('with no signal the details still unlock, and are sent when the reader next opens the site', async ({ page }) => {
  await catchSheet(page, true)
  await open(page, 'collections', 'new')
  await page.getByLabel('Your name').fill('Bilal Ahmed')
  await page.getByLabel('Email').fill('bilal@example.org')
  await page.getByRole('button', { name: 'Save and continue' }).click()
  await expect(h1(page)).toHaveText('Collections')
  await expect(page.getByText('Private: kept on this phone only.')).toBeVisible()
  expect((await stored(page)).sent).toBe(false)

  await page.unroute(SHEET_URL)
  const sent = await catchSheet(page)
  await page.reload()
  await expect.poll(() => sent.length).toBe(1)
  expect(sent[0]).toMatchObject({ kind: 'reader', email: 'bilal@example.org', via: 'welcome' })
  await expect.poll(async () => (await stored(page)).sent).toBe(true)
})
