import { test, expect } from './fixtures';

test('в браузере привязка недоступна и запросы интеграций на сервер не отправляются', async ({ app, api }) => {
  await app.getByRole('link', { name: 'Настройки' }).click();
  await app.getByRole('button', { name: 'Социальные сети' }).click();
  for (const platform of ['Telegram', 'ВКонтакте', 'Discord', 'Steam', 'WhatsApp']) {
    await expect(app.getByRole('button', { name: `Привязать ${platform}` })).toBeDisabled();
  }
  expect(api.log.some((request) => request.path.includes('/integrations'))).toBe(false);
  expect(await app.evaluate(() => localStorage.getItem('integration-tokens-store'))).toBeNull();
});

test('сохранённая локальная привязка отображается и удаляется без серверного запроса', async ({ app, api }) => {
  await app.evaluate(() => localStorage.setItem('integrations-store', JSON.stringify({
    state: { accounts: { discord: { platform: 'discord', accountId: '123', displayName: 'Анна' } } },
    version: 0,
  })));
  await app.reload();
  await app.getByRole('link', { name: 'Настройки' }).click();
  await app.getByRole('button', { name: 'Социальные сети' }).click();
  await expect(app.getByText('Анна', { exact: true })).toBeVisible();
  await expect(app.getByText('Подтверждён', { exact: true })).toBeVisible();
  await app.getByRole('button', { name: 'Отвязать Discord' }).click();
  await expect(app.getByText('Анна', { exact: true })).toHaveCount(0);
  await app.reload();
  await app.getByRole('button', { name: 'Социальные сети' }).click();
  await expect(app.getByRole('button', { name: 'Привязать Discord' })).toBeDisabled();
  expect(api.log.some((request) => request.path.includes('/integrations'))).toBe(false);
});

test('кнопки свободного времени скрыты без друзей', async ({ app }) => {
  await expect(app.getByRole('button', { name: 'Свободные дни', exact: true })).toHaveCount(0);
  await expect(app.getByRole('button', { name: 'Свободные часы', exact: true })).toHaveCount(0);
});
