// Navigation (ia.md §8): tabs that always show where you are, one Back labelled with where it goes,
// Back to the same place in a list, Continue reading, poet filters on long lists, recent searches.
import { test, expect } from '@playwright/test'
import { open } from './helpers.js'

const isPhone = (page) => page.viewportSize().width < 900
const mainNav = (page) => page.getByRole('navigation', { name: 'Main' }).locator('visible=true')

test('tabs mark the current section on every page, and Back names where it goes', async ({ page }) => {
  await open(page)
  const nav = mainNav(page)
  await expect(nav.getByRole('link')).toHaveCount(5) // Home, Library, Search, Fav, Collections
  await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')

  await nav.getByRole('link', { name: 'Library' }).click()
  await expect(page).toHaveURL(/#occasions$/) // a new reader starts at Occasions (Phase 8, owner)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Occasions')
  await open(page, 'poets')
  await page.getByRole('link', { name: /Hasan Raza/ }).first().click()
  await expect(nav.getByRole('link', { name: 'Library' })).toHaveAttribute('aria-current', 'page')
  await expect(page.locator('.back:visible')).toHaveText('Poets')

  await page.evaluate(() => scrollTo(0, 600))
  const y = await page.evaluate(() => scrollY)
  await page.locator('main a.row').nth(8).click()
  await expect(page).toHaveURL(/#k-hr-\d+$/)
  await expect(page.locator('.back:visible')).toHaveText('Hasan Raza')
  await page.locator('.back:visible').click()
  await expect(page).toHaveURL(/#poet-hr$/)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(y) // back to the same place in the list
})

test('Home offers Continue reading at the couplet you were on', async ({ page }) => {
  await open(page, 'k-hr-1-s7')
  await open(page)
  const cont = page.getByRole('link', { name: /Continue reading/ })
  await expect(cont).toContainText('couplet 7 of')
  await cont.click()
  await expect(page).toHaveURL(/#k-hr-1-s7$/)
  await expect(page.locator('#s7')).toHaveClass(/target/)
})

test('the tab bar steps aside while reading a kalaam on a phone', async ({ page }) => {
  test.skip(!isPhone(page), 'phones only; wide screens keep the links in the top bar')
  await open(page, 'k-1-1')
  const bar = page.locator('.tabbar')
  await page.mouse.wheel(0, 300); await page.mouse.wheel(0, 600)
  await expect(bar).toHaveClass(/away/)
  await page.mouse.wheel(0, -300)
  await expect(bar).not.toHaveClass(/away/)
})

test('a long subject list narrows to one poet', async ({ page }) => {
  await open(page, 'subject-naat')
  const rows = page.locator('main a.row')
  const all = await rows.count()
  await page.getByRole('button', { name: /^Owais Qadri/ }).click()
  await expect(page.getByRole('button', { name: /^Owais Qadri/ })).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => rows.count()).toBeLessThan(all)
  await expect(page.locator('main .meta')).toContainText(/\d+ of \d+ kalaam/)
  // the chip already names the poet, so rows don't repeat it; each count says what it counts
  await expect(page.locator('main .row .c').first()).toHaveText(/^\d+ couplets?$/)
})

test('Search remembers recent searches on this device', async ({ page }) => {
  await open(page, 'search')
  await page.getByRole('searchbox', { name: 'Search' }).fill('madina')
  await page.keyboard.press('Enter')
  await page.getByRole('searchbox', { name: 'Search' }).fill('')
  await expect(page.getByRole('heading', { name: /Recent searches/ })).toBeVisible()
  await page.getByRole('button', { name: 'madina' }).click()
  await expect(page.getByRole('searchbox', { name: 'Search' })).toHaveValue('madina')
})

test('the Library tab reopens the section last used, and Back names it', async ({ page }) => {
  await open(page, 'subjects')
  const lib = page.locator('nav[aria-label=Main]:visible').getByRole('link', { name: 'Library' })
  await page.locator('nav[aria-label=Main]:visible').getByRole('link', { name: 'Home' }).click()
  await lib.click()
  await expect(page).toHaveURL(/#subjects$/)
  await page.locator('main .libbody a').first().click() // Hamd
  await page.locator('main a.row').first().click()
  await expect(page.locator('.back:visible')).toHaveText('Hamd')
})

test('no page is wider than the screen (chip rows with hidden units)', async ({ page }) => {
  for (const h of ['', 'subject-naat', 'theme-milad', 'search', 'occasions']) {
    await open(page, h)
    const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
    expect(sw, '#' + h).toBeLessThanOrEqual(cw)
  }
})

test('Library sections switch from a menu, and a theme group opens from it', async ({ page }) => {
  await open(page, 'subjects')
  if (isPhone(page)) {
    await page.getByRole('button', { name: 'Sections' }).click()
    const d = page.getByRole('dialog', { name: 'Library sections' })
    await expect(d.getByRole('link', { name: /Subjects/ })).toHaveAttribute('aria-current', 'page')
    await page.keyboard.press('Escape')
    await expect(d).toHaveCount(0)
    await page.getByRole('button', { name: 'Sections' }).click()
  }
  const places = page.locator('main .acc').getByRole('button', { name: /^Places/ })
  if (isPhone(page)) await page.getByRole('dialog', { name: 'Library sections' }).getByRole('button', { name: 'Places' }).click()
  else { // wide screens list the groups once, beside the menu (Phase 8 cut)
    await page.locator('aside.libside').getByRole('link', { name: /Themes/ }).click()
    await places.click()
  }
  await expect(page).toHaveURL(/#themes$/)
  await expect(places).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('link', { name: /Kaaba and Makkah/ })).toBeVisible()
  await places.click()
  await expect(page.getByRole('link', { name: /Kaaba and Makkah/ })).toBeHidden()
  await page.getByRole('searchbox').fill('madina')
  await expect(page.getByRole('link', { name: /Safar-e-Madina/ })).toBeVisible()
})

// A tap on any search link puts the cursor in the box, so the keyboard is up and the reader can type at once.
// (Playwright can't show the phone keyboard; the box having focus straight after the tap is what raises it,
// and on iPhone the hidden stand-in field carries the keyboard across the page change. Check iPhone by hand.)
test('tapping Search focuses the search box, from the tab, the Home box and on Search itself', async ({ page, isMobile }) => {
  await open(page)
  const box = page.getByRole('searchbox', { name: 'Search' })
  await page.locator('.hero .sbox').click()
  await expect(box).toBeFocused()
  await box.blur()
  // already on Search: the tab focuses the box again
  await page.locator(isMobile ? '.tabbar' : '.topnav').getByRole('link', { name: 'Search' }).click()
  await expect(box).toBeFocused()

  await open(page, 'fav')
  await page.locator(isMobile ? '.tabbar' : '.topnav').getByRole('link', { name: 'Search' }).click()
  await expect(page).toHaveURL(/#search$/)
  await expect(box).toBeFocused()

  // Coming back to Search without a tap: on a phone the keyboard must not cover the results
  await box.fill('madina')
  await page.locator('main a.row').first().click()
  await expect(page).toHaveURL(/#k-/)
  await expect(box).toHaveCount(0) // the kalaam has replaced Search, or Back would land on the same, still-focused box
  await page.goBack()
  await expect(box).toHaveValue('madina')
  if (isMobile) await expect(box).not.toBeFocused()
})
