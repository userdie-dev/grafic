import { test, expect } from './fixtures';

test('в браузере аккаунт привязывается локально по ID', async ({ app, api }) => {
  await app.getByRole('link', { name: 'Настройки' }).click();
  await app.getByRole('button', { name: 'Социальные сети' }).click();
  await expect(app.getByRole('heading', { name: 'Социальные сети' })).toHaveCSS('text-align', 'left');
  for (const platform of ['Telegram', 'ВКонтакте', 'Discord', 'Steam', 'WhatsApp']) {
    await expect(app.getByRole('button', { name: `Привязать ${platform}` })).toBeEnabled();
  }
  const linkDiscord = app.getByRole('button', { name: 'Привязать Discord' });
  const discordName = app.getByText('Discord', { exact: true });
  const discordRow = app.locator('.surface').filter({ has: discordName });
  const unlinkedHeight = await discordRow.evaluate((row) => row.offsetHeight);
  await linkDiscord.click();
  const longId = '123456789'.repeat(12);
  await app.getByRole('textbox', { name: 'Discord: ID' }).fill(longId);
  await linkDiscord.click();
  const accountId = app.getByText(longId, { exact: true });
  await expect(accountId).toBeVisible();
  expect(await discordRow.evaluate((row) => row.offsetHeight)).toBe(unlinkedHeight);
  await expect(accountId.locator('..')).toHaveCSS('row-gap', '4px');
  expect(await accountId.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(api.log.some((request) => request.path.includes('/integrations'))).toBe(false);
  expect(await app.evaluate(() => localStorage.getItem('integration-tokens-store'))).toBeNull();
});

test('под названием сети показывается сохранённый ID, а не имя аккаунта', async ({ app, api }) => {
  await app.evaluate(() => localStorage.setItem('integrations-store', JSON.stringify({
    state: { accounts: { discord: { platform: 'discord', accountId: '123456789', displayName: 'Анна' } } },
    version: 0,
  })));
  await app.reload();
  await app.getByRole('link', { name: 'Настройки' }).click();
  await app.getByRole('button', { name: 'Социальные сети' }).click();
  const accountId = app.getByText('123456789', { exact: true });
  await expect(accountId).toBeVisible();
  await expect(app.getByText('Анна', { exact: true })).toHaveCount(0);
  await app.getByRole('button', { name: 'Отвязать Discord' }).click();
  await expect(accountId).toHaveCount(0);
  await app.reload();
  await app.getByRole('button', { name: 'Социальные сети' }).click();
  await expect(app.getByRole('button', { name: 'Привязать Discord' })).toBeEnabled();
  expect(api.log.some((request) => request.path.includes('/integrations'))).toBe(false);
});

test('кнопки свободного времени скрыты без друзей', async ({ app }) => {
  await expect(app.getByRole('button', { name: 'Свободные дни', exact: true })).toHaveCount(0);
  await expect(app.getByRole('button', { name: 'Свободные часы', exact: true })).toHaveCount(0);
});
