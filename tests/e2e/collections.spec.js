// Collections (#collections, #collection-<id>; ia.md §9): a reciter's programme for a gathering. Locked until the
// reader gives their details; then titled, ordered lists of kalaam kept on the phone. This is J3 Choose, carried
// through to "these, in this order, for that day".
import { test, expect } from '@playwright/test'
import { open, KNOWN, FAV_KEY, COLL_KEY, catchSheet } from './helpers.js'

const h1 = (page) => page.getByRole('heading', { level: 1 })
const tip = (page) => page.getByRole('complementary', { name: 'Tip' })
const goTo = (page, hash) => page.evaluate((h) => { location.hash = h }, hash)
const FAV3 = { [FAV_KEY]: { s: [], k: ['1-3', '1-2', '1-1'] } }
const fillDetails = async (dlg) => { await dlg.getByLabel('Your name').fill('Bilal Ahmed'); await dlg.getByLabel('Email').fill('bilal@example.org') }

test('unlock from the Collections tab, title the Fav kalaam, put them in order, and undo a removal', async ({ page }) => {
  const sent = await catchSheet(page)
  await open(page, 'collections', 'skipped', FAV3)
  await expect(h1(page)).toHaveText('Collections')
  const shelf = page.getByRole('region', { name: 'Your first collection' })
  await expect(shelf.getByRole('listitem')).toHaveCount(3) // the reader's own Fav kalaam, readable
  await expect(shelf).toContainText('From your Fav · 3 kalaam')
  await expect(page.getByText('Why ask?')).toBeVisible()

  await page.getByRole('button', { name: 'Unlock Collections' }).click()
  const dlg = page.getByRole('dialog', { name: 'Unlock Collections' })
  await fillDetails(dlg)
  await dlg.getByRole('button', { name: 'Unlock', exact: true }).click()
  await expect(dlg).toHaveCount(0)
  await expect(h1(page)).toBeFocused()
  await expect.poll(() => sent.length).toBe(1)
  expect(sent[0]).toMatchObject({ kind: 'reader', name: 'Bilal Ahmed', via: 'collections' })

  // The same shelf, now open: the promise made while locked is kept
  const create = page.getByRole('button', { name: 'Create with these 3 kalaam' })
  await create.click()
  await expect(page.getByText('Give it a title first.')).toBeVisible()
  await page.getByLabel('Title', { exact: true }).fill('Milad at the masjid')
  await create.click()
  const row = page.getByRole('link', { name: /Milad at the masjid/ })
  await expect(row).toContainText('3 kalaam')
  await expect(row).toBeFocused()
  await row.click()
  await expect(page).toHaveURL(/#collection-c/)
  await expect(h1(page)).toHaveText('Milad at the masjid')

  const titles = page.locator('.olist .t')
  const [a, b, c] = await titles.allTextContents()
  await page.getByRole('button', { name: 'Edit and reorder' }).click()
  await page.getByRole('button', { name: `Move ${c} up`, exact: true }).click()
  await expect(titles).toHaveText([a, c, b])
  await page.getByRole('button', { name: `Remove ${a}`, exact: true }).click()
  await expect(titles).toHaveText([c, b])
  await expect(page.getByRole('button', { name: 'Undo' })).toBeFocused() // the way back is one key away
  await page.keyboard.press('Enter')
  await expect(titles).toHaveText([a, c, b])
  await page.reload()
  await expect(titles).toHaveText([a, c, b]) // kept on the phone
  expect(sent).toHaveLength(1) // collections are never sent

  await page.getByRole('button', { name: 'Edit and reorder' }).click()
  await page.getByLabel('Rename').fill('Urs programme')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(h1(page)).toHaveText('Urs programme')
  await expect(page).toHaveTitle('Urs programme · Kalam-e-Raza') // the tab's name follows the rename
  await page.getByRole('button', { name: 'Delete this collection' }).click()
  await page.getByRole('dialog', { name: 'Delete this collection?' }).getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page).toHaveURL(/#collections$/)
  await expect(page.getByRole('link', { name: /Urs programme/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('link', { name: /Urs programme/ })).toBeVisible()
})

test('Add to collection on a kalaam: locked asks for details first, then adds, and the button says where it stands', async ({ page }) => {
  await catchSheet(page)
  await open(page, 'k-1-2')
  await page.getByRole('button', { name: 'Add to collection (locked: needs your details)' }).click()
  const who = page.getByRole('dialog', { name: 'Unlock Collections' })
  await fillDetails(who)
  await who.getByRole('button', { name: 'Unlock', exact: true }).click()

  const sheet = page.getByRole('dialog', { name: 'Add to collection' }) // the intent survives the gate
  await expect(sheet).toBeVisible()
  await sheet.getByLabel('Title', { exact: true }).fill('Friday mehfil')
  await sheet.getByRole('button', { name: 'Create and add' }).click()
  await expect(sheet.getByRole('status')).toHaveText('Added to “Friday mehfil”')
  await expect(sheet.getByRole('checkbox', { name: /Friday mehfil/ })).toBeChecked()
  await sheet.getByRole('button', { name: 'Done' }).click()
  await expect(page.getByRole('button', { name: 'In 1 collection' })).toBeVisible()

  await goTo(page, 'collections')
  await page.getByRole('link', { name: /Friday mehfil/ }).click()
  await expect(page.locator('.olist > li')).toHaveCount(1)
  await page.locator('.olist a').click()
  await expect(page).toHaveURL(/#k-1-2$/)
  await page.locator('.back:visible').click() // Back names the collection and returns to it
  await expect(h1(page)).toHaveText('Friday mehfil')
})

test('inside a collection, the Fav kalaam not yet in it are offered, and focus follows each one added', async ({ page }) => {
  await open(page, 'collection-c1', KNOWN, { [COLL_KEY]: [{ id: 'c1', title: 'Urs', k: ['1-1'], at: 1 }], ...FAV3 })
  await expect(h1(page)).toHaveText('Urs')
  const add = page.locator('.addk')
  await expect(add).toHaveCount(2)
  await add.first().click()
  await expect(page.locator('.olist > li')).toHaveCount(2)
  await expect(add).toHaveCount(1)
  await expect(add.first()).toBeFocused()
  await add.first().click()
  await expect(page.getByText('Every kalaam in your Fav is already here.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Add kalaam' })).toBeFocused()
})

test('a kalaam opened from a collection steps through it in the reader’s order, and Back returns to the collection', async ({ page }) => {
  await open(page, 'collection-c1', KNOWN, { [COLL_KEY]: [{ id: 'c1', title: 'Milad at the masjid', k: ['1-3', 'hr-1', '1-1'], at: 1 }] })
  await page.locator('.olist a').first().click()
  await expect(page).toHaveURL(/#k-1-3$/)
  const where = page.locator('.cnav')
  await expect(where).toContainText('Milad at the masjid')
  await expect(where).toContainText('1 of 3')
  await expect(page.getByRole('link', { name: /Previous in collection/ })).toHaveCount(0)
  await page.getByRole('link', { name: /Next in collection/ }).click()
  await expect(page).toHaveURL(/#k-hr-1$/) // the collection's order, not the book's
  await expect(where).toContainText('2 of 3')
  await page.getByRole('link', { name: /Next in collection/ }).click()
  await expect(page).toHaveURL(/#k-1-1$/)
  await expect(where).toContainText('3 of 3')
  await expect(page.getByRole('link', { name: /Next in collection/ })).toHaveCount(0)
  await page.getByRole('link', { name: /Previous in collection/ }).click()
  await expect(page).toHaveURL(/#k-hr-1$/)
  await expect(page.locator('.back:visible')).toHaveText('Milad at the masjid')
  await page.locator('.back:visible').click() // one Back, however many were stepped through
  await expect(page).toHaveURL(/#collection-c1$/)
  await expect(h1(page)).toHaveText('Milad at the masjid')

  // The same kalaam opened any other way keeps the book's Previous and Next
  await goTo(page, 'poet-hr')
  await expect(h1(page)).toHaveText('Hasan Raza')
  await page.locator('main a.row').first().click()
  await expect(page).toHaveURL(/#k-hr-1$/)
  await expect(page.getByRole('link', { name: /^Next/ })).toBeVisible()
  await expect(page.locator('.cnav')).toHaveCount(0)
})

test('a collection that isn’t on this phone says so, with a way on', async ({ page }) => {
  await open(page, 'collection-nope', KNOWN)
  await expect(h1(page)).toHaveText('This collection isn’t on this phone')
  await page.locator('main .state a.btn').click()
  await expect(h1(page)).toHaveText('Collections')
  await expect(page.getByText('No collections yet')).toBeVisible()
})

test('hints toward Collections: one card a page, dismissed for good, the rest quiet for a week, none once unlocked', async ({ page }) => {
  await open(page, 'fav', 'skipped', FAV3)
  await expect(tip(page)).toContainText('3 kalaam kept.')
  await goTo(page, 'theme-milad')
  await expect(tip(page)).toContainText('Reciting at a gathering?')
  await goTo(page, '')
  await expect(tip(page)).toContainText('3 kalaam in your Fav.')
  await expect(tip(page)).toHaveCount(1)
  await page.getByRole('button', { name: 'Dismiss this tip' }).click()
  await expect(tip(page)).toHaveCount(0)
  await goTo(page, 'fav')
  await expect(h1(page)).toHaveText('Fav')
  await expect(tip(page)).toHaveCount(0)
  await page.reload()
  await expect(h1(page)).toHaveText('Fav')
  await expect(tip(page)).toHaveCount(0)
})

test('a reader who gave their details sees no hint cards and no locks', async ({ page }) => {
  await open(page, 'fav', KNOWN, FAV3)
  await expect(h1(page)).toHaveText('Fav')
  await expect(tip(page)).toHaveCount(0)
  await goTo(page, 'k-1-1')
  await expect(page.getByRole('button', { name: 'Add to collection' })).toBeVisible()
  await expect(tip(page)).toHaveCount(0)
})

test('five tabs, the first-open page and the Collections pages fit a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  await open(page, '', 'new', FAV3)
  expect(await fits()).toBe(true)
  await expect(page.getByRole('button', { name: 'Skip', exact: true })).toBeInViewport()
  await page.getByRole('button', { name: 'Skip', exact: true }).click()
  await expect(page.getByRole('navigation', { name: 'Main' }).locator('visible=true').getByRole('link')).toHaveCount(5)
  expect(await fits()).toBe(true)
  for (const hash of ['collections', 'k-1-1', 'details']) {
    await goTo(page, hash)
    await expect(h1(page)).toBeVisible()
    expect(await fits(), hash).toBe(true)
  }
})
