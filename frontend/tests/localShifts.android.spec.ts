import { createPinia, setActivePinia } from 'pinia'
import { QueryClient } from '@tanstack/vue-query'
import { expect, it, vi } from 'vitest'
import type { ShiftCache, ShiftJournal } from '@/lib/syncService'

const native = vi.hoisted(() => {
  let cache: ShiftCache | null = null
  let overrides: ShiftJournal['overrides'] = {}
  return {
    open: vi.fn(async () => ({ cache, overrides })),
    cacheShifts: vi.fn(async (next: ShiftCache) => { cache = next }),
    append: vi.fn(async (next: Pick<ShiftJournal, 'overrides'>) => {
      overrides = { ...overrides, ...next.overrides }
    }),
  }
})
const friends = vi.hoisted(() => {
  let snapshot: string | undefined
  return {
    read: async () => ({ snapshot }),
    write: async (value: { snapshot: string }) => { snapshot = value.snapshot },
  }
})
const getVersion = vi.hoisted(() => vi.fn())
vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => 'android', isNativePlatform: () => true, isPluginAvailable: () => true },
  CapacitorHttp: { get: getVersion },
  registerPlugin: (name: string) => name === 'ScheduleStorage' ? friends
    : name === 'AndroidVersion' ? { getSdk: async () => ({ sdk: 24 }) }
      : native,
}))
vi.mock('@capgo/capacitor-updater', () => ({ CapacitorUpdater: {} }))

import { useLocalShiftsStore } from '@/stores/localShifts'
import { useScheduleStore } from '@/stores/schedule'
import { restoreAndroidFriends } from '@/app/config/friendStorage'
import { checkForUpdates } from '@/app/config/updater'
import { createQueryClient } from '@/app/config/query'

it('restores server shifts and local edits from Android storage without writing the graph to localStorage', async () => {
  const device = { userId: 'owner', token: 'token', shareCode: 'ABC123' }
  const stored = { id: 'server', date: '2030-01-07', start: '08:00', end: '17:00', note: null }
  setActivePinia(createPinia())
  useScheduleStore().state.device = device
  const store = useLocalShiftsStore()

  await store.remember({ owner: device.userId, shifts: [stored] })
  await store.edit([{ date: '2030-01-08', start: '09:00', end: '18:00', note: 'Локальная смена' }], [])
  expect(native.cacheShifts).toHaveBeenCalledOnce()
  expect(native.append).toHaveBeenCalledOnce()
  expect(localStorage.getItem('grafic.shiftJournal')).toBeNull()
  expect(localStorage.getItem('grafic.shiftCache')).toBeNull()

  setActivePinia(createPinia())
  useScheduleStore().state.device = device
  const reopened = useLocalShiftsStore()
  await reopened.open()
  expect(reopened.shifts).toEqual([stored, expect.objectContaining({ note: 'Локальная смена' })])
})

it('restores saved friends and the existing device after losing WebView storage', async () => {
  const device = { userId: 'owner', token: 'token', shareCode: 'ABC123' }
  const subscription = { id: 'sub', ownerId: 'friend' }
  const store = useScheduleStore(createPinia())
  const client = new QueryClient()
  store.state.device = device
  store.rename('friend', 'Анна')
  store.setColor('friend', '#123456')
  client.setQueryData(['subs', device.userId], [subscription])
  const save = await restoreAndroidFriends(store, client)
  await save!()

  localStorage.removeItem('grafic.store')
  const restored = useScheduleStore(createPinia())
  const offline = new QueryClient()
  await restoreAndroidFriends(restored, offline)
  expect(restored.state.device).toEqual(device)
  expect(restored.state.labels).toEqual({ friend: 'Анна' })
  expect(restored.state.colors).toEqual({ friend: '#123456' })
  expect(offline.getQueryData(['subs', device.userId])).toEqual([subscription])
  expect(offline.getQueryData(['subs', 'another-owner'])).toBeUndefined()
})

it('keeps downloaded shifts in memory and blocks local writes when a newer build is found', async () => {
  vi.stubGlobal('__BUILD_ID__', 'installed')
  vi.useFakeTimers()
  native.cacheShifts.mockClear()
  native.append.mockClear()
  try {
    getVersion.mockResolvedValue({ status: 200, data: { build: 'newer', minAndroidSdk: 26 } })
    const checking = checkForUpdates()
    setActivePinia(createPinia())
    useScheduleStore().state.device = { userId: 'owner', token: 'token', shareCode: 'ABC123' }
    const store = useLocalShiftsStore()
    const shifts = [{ id: 'fresh', date: '2030-01-09', start: '08:00', end: '17:00', note: null }]
    const caching = store.remember({ owner: 'owner', shifts })
    const edit = expect(store.edit(shifts, [])).rejects.toThrow('Обновите приложение')
    const client = createQueryClient()
    client.setQueryData(['shifts', 'friend'], shifts)
    await expect(checking).resolves.toBe('incompatible')
    await Promise.all([caching, edit])
    await vi.advanceTimersByTimeAsync(500)
    expect(store.shifts).toEqual(shifts)
    expect(native.cacheShifts).not.toHaveBeenCalled()
    expect(native.append).not.toHaveBeenCalled()
    expect(JSON.parse(localStorage.getItem('grafic.cache')!).queries).toEqual([])
    client.clear()
  } finally {
    getVersion.mockResolvedValue({ status: 200, data: { build: 'installed' } })
    await checkForUpdates()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  }
})
