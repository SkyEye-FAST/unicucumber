import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'

import {
  activateWaitingServiceWorker,
  cleanupLegacyServiceWorkers,
  isInstalledPwaEnvironment,
  useInstalledPwa,
  waitForServiceWorkerUpdate,
} from './pwaEnvironment'

const originalMatchMedia = window.matchMedia
const originalServiceWorkerDescriptor = Object.getOwnPropertyDescriptor(
  navigator,
  'serviceWorker',
)
const originalStandaloneDescriptor = Object.getOwnPropertyDescriptor(
  navigator,
  'standalone',
)

const createControllableMatchMedia = (
  initialMatches: Record<string, boolean> = {},
) => {
  const listeners = new Map<string, Set<() => void>>()
  const state = new Map<string, boolean>(Object.entries(initialMatches))

  const matchMedia = vi.fn((query: string) => {
    const queryListeners = listeners.get(query) ?? new Set<() => void>()
    listeners.set(query, queryListeners)
    return {
      get matches() {
        return state.get(query) ?? false
      },
      media: query,
      onchange: null,
      addEventListener: vi.fn((_event: string, listener: () => void) => {
        queryListeners.add(listener)
      }),
      removeEventListener: vi.fn((_event: string, listener: () => void) => {
        queryListeners.delete(listener)
      }),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    } as unknown as MediaQueryList
  })

  window.matchMedia = matchMedia

  return {
    matchMedia,
    listeners,
    setMatch(query: string, matches: boolean) {
      state.set(query, matches)
      for (const listener of listeners.get(query) ?? []) listener()
    },
  }
}

const restoreProperty = (
  target: object,
  key: string,
  descriptor: PropertyDescriptor | undefined,
): void => {
  if (descriptor) {
    Object.defineProperty(target, key, descriptor)
  } else {
    Reflect.deleteProperty(target, key)
  }
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  window.matchMedia = originalMatchMedia
  restoreProperty(navigator, 'serviceWorker', originalServiceWorkerDescriptor)
  restoreProperty(navigator, 'standalone', originalStandaloneDescriptor)
})

describe('isInstalledPwaEnvironment and useInstalledPwa', () => {
  it('returns false in a regular browser tab and detects standalone modes', () => {
    createControllableMatchMedia()
    expect(isInstalledPwaEnvironment()).toBe(false)

    createControllableMatchMedia({ '(display-mode: standalone)': true })
    expect(isInstalledPwaEnvironment()).toBe(true)

    createControllableMatchMedia({
      '(display-mode: window-controls-overlay)': true,
    })
    expect(isInstalledPwaEnvironment()).toBe(true)
  })

  it('detects iOS standalone and Android TWA referrers', () => {
    createControllableMatchMedia()
    Object.defineProperty(navigator, 'standalone', {
      configurable: true,
      value: true,
    })
    expect(isInstalledPwaEnvironment()).toBe(true)

    restoreProperty(navigator, 'standalone', originalStandaloneDescriptor)
    vi.spyOn(document, 'referrer', 'get').mockReturnValue(
      'android-app://com.example.twa/',
    )
    expect(isInstalledPwaEnvironment()).toBe(true)
  })

  it('tracks display-mode changes and cleans up listeners when disposed', () => {
    const media = createControllableMatchMedia()
    const scope = effectScope()
    const installed = scope.run(() => useInstalledPwa())!

    expect(installed.value).toBe(false)
    media.setMatch('(display-mode: standalone)', true)
    expect(installed.value).toBe(true)

    scope.stop()
    expect(media.listeners.get('(display-mode: standalone)')?.size).toBe(0)
    expect(
      media.listeners.get('(display-mode: window-controls-overlay)')?.size,
    ).toBe(0)
  })
})

