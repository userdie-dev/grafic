import { App } from '@capacitor/app'
import { Capacitor, CapacitorHttp, registerPlugin } from '@capacitor/core'
import { CapacitorUpdater } from '@capgo/capacitor-updater'
import { toast } from '@heroui/react'

function setUpdateStatus(status: { kind: 'downloading' | 'updated' | 'error'; text: string } | null, _ttl?: number) {
  if (!status) return
  if (status.kind === 'error') toast.danger(status.text)
  else if (status.kind === 'updated') toast.success(status.text)
  else toast.info(status.text)
}

const RELEASE_BASE = 'https://github.com/userdie-dev/grafic/releases/latest/download'
/** Build id we are updating to; survives the webview reload so the next start can confirm the update. */
const PENDING_KEY = 'grafic.updatingTo'
// APKs released before this bridge was added already require Android API 24.
const LEGACY_MIN_ANDROID_SDK = 24
const AndroidVersion = registerPlugin<{ getSdk(): Promise<{ sdk: number }> }>('AndroidVersion')

interface RemoteVersion {
  build: string
  url: string
  /** sha256 of dist.zip; the updater plugin refuses to download a bundle without it */
  checksum?: string
  minAndroidSdk?: number
}

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e))

// Reading storage can throw (blocked site data); the toast is a nicety, never a reason to fail an update.
function pendingBuild(value?: string) {
  try {
    if (value === undefined) return localStorage.getItem(PENDING_KEY)
    if (value) localStorage.setItem(PENDING_KEY, value)
    else localStorage.removeItem(PENDING_KEY)
  } catch {
    /* ignore */
  }
  return null
}

/** Drop leftovers of earlier attempts (a half-downloaded bundle with the same version makes download() fail). */
async function dropStaleBundles() {
  try {
    const [{ bundles }, { bundle: current }] = await Promise.all([CapacitorUpdater.list(), CapacitorUpdater.current()])
    for (const b of bundles) {
      if (b.id !== current.id && b.id !== 'builtin') await CapacitorUpdater.delete({ id: b.id }).catch(() => {})
    }
  } catch (e) {
    console.warn('bundle cleanup failed', e)
  }
}

async function supportsAndroidUpdate(minSdk: number | undefined) {
  if (minSdk === undefined || Capacitor.getPlatform() !== 'android') return true
  if (!Number.isInteger(minSdk) || minSdk < 1) return false
  if (!Capacitor.isPluginAvailable('AndroidVersion')) return minSdk <= LEGACY_MIN_ANDROID_SDK

  try {
    const { sdk } = await AndroidVersion.getSdk()
    return sdk >= minSdk
  } catch {
    return false
  }
}

export type UpdateResult = 'latest' | 'updating' | 'error' | 'incompatible'

let outdated = false
let versionCheck = Promise.resolve()

export async function canSaveScheduleLocally() {
  let checking: Promise<void>
  do {
    checking = versionCheck
    await checking
  } while (checking !== versionCheck)
  return !outdated
}

async function fetchRemoteVersion(): Promise<RemoteVersion> {
  // Native HTTP follows the GitHub redirect outside the webview's CORS restrictions.
  const res = await CapacitorHttp.get({
    url: `${RELEASE_BASE}/version.json`,
    headers: { 'Cache-Control': 'no-cache' },
    connectTimeout: 5000,
    readTimeout: 5000,
  })
  if (res.status !== 200) throw new Error(`сервер ответил ${res.status}`)
  const remote = (typeof res.data === 'string' ? JSON.parse(res.data) : res.data) as RemoteVersion
  if (typeof remote?.build === 'string' && remote.build) outdated = remote.build !== __BUILD_ID__
  return remote
}

/**
 * Compares this build with the latest GitHub Release and applies a newer one (restarts the webview).
 * Automatic checks only log failures; a manual check reports them in the toast.
 */
async function performUpdateCheck({ manual = false, beforeApply }: {
  manual?: boolean
  beforeApply?: () => Promise<void>
} = {}): Promise<UpdateResult> {
  if (!Capacitor.isNativePlatform()) return 'latest'

  const fail = (text: string, e?: unknown): UpdateResult => {
    console.warn(text, e)
    if (manual) setUpdateStatus({ kind: 'error', text }, 8000)
    return 'error'
  }

  let remote: RemoteVersion
  try {
    const checking = fetchRemoteVersion()
    versionCheck = checking.then(() => {}, () => {})
    remote = await checking
  } catch (e) {
    return fail(`Не удалось проверить обновление: ${errorText(e)}`, e)
  }
  if (!remote?.build || remote.build === __BUILD_ID__) {
    if (manual) setUpdateStatus({ kind: 'updated', text: 'У вас последняя версия' }, 4000)
    return 'latest'
  }
  if (!(await supportsAndroidUpdate(remote.minAndroidSdk))) {
    if (manual) setUpdateStatus({ kind: 'error', text: 'Для обновления требуется более новая версия Android' }, 8000)
    return 'incompatible'
  }

  let bundle
  try {
    setUpdateStatus({ kind: 'downloading', text: 'Скачиваем обновление…' })
    await dropStaleBundles()
    bundle = await CapacitorUpdater.download({ url: remote.url, version: remote.build, checksum: remote.checksum })
  } catch (e) {
    setUpdateStatus(null)
    return fail(`Не удалось скачать обновление: ${errorText(e)}`, e)
  }

  try {
    await beforeApply?.()
  } catch (e) {
    setUpdateStatus(null)
    return fail(`Не удалось сохранить друзей перед обновлением: ${errorText(e)}`, e)
  }

  pendingBuild(remote.build)
  try {
    await CapacitorUpdater.set(bundle)
  } catch (e) {
    // set() reloads the webview, which can reject the pending bridge call ("Failed to fetch") even
    // though the switch worked. If the page is still alive a moment later, it really failed.
    console.warn('update set rejected', e)
    await new Promise((r) => setTimeout(r, 3000))
    pendingBuild('')
    setUpdateStatus(null)
    return fail(`Не удалось применить обновление: ${errorText(e)}`, e)
  }
  return 'updating'
}

// Проверяем OTA при запуске и при возвращении приложения из фона.
async function initializeUpdater(beforeApply?: () => Promise<void>) {
  if (!Capacitor.isNativePlatform()) return

  // подтверждаем, что текущий бандл загрузился, иначе плагин откатится назад
  const ready = CapacitorUpdater.notifyAppReady()
  versionCheck = ready.then(() => {}, () => {})
  await ready

  // we just booted into the bundle we downloaded last time
  if (pendingBuild() === __BUILD_ID__) {
    pendingBuild('')
    setUpdateStatus({ kind: 'updated', text: `Приложение обновлено до версии ${__APP_VERSION__}` }, 5000)
  }

  void App.addListener('resume', () => {
    void checkForUpdates({ beforeApply }).catch((error: unknown) => {
      console.warn('Updater resume check failed', error)
    })
  }).catch((error: unknown) => {
    console.warn('Updater resume listener failed', error)
  })

  await checkForUpdates({ beforeApply })
}

let activeCheck: Promise<UpdateResult> | undefined
let initialization: Promise<void> | undefined

export function checkForUpdates(options: Parameters<typeof performUpdateCheck>[0] = {}) {
  if (!activeCheck) {
    activeCheck = performUpdateCheck(options).finally(() => { activeCheck = undefined })
  }
  return activeCheck
}

export function initUpdater() {
  initialization ??= initializeUpdater().catch((error: unknown) => {
    console.warn('Updater initialization failed', error)
  })
  return initialization
}
