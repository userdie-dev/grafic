import { expect, serve, test } from './fixtures'

test('connects a new installation to the same ID without registering again', async ({
  api, app, browser, baseURL, network,
}) => {
  const owner = api.users[0]!
  api.handle({
    method: 'PUT', path: '/me/shifts', token: owner.token,
    body: { shifts: [{ date: '2026-03-10', start: '09:00', end: '18:00' }] },
  })
  await app.getByRole('link', { name: 'Настройки' }).click()
  const themeHeading = (await app.getByRole('heading', { name: 'Тема приложения' }).boundingBox())!
  const devicesHeading = (await app.getByRole('heading', { name: 'Устройства' }).boundingBox())!
  if (app.viewportSize()!.width >= 768) {
    expect(devicesHeading.x).toBeGreaterThan(themeHeading.x)
    expect(devicesHeading.y).toBeCloseTo(themeHeading.y, 0)
  } else {
    expect(devicesHeading.x).toBeCloseTo(themeHeading.x, 0)
    expect(devicesHeading.y).toBeGreaterThan(themeHeading.y)
  }

  await app.getByRole('button', { name: 'Добавить ID на другое устройство' }).click()
  const dialog = app.getByRole('dialog')
  await expect(dialog).toBeVisible()
  const generatedCode = dialog.getByRole('textbox', { name: 'Код подключения' })
  const codeFormat = /^[A-F0-9]{4}(-[A-F0-9]{4}){3}$/
  await expect(generatedCode).toHaveValue(codeFormat)
  const firstCode = await generatedCode.inputValue()
  await dialog.getByRole('button', { name: 'Получить новый код' }).click()
  await expect(generatedCode).toHaveValue(codeFormat)
  await expect(generatedCode).not.toHaveValue(firstCode)
  const code = await generatedCode.inputValue()

  const second = await browser.newContext({ baseURL, viewport: app.viewportSize() })
  try {
    const device = await second.newPage()
    await device.clock.setFixedTime(new Date('2026-03-10T09:00:00Z'))
    await serve(device, api, network)
    await device.goto('/')
    await expect(device.getByRole('navigation')).toHaveCount(0)
    expect(api.users).toHaveLength(1)

    const signIn = device.getByRole('button', { name: 'Войти по коду' })
    const startOver = device.getByRole('button', { name: 'Начать с нуля' })
    const signInBox = (await signIn.boundingBox())!
    expect(await startOver.boundingBox()).toMatchObject({
      x: signInBox.x,
      width: signInBox.width,
      height: signInBox.height,
    })
    const main = (await device.getByRole('main').boundingBox())!
    expect(signInBox.x + signInBox.width / 2).toBeCloseTo(main.x + main.width / 2, 0)
    await signIn.click()
    const input = device.getByRole('textbox', { name: 'Код подключения' })
    await input.press('Enter')
    await expect(device.getByText('Введите код из 16 символов.')).toBeVisible()
    await input.fill('FFFF-FFFF-FFFF-FFFF')
    await device.getByRole('button', { name: 'Подключить устройство' }).click()
    await expect(device.getByText('Код неверный, просрочен или уже использован.')).toBeVisible()
    await input.fill(code.toLowerCase())
    await device.getByRole('button', { name: 'Подключить устройство' }).click()
    await expect(device.getByRole('navigation')).toBeVisible()

    await device.reload()
    await expect(device.getByRole('navigation')).toBeVisible()
    await expect(device.getByRole('img', { name: 'Моя рабочая смена' })).toHaveCount(1)
    expect(api.users).toHaveLength(1)
    const linked = await device.evaluate(() => JSON.parse(localStorage.getItem('device-store')!).state.device)
    expect(linked).toMatchObject({ userId: owner.id, shareCode: owner.shareCode })
    expect(linked.token).not.toBe(owner.token)
  } finally {
    await second.close()
  }
})