describe('cleanupLegacyServiceWorkers', () => {
  it('unregisters legacy workers and removes only Workbox shell caches', async () => {
    const unregister = vi.fn().mockResolvedValue(true)
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        getRegistrations: vi.fn().mockResolvedValue([{ unregister }]),
      },
    })
    const deleteCache = vi.fn().mockResolvedValue(true)
    vi.stubGlobal('caches', {
      keys: vi
        .fn()
        .mockResolvedValue([
          'workbox-precache-v2-https://uni.lakeus.xyz/',
          'unicucumber-optional-modules-v1',
          'unicucumber-unifont-chunks-18.0.02',
          'unicucumber-composition-catalog-2026',
        ]),
      delete: deleteCache,
    })

    await expect(cleanupLegacyServiceWorkers()).resolves.toBe(true)
    expect(unregister).toHaveBeenCalledOnce()
    expect(deleteCache).toHaveBeenCalledTimes(2)
    expect(deleteCache).toHaveBeenCalledWith(
      'workbox-precache-v2-https://uni.lakeus.xyz/',
    )
    expect(deleteCache).toHaveBeenCalledWith('unicucumber-optional-modules-v1')
  })

  it('returns false when serviceWorker is unavailable or has no registrations', async () => {
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        getRegistrations: vi.fn().mockResolvedValue([]),
      },
    })
    await expect(cleanupLegacyServiceWorkers()).resolves.toBe(false)
  })
})

describe('waitForServiceWorkerUpdate', () => {
  it('resolves ready when an installing worker transitions to installed', async () => {
    const installing = new EventTarget() as EventTarget & {
      state: ServiceWorkerState
    }
    installing.state = 'installing'
    const registration = {
      installing: installing as unknown as ServiceWorker,
      waiting: null as ServiceWorker | null,
    } as ServiceWorkerRegistration

    const outcomePromise = waitForServiceWorkerUpdate(registration, true)
    installing.state = 'installed'
    ;(registration as { waiting: ServiceWorker | null }).waiting =
      installing as unknown as ServiceWorker
    installing.dispatchEvent(new Event('statechange'))

    await expect(outcomePromise).resolves.toBe('ready')
  })

  it('resolves failed when an installing worker becomes redundant', async () => {
    const installing = new EventTarget() as EventTarget & {
      state: ServiceWorkerState
    }
    installing.state = 'installing'
    const registration = {
      installing: installing as unknown as ServiceWorker,
      waiting: null,
    } as ServiceWorkerRegistration

    const outcomePromise = waitForServiceWorkerUpdate(registration, true)
    installing.state = 'redundant'
    installing.dispatchEvent(new Event('statechange'))

    await expect(outcomePromise).resolves.toBe('failed')
  })

  it('resolves up-to-date immediately when no waiting or installing worker exists', async () => {
    const registration = {
      installing: null,
      waiting: null,
    } as ServiceWorkerRegistration

    await expect(waitForServiceWorkerUpdate(registration, true)).resolves.toBe(
      'up-to-date',
    )
  })

  it('resolves failed if installation times out without a waiting worker', async () => {
    vi.useFakeTimers()
    const installing = new EventTarget() as EventTarget & {
      state: ServiceWorkerState
    }
    installing.state = 'installing'
    const registration = {
      installing: installing as unknown as ServiceWorker,
      waiting: null,
    } as ServiceWorkerRegistration

    const outcomePromise = waitForServiceWorkerUpdate(registration, true, 500)
    await vi.advanceTimersByTimeAsync(500)

    await expect(outcomePromise).resolves.toBe('failed')
  })
})

describe('activateWaitingServiceWorker', () => {
  it('reloads once on controllerchange and posts SKIP_WAITING to the waiting worker', async () => {
    const serviceWorker = new EventTarget()
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: serviceWorker,
    })

    const postMessage = vi.fn()
    const waitingWorker = { postMessage } as unknown as ServiceWorker
    const registration = {
      waiting: waitingWorker,
    } as ServiceWorkerRegistration
    const updateServiceWorker = vi.fn().mockResolvedValue(undefined)
    const onReload = vi.fn()

    const activated = await activateWaitingServiceWorker({
      registration,
      updateServiceWorker,
      onReload,
    })

    expect(activated).toBe(true)
    expect(updateServiceWorker).toHaveBeenCalledWith(true)
    expect(postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' })

    serviceWorker.dispatchEvent(new Event('controllerchange'))
    serviceWorker.dispatchEvent(new Event('controllerchange'))
    expect(onReload).toHaveBeenCalledOnce()
  })
})
