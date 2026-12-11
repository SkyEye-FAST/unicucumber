import { computed, readonly, ref } from 'vue'

export type ThemePreference = 'auto' | 'light' | 'dark'
export type ResolvedTheme = Exclude<ThemePreference, 'auto'>

export const THEME_PREFERENCE_KEY = 'unicucumber_theme_preference'

const SYSTEM_THEME_QUERY = '(prefers-color-scheme: dark)'
const THEME_TRANSITION_CLASS = 'theme-transitioning'
const THEME_TRANSITION_DURATION_MS = 200

const preference = ref<ThemePreference>('auto')
const resolvedTheme = ref<ResolvedTheme>('light')
const isDark = computed(() => resolvedTheme.value === 'dark')

let mediaQuery: MediaQueryList | null = null
let listenerAttached = false
let initialized = false
let transitionTimer: ReturnType<typeof setTimeout> | null = null

const parseStoredPreference = (value: unknown): ThemePreference | null =>
  value === 'auto' || value === 'light' || value === 'dark' ? value : null

const persistPreference = (value: ThemePreference): boolean => {
  if (typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(THEME_PREFERENCE_KEY, value)
    return true
  } catch {
    return false
  }
}

const loadPreference = (): ThemePreference => {
  if (typeof window === 'undefined') return 'auto'

  try {
    const stored = window.localStorage.getItem(THEME_PREFERENCE_KEY)
    const parsed = parseStoredPreference(stored) ?? 'auto'
    persistPreference(parsed)
    return parsed
  } catch {
    return 'auto'
  }
}

const getSystemTheme = (): ResolvedTheme =>
  mediaQuery?.matches ? 'dark' : 'light'

const clearThemeTransition = (): void => {
  if (transitionTimer !== null) {
    clearTimeout(transitionTimer)
    transitionTimer = null
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove(THEME_TRANSITION_CLASS)
  }
}

const triggerThemeTransition = (): void => {
  if (typeof document === 'undefined') return
  clearThemeTransition()
  document.documentElement.classList.add(THEME_TRANSITION_CLASS)
  transitionTimer = setTimeout(() => {
    transitionTimer = null
    document.documentElement.classList.remove(THEME_TRANSITION_CLASS)
  }, THEME_TRANSITION_DURATION_MS)
}

const applyResolvedTheme = (animate = false): void => {
  const previousTheme = resolvedTheme.value
  const nextTheme =
    preference.value === 'auto' ? getSystemTheme() : preference.value
  if (animate && nextTheme !== previousTheme) {
    triggerThemeTransition()
  }
  resolvedTheme.value = nextTheme

  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = nextTheme
  document.documentElement.style.colorScheme = nextTheme
}

const handleSystemThemeChange = (): void => {
  if (preference.value === 'auto') applyResolvedTheme()
}

const removeSystemListener = (): void => {
  if (!mediaQuery || !listenerAttached) return
  mediaQuery.removeEventListener('change', handleSystemThemeChange)
  listenerAttached = false
}

const syncSystemListener = (): void => {
  if (!mediaQuery || !initialized) return
  if (preference.value === 'auto' && !listenerAttached) {
    mediaQuery.addEventListener('change', handleSystemThemeChange)
    listenerAttached = true
  } else if (preference.value !== 'auto') {
    removeSystemListener()
  }
}

export const initializeTheme = (): void => {
  if (typeof window === 'undefined') return
  if (!mediaQuery) mediaQuery = window.matchMedia(SYSTEM_THEME_QUERY)

  if (!initialized) {
    preference.value = loadPreference()
    initialized = true
  }

  syncSystemListener()
  applyResolvedTheme()
}

export const setThemePreference = (value: ThemePreference): void => {
  if (!initialized) initializeTheme()
  preference.value = value
  persistPreference(preference.value)
  syncSystemListener()
  applyResolvedTheme(true)
}

export const toggleTheme = (): void => {
  if (!initialized) initializeTheme()
  const nextPreference: Record<ThemePreference, ThemePreference> = {
    auto: 'light',
    light: 'dark',
    dark: 'auto',
  }
  setThemePreference(nextPreference[preference.value])
}

export const disposeTheme = (): void => {
  clearThemeTransition()
  removeSystemListener()
  mediaQuery = null
  initialized = false
}

export function useTheme() {
  return {
    preference: readonly(preference),
    resolvedTheme: readonly(resolvedTheme),
    isDark,
    setPreference: setThemePreference,
    toggleTheme,
  }
}
