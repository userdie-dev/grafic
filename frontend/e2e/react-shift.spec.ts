import { expect, test } from "./fixtures";

test("сохраняет смену и отображает её после перезагрузки", async ({ app, api }) => {
  await app.getByRole("button", { name: "Добавить смену" }).click();
  await app.getByRole("button", { name: "Сохранить" }).click();
  await expect.poll(() => api.shiftsOf(api.users[0]!.id).length).toBe(1);
  await expect(app.getByText("09:00–18:00")).toHaveCount(0);
  await app.reload();
  await app.locator(".calendar__cell[data-today=true]").click();
  await expect(app.getByText("Я: 09:00–18:00")).toHaveCount(0);
});

test("открывает диаграмму выбранного дня и отмечает праздник", async ({ app }) => {
  await app.getByRole("button", { name: "Добавить смену" }).click();
  await app.getByRole("button", { name: "Сохранить" }).click();
  await app.locator(".calendar__cell[data-today=true]").click();
  await expect(app.getByRole("dialog")).toBeVisible();
  const drawer = app.locator(".day-chart-dialog");
  const height = await drawer.evaluate((element) => element.getBoundingClientRect().height);
  expect(height).toBeGreaterThanOrEqual((app.viewportSize()?.height ?? 0) - 2);
  await expect(app.getByLabel("Диаграмма смен за день")).toBeVisible();
  const bar = app.locator('svg rect[fill="#2563eb"]');
  await expect(bar).toHaveCount(1);
  const plotHeight = await app.locator(".day-chart-plot").evaluate((element) => element.getBoundingClientRect().height);
  const surfaceHeight = await app.locator(".day-chart-surface").evaluate((element) => element.getBoundingClientRect().height);
  expect(Math.abs(plotHeight - surfaceHeight)).toBeLessThan(2);
  await bar.hover();
  await expect(app.getByText("09:00–18:00", { exact: false })).toBeVisible();
  const person = app.getByRole("dialog").getByRole("button", { name: "Я" });
  await person.click();
  await expect(person).toHaveAttribute("aria-pressed", "false");
  await expect(app.getByText("Все люди скрыты")).toBeVisible();
  await person.click();
  await expect(person).toHaveAttribute("aria-pressed", "true");
  await expect(app.getByLabel("Диаграмма смен за день")).toBeVisible();
  await app.getByRole("button", { name: "Следующий день" }).click();
  await expect(app.getByRole("heading", { name: "11.03.2026" })).toBeVisible();
  await expect(app.getByText("В этот день смен нет")).toBeVisible();
  await app.getByRole("button", { name: "Предыдущий день" }).click();
  await expect(app.getByLabel("Диаграмма смен за день")).toBeVisible();
  await expect(app.getByText("Я: 09:00–18:00")).toHaveCount(0);
  await app.keyboard.press("Escape");
  await expect(app.getByRole("img", { name: "Моя рабочая смена" })).toHaveCount(1);
  await app.locator(".calendar__cell[data-today=true]").click();
  await expect(app.getByRole("dialog")).toBeVisible();
  await app.keyboard.press("Escape");
  await expect(app.getByTitle("Международный женский день")).toBeVisible();
});

test("учитывает настройки общих свободных дней и часов", async ({ app, api }) => {
  const me = api.users[0]!;
  const friend = api.seedUser([{ date: "2026-03-10", start: "09:00", end: "18:00" }]);
  api.subs.push({ id: "sub-test", subscriberId: me.id, ownerId: friend.id });
  await app.route("http://localhost:3000/friends/shifts**", (route) => route.fulfill({
    contentType: "application/json",
    headers: { "access-control-allow-origin": "*" },
    body: JSON.stringify([{ id: "sub-test", subscriberId: me.id, ownerId: friend.id, shifts: api.shiftsOf(friend.id) }]),
  }));
  await app.reload();
  await expect(app.locator(".schedule-calendar__free-day").first()).toBeVisible();
  await expect(app.locator(".schedule-calendar__free-hours")).toHaveCount(1);
  await app.getByRole("link", { name: "Настройки" }).click();
  await app.getByRole("switch", { name: "Общие свободные дни" }).click();
  await app.getByRole("switch", { name: "Общие свободные часы" }).click();
  await app.getByRole("link", { name: "Календарь" }).click();
  await expect(app.locator(".schedule-calendar__free-day")).toHaveCount(0);
  await expect(app.locator(".schedule-calendar__free-hours")).toHaveCount(0);
});




test("отмечает праздник цветом даты и разделяет ячейки", async ({ app }) => {
  const holiday = app.getByTitle("Международный женский день");
  const cell = holiday.locator("..");
  const ordinaryCell = app.locator(".calendar__cell").filter({ hasText: /^9$/ }).first();
  await expect(holiday).toHaveCSS("color", "rgb(232, 123, 136)");
  const holidayBackground = await cell.evaluate((element) => getComputedStyle(element).backgroundColor);
  const ordinaryBackground = await ordinaryCell.evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(holidayBackground).toBe(ordinaryBackground);
  await expect(app.locator(".schedule-calendar .calendar__grid")).toHaveCSS("gap", "4px");
});
