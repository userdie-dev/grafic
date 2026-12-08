import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'

async function offerInstallation(page: Page) {
  return page.evaluate(() => {
    const prompt = new Event('beforeinstallprompt', { cancelable: true })
    Object.assign(prompt, {
      prompt: async () => { document.body.dataset.installPrompt = 'opened' },
    })
    return !window.dispatchEvent(prompt)
  })
}

test('opens the installation prompt from the welcome screen and loads offline', async ({ page, context }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'График смен' })).toBeVisible()
  expect(await offerInstallation(page)).toBe(true)

  const install = page.getByRole('button', { name: 'Установить', exact: true })
  await install.click()
  await expect(page.locator('body')).toHaveAttribute('data-install-prompt', 'opened')
  await expect(install).toHaveCount(0)

  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller?.state)).toBe('activated')
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'График смен' })).toBeVisible()
})

test('keeps an install offer until settings are opened and hides it after installation', async ({ app }) => {
  expect(await offerInstallation(app)).toBe(true)
  await app.getByRole('link', { name: 'Настройки' }).click()
  const install = app.getByRole('button', { name: 'Установить', exact: true })
  await expect(install).toBeVisible()

  await app.evaluate(() => window.dispatchEvent(new Event('appinstalled')))
  await expect(install).toHaveCount(0)
})
