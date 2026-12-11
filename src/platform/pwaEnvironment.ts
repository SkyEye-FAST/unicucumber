import { getCurrentScope, onScopeDispose, readonly, ref, type Ref } from 'vue'

const INSTALLED_DISPLAY_MODE_QUERIES = [
  '(display-mode: standalone)',
  '(display-mode: window-controls-overlay)',
] as const

const LEGACY_WORKBOX_CACHE_PREFIXES = [
  'workbox-precache-',
  'unicucumber-optional-modules-',
] as const

const DEFAULT_INSTALL_TIMEOUT_MS = 30_000

interface StandaloneNavigator extends Navigator {
  standalone?: boolean
}

export type ServiceWorkerUpdateOutcome = 'ready' | 'up-to-date' | 'failed'

export const getServiceWorkerContainer = (): ServiceWorkerContainer | null =>
  typeof navigator !== 'undefined' && 'serviceWorker' in navigator
    ? navigator.serviceWorker
    : null

export const isInstalledPwaEnvironment = (): boolean => {
  if (typeof window === 'undefined') return false
  if (
    typeof navigator !== 'undefined' &&
    (navigator as StandaloneNavigator).standalone === true
  ) {
    return true
  }
  if (
    typeof document !== 'undefined' &&
    document.referrer.startsWith('android-app://')
  ) {
    return true
  }
  if (typeof window.matchMedia !== 'function') return false
  return INSTALLED_DISPLAY_MODE_QUERIES.some(
    (query) => window.matchMedia(query).matches,
  )
}

export const useInstalledPwa = (): Readonly<Ref<boolean>> => {
  const installed = ref(isInstalledPwaEnvironment())
  const sync = (): void => {
    installed.value = isInstalledPwaEnvironment()
  }

  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
  ) {
    const mediaQueries = INSTALLED_DISPLAY_MODE_QUERIES.map((query) =>
      window.matchMedia(query),
    )
    for (const query of mediaQueries) {
      query.addEventListener?.('change', sync)
    }
    if (getCurrentScope()) {
      onScopeDispose(() => {
        for (const query of mediaQueries) {
          query.removeEventListener?.('change', sync)
        }
      })
    }
  }

  return readonly(installed)
}

export const cleanupLegacyServiceWorkers = async (): Promise<boolean> => {
  const serviceWorker = getServiceWorkerContainer()
  if (!serviceWorker || typeof serviceWorker.getRegistrations !== 'function') {
    return false
  }
  try {
    const registrations = await serviceWorker.getRegistrations()
    if (registrations.length === 0) return false

    await Promise.allSettled(
      registrations.map((existingRegistration) =>
        existingRegistration.unregister(),
      ),
    )

    if (typeof caches !== 'undefined') {
      const cacheNames = await caches.keys()
      await Promise.allSettled(
        cacheNames
          .filter((name) =>
            LEGACY_WORKBOX_CACHE_PREFIXES.some((prefix) =>
              name.startsWith(prefix),
            ),
          )
          .map((name) => caches.delete(name)),
      )
    }

    return true
  } catch (error) {
    console.warn('Unable to clean up legacy service worker state.', error)
    return false
  }
}

export const waitForServiceWorkerUpdate = (
  registration: ServiceWorkerRegistration,
  hasController: boolean,
  timeoutMs = DEFAULT_INSTALL_TIMEOUT_MS,
): Promise<ServiceWorkerUpdateOutcome> => {
  if (registration.waiting) return Promise.resolve('ready')

  const installing = registration.installing
  if (!installing) return Promise.resolve('up-to-date')

  const evaluateState = (
    state: ServiceWorkerState,
  ): ServiceWorkerUpdateOutcome | null => {
    if (state === 'installed') {
      return registration.waiting || hasController ? 'ready' : 'up-to-date'
    }
    if (state === 'activated') return 'up-to-date'
    if (state === 'redundant') return 'failed'
    return null
  }

  const immediate = evaluateState(installing.state)
  if (immediate !== null) return Promise.resolve(immediate)

  return new Promise<ServiceWorkerUpdateOutcome>((resolve) => {
    let settled = false
    const finish = (outcome: ServiceWorkerUpdateOutcome): void => {
      if (settled) return
      settled = true
      installing.removeEventListener('statechange', handleStateChange)
      clearTimeout(timer)
      resolve(outcome)
    }
    const handleStateChange = (): void => {
      const outcome = evaluateState(installing.state)
      if (outcome !== null) finish(outcome)
    }
    const timer = setTimeout(() => {
      finish(registration.waiting ? 'ready' : 'failed')
    }, timeoutMs)

    installing.addEventListener('statechange', handleStateChange)
  })
}

export interface ActivateWaitingServiceWorkerOptions {
  registration: ServiceWorkerRegistration | null
  updateServiceWorker: ((reloadPage?: boolean) => Promise<void>) | null
  onReload?: () => void
}

export const activateWaitingServiceWorker = async ({
  registration,
  updateServiceWorker,
  onReload,
}: ActivateWaitingServiceWorkerOptions): Promise<boolean> => {
  const serviceWorker = getServiceWorkerContainer()
  const activeRegistration =
    registration ?? (await serviceWorker?.getRegistration()) ?? null
  const waitingWorker = activeRegistration?.waiting ?? null

  if (serviceWorker && waitingWorker) {
    let reloaded = false
    const reloadPage =
      onReload ??
      (() => {
        window.location.reload()
      })
    const handleControllerChange = (): void => {
      if (reloaded) return
      reloaded = true
      reloadPage()
    }
    serviceWorker.addEventListener('controllerchange', handleControllerChange, {
      once: true,
    })

    if (updateServiceWorker) {
      await updateServiceWorker(true)
    }
    if (activeRegistration?.waiting === waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' })
    }
    return true
  }

  if (updateServiceWorker) {
    await updateServiceWorker(true)
  }
  return false
}
