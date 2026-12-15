// Report a problem: a reader reports a couplet or a whole kalaam, with a short description, to the editor's Google Sheet
// (an Apps Script web app, scripts/report-sheet.gs). The test build points at https://reports.test/exec; page.route
// answers it here, so the test sees exactly what would reach the Sheet.
import { test, expect } from '@playwright/test'
import { open } from './helpers.js'

const URL_ = 'https://reports.test/exec'

async function catchReports(page, fail = false) {
  const sent = []
  await page.route(URL_, async (route) => {
    if (fail) return route.abort('internetdisconnected')
    sent.push(JSON.parse(route.request().postData()))
    await route.fulfill({ status: 200, body: 'ok' })
  })
  return sent
}

test('a couplet is reported with its reference and description, and the sheet thanks the reader', async ({ page }) => {
  const sent = await catchReports(page)
  await open(page, 'k-1-1-s3')
  await page.getByRole('button', { name: 'Report a problem with couplet 3' }).click()
  const dlg = page.getByRole('dialog', { name: 'Report a problem' })
  await expect(dlg).toBeVisible()
  await expect(dlg.getByRole('button', { name: 'Close' })).toBeFocused()
  await expect(dlg.getByLabel('Where')).toHaveValue('3')
  await expect(dlg.locator('.rq')).not.toBeEmpty() // the couplet being reported is quoted

  // An empty description is stopped before anything is sent, and the box says why
  await dlg.getByRole('button', { name: 'Send report' }).click()
  await expect(dlg.getByText('Write a few words about what’s wrong.')).toBeVisible()
  await expect(dlg.getByLabel('Describe it')).toBeFocused()
  expect(sent).toHaveLength(0)

  await dlg.getByLabel('What’s wrong').selectOption('Word meaning')
  await dlg.getByLabel('Describe it').fill('The meaning of the second word looks wrong.')
  await dlg.getByRole('button', { name: 'Send report' }).click()
  await expect(dlg.getByRole('status')).toContainText('Thank you')
  await expect(dlg.getByRole('button', { name: 'Done' })).toBeFocused()

  expect(sent).toHaveLength(1)
  const r = sent[0]
  expect(r).toMatchObject({ id: '1-1', couplet: '3', issue: 'Word meaning', description: 'The meaning of the second word looks wrong.', contact: '' })
  expect(r.title.length).toBeGreaterThan(0)
  expect(r.verse).toContain(' / ')
  expect(r.link).toMatch(/^http.*#k-1-1-s3$/)

  await dlg.getByRole('button', { name: 'Done' }).click()
  await expect(dlg).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Report a problem with couplet 3' })).toBeFocused() // focus returns
})

test('a whole kalaam is reported from the end of the page; a failed send keeps the words for a retry', async ({ page }) => {
  await catchReports(page, true)
  await open(page, 'k-1-2')
  await page.getByRole('button', { name: 'Report a problem', exact: true }).click()
  const dlg = page.getByRole('dialog', { name: 'Report a problem' })
  await expect(dlg.getByLabel('Where')).toHaveValue('') // the whole kalaam
  await dlg.getByLabel('Describe it').fill('Two couplets are missing near the end.')
  await dlg.getByRole('button', { name: 'Send report' }).click()
  await expect(dlg.getByRole('alert')).toContainText('Couldn’t send')
  await expect(dlg.getByLabel('Describe it')).toHaveValue('Two couplets are missing near the end.')

  // Back online: the same words go
  await page.unroute(URL_)
  const sent = await catchReports(page)
  await dlg.getByRole('button', { name: 'Send report' }).click()
  await expect(dlg.getByRole('status')).toContainText('Thank you')
  expect(sent[0]).toMatchObject({ id: '1-2', couplet: '', verse: '', description: 'Two couplets are missing near the end.' })
  expect(sent[0].link).toMatch(/#k-1-2$/)
})

test('the report sheet closes with Esc and fits a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await open(page, 'k-1-1-s3')
  // the couplet's buttons, Report included, fit on one row at 320px
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Report a problem with couplet 3' }).click()
  const dlg = page.getByRole('dialog', { name: 'Report a problem' })
  await expect(dlg).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(dlg).toHaveCount(0)
})
