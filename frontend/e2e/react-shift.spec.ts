import { expect, test } from "./fixtures";
import type { MySchedule, ShiftSeriesInput } from "../src/shared/api/api.dto";

test("сохраняет смену и отображает её после перезагрузки", async ({ app, api }) => {
  await app.getByRole("button", { name: "Добавить смену" }).click();
  await app.getByRole("button", { name: "Сохранить" }).click();
  await expect.poll(() => api.shiftsOf(api.users[0]!.id).length).toBe(1);
  expect(api.shiftsOf(api.users[0]!.id)[0]).toMatchObject({ date: "2026-03-10", start: "09:00", end: "18:00" });
  expect(api.log.find(({ method, path }) => method === "PUT" && path === "/me/shifts")?.body).toMatchObject({
    shifts: [{ timing: { timeZone: "Europe/Moscow", startsAt: "2026-03-10T06:00:00.000Z", endsAt: "2026-03-10T15:00:00.000Z" } }],
  });
  await expect(app.getByText("09:00–18:00")).toHaveCount(0);
  await app.reload();
  await expect(app.getByRole("img", { name: "Моя рабочая смена" })).toHaveCount(1);
  await app.locator(".calendar__cell[data-today=true]").click();
  await expect(app.getByText("Я: 09:00–18:00")).toHaveCount(0);
});

test("отмена не сохраняет смену", async ({ app, api }) => {
  await app.getByRole("button", { name: "Добавить смену" }).click();
  await expect(app.getByRole("heading", { name: "Добавить смену — 10.03.2026" })).toBeVisible();
  await app.getByRole("button", { name: "Отмена", exact: true }).click();
  await expect(app.getByRole("dialog")).toHaveCount(0);
  expect(api.shiftsOf(api.users[0]!.id)).toHaveLength(0);
});

test("открывает мои графики, переносит смену и удаляет её", async ({ app }) => {
  const edit = app.getByRole("button", { name: "Редактировать", exact: true });
  await expect(edit).toHaveCount(0);
  await app.getByRole("button", { name: "Добавить смену" }).click();
  await app.getByRole("button", { name: "Сохранить", exact: true }).click();
  await expect(app.getByRole("dialog")).toHaveCount(0);

  const calendar = app.getByRole("img", { name: "Моя рабочая смена" });
  await edit.click();
  const drawer = app.getByRole("dialog", { name: "Мои графики" });
  await expect(drawer.getByText("10.03.2026", { exact: true })).toBeVisible();
  await drawer.getByRole("button", { name: "Перенести" }).click();
  await drawer.getByRole("button", { name: /Открыть календарь переноса/ }).click();
  const datePicker = app.getByRole("application", { name: /Календарь переноса/ });
  await datePicker.getByRole("button", { name: /12 марта 2026/ }).click();
  await drawer.getByRole("button", { name: "Сохранить дату" }).click();
  await expect(drawer.getByText("12.03.2026", { exact: true })).toBeVisible();
  await drawer.getByRole("button", { name: "Закрыть" }).click();
  await expect(calendar.locator("../../..").getByText("12", { exact: true })).toBeVisible();

  await app.reload();
  await edit.click();
  await expect(drawer.getByText("12.03.2026", { exact: true })).toBeVisible();
  await drawer.getByRole("button", { name: "Удалить", exact: true }).click();
  await expect(drawer.getByText("Удалить эту смену?")).toBeVisible();
  await drawer.getByRole("button", { name: "Удалить", exact: true }).click();
  await expect(drawer.getByText("У вас пока нет графиков.")).toBeVisible();
  await drawer.getByRole("button", { name: "Закрыть" }).click();
  await expect(calendar).toHaveCount(0);
  await expect(edit).toHaveCount(0);
});

test("оставляет форму при ошибке и сохраняет заметку после повторной попытки", async ({ app, api }) => {
  let fail = true;
  await app.route("http://localhost:3000/me/shifts", async (route) => {
    if (route.request().method() === "PUT" && fail) {
      await route.fulfill({ status: 500, headers: { "access-control-allow-origin": "*" }, json: { message: "Unavailable" } });
    } else {
      await route.fallback();
    }
  });
  await app.getByRole("button", { name: "Добавить смену" }).click();
  await app.getByLabel("Заметка", { exact: true }).fill("Ночная смена");
  await app.getByRole("button", { name: "Сохранить", exact: true }).click();
  await expect(app.getByRole("alert")).toHaveText("Не удалось сохранить смены. Попробуйте ещё раз.");
  await expect(app.getByRole("dialog")).toBeVisible();
  expect(api.shiftsOf(api.users[0]!.id)).toHaveLength(0);
  fail = false;
  await app.getByRole("button", { name: "Сохранить", exact: true }).click();
  await expect(app.getByRole("dialog")).toHaveCount(0);
  await expect.poll(() => api.shiftsOf(api.users[0]!.id)[0]?.note).toBe("Ночная смена");
});

