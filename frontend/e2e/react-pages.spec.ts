import { expect, test } from "./fixtures";

test("регистрация сохраняется после перезагрузки, код можно обновить", async ({ app, api }) => {
  await app.getByRole("link", { name: "Поделиться" }).click();
  await expect.poll(() => api.users.length).toBe(1);
  const code = api.users[0]!.shareCode;
  await expect(app.getByRole("button", { name: `Скопировать код графика ${code}` })).toBeVisible();
  await app.reload();
  await expect(app.getByRole("button", { name: `Скопировать код графика ${code}` })).toBeVisible();
  expect(api.users).toHaveLength(1);
  await app.getByRole("button", { name: "Новый код" }).click();
  await expect.poll(() => api.users[0]!.shareCode).not.toBe(code);
  await expect(app.getByRole("button", { name: `Скопировать код графика ${api.users[0]!.shareCode}` })).toBeVisible();
});

test("выбранная тема сохраняется после перезагрузки", async ({ app }) => {
  await app.getByRole("link", { name: "Настройки" }).click();
  await app.getByRole("radio", { name: "Светлая" }).click();
  await expect(app.locator("html")).toHaveCSS("color-scheme", "light");
  await app.reload();
  await expect(app.getByRole("radio", { name: "Светлая" })).toHaveAttribute("aria-checked", "true");
  await app.getByRole("radio", { name: "Тёмная" }).click();
  await expect(app.locator("html")).toHaveCSS("color-scheme", "dark");
});

for (const section of ["Группы", "Пресеты"]) {
  test(`${section}: создание, редактирование и сохранение после перезагрузки`, async ({ app }) => {
    await app.getByRole("link", { name: section, exact: true }).click();
    await app.getByRole("button", { name: "Создать", exact: true }).click();
    await app.getByLabel("Название", { exact: true }).fill("Рабочий");
    await app.getByRole("button", { name: "Подтвердить", exact: true }).click();
    await expect(app.getByRole("dialog")).toHaveCount(0);
    await app.getByRole("button", { name: "Изменить", exact: true }).click();
    await app.getByLabel("Название", { exact: true }).fill("Изменённый");
    await app.getByRole("button", { name: "Подтвердить", exact: true }).click();
    await app.reload();
    await expect(app.getByText("Изменённый", { exact: true })).toBeVisible();
    await expect(app.getByText("Рабочий", { exact: true })).toHaveCount(0);
  });
}