test("сохраняет пресет с рабочими выходными и показывает его одной карточкой", async ({ app, api }) => {
  let savedSchedules: MySchedule[] = [];
  await app.route("http://localhost:3000/me/shifts/schedules", (route) => route.fulfill({
    headers: { "access-control-allow-origin": "*" }, json: savedSchedules,
  }));
  await app.route("http://localhost:3000/me/shifts/series", (route) => {
    const { requestId, ...saved }: ShiftSeriesInput = route.request().postDataJSON();
    savedSchedules = [{
      ...saved, id: requestId, userId: api.users[0]!.id, note: null,
      presetName: saved.presetName ?? null, throughDate: "2027-03-10",
    }];
    return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*" } });
  });
  await app.getByRole("button", { name: "Добавить смену" }).click();
  await app.getByRole("button", { name: "Тип графика" }).click();
  await app.getByRole("option", { name: "Пресет", exact: true }).click();
  await app.getByRole("button", { name: "5/2 Пресет", exact: true }).click();
  await app.getByRole("option", { name: "6/1", exact: true }).click();
  const daysOff = app.getByRole("checkbox", { name: "Работать в выходные и праздники" });
  await expect(daysOff).not.toBeChecked();
  await daysOff.press("Space");
  await expect(daysOff).toBeChecked();
  const request = app.waitForRequest((item) => item.url().endsWith("/me/shifts/series") && item.method() === "PUT");
  await app.getByRole("button", { name: "Сохранить", exact: true }).click();
  const { requestId, ...saved } = (await request).postDataJSON();
  expect(requestId).toEqual(expect.any(String));
  expect(saved).toEqual({
    date: "2026-03-10", start: "09:00", end: "18:00", rule: { type: "weekdays", days: [1, 2, 3, 4, 5, 6] },
    presetName: "6/1", includeDaysOff: true,
    timing: { timeZone: "Europe/Moscow", startsAt: "2026-03-10T06:00:00.000Z", endsAt: "2026-03-10T15:00:00.000Z" },
  });
  await expect(app.getByRole("dialog")).toHaveCount(0);
  expect(api.shiftsOf(api.users[0]!.id)).toHaveLength(0);

  await app.getByRole("button", { name: "Редактировать", exact: true }).click();
  const drawer = app.getByRole("dialog", { name: "Мои графики" });
  const cards = drawer.getByRole("listitem");
  await expect(cards).toHaveCount(1);
  await expect(cards.getByText("6/1", { exact: true })).toBeVisible();
  await expect(cards.getByText("10.03.2026 — 10.03.2027", { exact: true })).toBeVisible();
});

test("не сохраняет смену в праздник без разрешения", async ({ app, api }) => {
  await app.getByTitle("Международный женский день").filter({ hasText: /^9$/ }).click();
  await app.getByRole("button", { name: "Закрыть диаграмму смен" }).click();
  await app.getByRole("button", { name: "Добавить смену" }).click();
  const checkbox = app.locator('[data-slot="checkbox-control"]');
  await expect(app.locator("html")).toHaveClass(/\bdark\b/);
  await expect(checkbox).toHaveCSS("border-top-width", "2px");
  await expect(checkbox).not.toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
  const save = app.getByRole("button", { name: "Сохранить", exact: true });
  await expect(save).toBeDisabled();
  expect(api.shiftsOf(api.users[0]!.id)).toHaveLength(0);

  await app.getByText("Работать в выходные и праздники", { exact: true }).click();
  await expect(save).toBeEnabled();
  await save.click();
  await expect.poll(() => api.shiftsOf(api.users[0]!.id)[0]?.date).toBe("2026-03-09");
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
  await app.getByRole("button", { name: "Следующий день" }).click();
  await app.keyboard.press("Escape");
  await expect(app.getByTitle("Международный женский день")).toHaveCount(2);
  await app.getByRole("button", { name: "Добавить смену" }).click();
  await expect(app.getByRole("heading", { name: "Добавить смену — 11.03.2026" })).toBeVisible();
});

test("учитывает настройки общих свободных дней и часов", async ({ app, api }) => {
  const me = api.users[0]!;
  const friend = api.seedUser([{ date: "2026-03-10", start: "09:00", end: "18:00" }]);
  api.subs.push({ id: "sub-test", subscriberId: me.id, ownerId: friend.id });
  await app.evaluate((friendId) => {
    localStorage.setItem("friends-store", JSON.stringify({
      state: { friends: [{ id: friendId, name: "Друг", color: "#16a34a" }] },
      version: 0,
    }));
  }, friend.id);
  await app.route("http://localhost:3000/friends/shifts**", (route) => route.fulfill({
    contentType: "application/json",
    headers: { "access-control-allow-origin": "*" },
    body: JSON.stringify([{ id: "sub-test", subscriberId: me.id, ownerId: friend.id, shifts: api.shiftsOf(friend.id) }]),
  }));
  await app.reload();
  await expect(app.locator(".schedule-calendar__free-day").first()).toBeVisible();
  await expect(app.locator(".schedule-calendar__free-hours")).toHaveCount(1);
  await app.getByRole("button", { name: "Свободные дни", exact: true }).click();
  await app.getByRole("button", { name: "Свободные часы", exact: true }).click();
  await app.getByRole("link", { name: "Календарь" }).click();
  await expect(app.locator(".schedule-calendar__free-day")).toHaveCount(0);
  await expect(app.locator(".schedule-calendar__free-hours")).toHaveCount(0);
});




test("отмечает праздник цветом даты и разделяет ячейки", async ({ app }) => {
  const holiday = app.getByTitle("Международный женский день").filter({ hasText: /^8$/ });
  const cell = holiday.locator("..");
  const ordinaryCell = app.locator(".calendar__cell").filter({ hasText: /^11$/ }).first();
  await expect(holiday).toHaveCSS("color", "rgb(232, 123, 136)");
  const holidayBackground = await cell.evaluate((element) => getComputedStyle(element).backgroundColor);
  const ordinaryBackground = await ordinaryCell.evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(holidayBackground).toBe(ordinaryBackground);
  await expect(app.locator(".schedule-calendar .calendar__grid")).toHaveCSS("gap", "4px");
});
