<template>
  <DialogRoot
    :open="modelValue"
    :modal="isModalMode"
    @update:open="handleOpenChange"
  >
    <DialogPortal force-mount>
      <Transition name="settings-overlay">
        <DialogOverlay v-if="modelValue" force-mount class="settings-overlay" />
      </Transition>

      <Transition name="settings-drawer">
        <DialogContent
          v-if="modelValue"
          force-mount
          as="aside"
          class="settings-sidebar tw:box-border tw:grid tw:grid-rows-[auto_minmax(0,1fr)] tw:overflow-hidden"
          :aria-modal="isModalMode ? 'true' : undefined"
          :aria-describedby="undefined"
          @open-auto-focus="handleOpenAutoFocus"
          @close-auto-focus="handleCloseAutoFocus"
          @pointer-down-outside="handleOutsideInteraction"
          @interact-outside="handleOutsideInteraction"
          @focus-outside="handleFocusOutside"
          @escape-key-down="handleEscapeKeyDown"
        >
          <header
            class="settings-header tw:flex tw:items-center tw:justify-between tw:gap-4"
          >
            <DialogTitle as="h2" id="settings-sidebar-title">
              {{ $t('settings.title') }}
            </DialogTitle>
            <button
              ref="closeButtonRef"
              class="ui-icon-button settings-close"
              type="button"
              :aria-label="$t('settings.close_sidebar')"
              @click="closeSidebar"
            >
              <i-material-symbols-close
                class="settings-icon"
                aria-hidden="true"
              />
            </button>
          </header>

          <div
            class="settings-content tw:min-h-0 tw:overflow-y-auto tw:overscroll-contain"
          >
            <SettingsGeneralSection
              :settings="settings"
              :default-settings="defaultSettings"
              :preference="preference"
              :locale="locale"
              @update:settings="updateSettings"
              @update:preference="setPreference"
              @update:locale="updateLanguage"
            />

            <SettingsCanvasSection
              :settings="settings"
              @update:settings="updateSettings"
            />

            <ShortcutSettings
              :model-value="settings.shortcuts"
              @update:model-value="updateSettings({ shortcuts: $event })"
            />

            <SettingsWorkflowSection
              :settings="settings"
              @update:settings="updateSettings"
            />

            <SettingsImportExportSection
              :settings="settings"
              @update:settings="updateSettings"
            />

            <SettingsPreviewSection
              ref="previewSectionRef"
              :settings="settings"
              :is-open="modelValue"
              @update:settings="updateSettings"
            />

            <section
              class="settings-section"
              aria-labelledby="settings-behaviour-title"
            >
              <h3 id="settings-behaviour-title" class="settings-section-title">
                {{ $t('settings.sections.safety') }}
              </h3>

              <SettingsSwitchRow
                id="confirmClear"
                :label="$t('settings.confirm_clear')"
                :model-value="settings.confirmClear"
                @update:model-value="updateSettings({ confirmClear: $event })"
              />
            </section>

            <section
              class="settings-section"
              aria-labelledby="settings-updates-title"
            >
              <h3 id="settings-updates-title" class="settings-section-title">
                {{ $t('settings.sections.updates') }}
              </h3>
              <div
                class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2"
              >
                <span class="settings-label">{{
                  $t('settings.updates.version')
                }}</span>
                <output class="settings-version"
                  >v{{ applicationVersion }}</output
                >
              </div>
              <template v-if="isInstalledPwa">
                <p class="settings-hint">{{ $t('settings.updates.hint') }}</p>
                <button
                  class="ui-button ui-button--primary update-check-button"
                  type="button"
                  :disabled="isCheckingPwaUpdates"
                  @click="void checkForPwaUpdates()"
                >
                  <i-material-symbols-system-update-alt
                    class="settings-icon"
                    aria-hidden="true"
                  />
                  {{
                    isCheckingPwaUpdates
                      ? $t('settings.updates.checking')
                      : $t('settings.updates.check')
                  }}
                </button>
              </template>
            </section>

            <footer class="settings-footer tw:grid tw:gap-2 tw:pt-3">
              <a
                class="ui-button ui-button--quiet settings-footer-action repository-link"
                href="https://github.com/SkyEye-FAST/unicucumber"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="$t('header.github')"
              >
                <i-fa6-brands-github class="settings-icon" aria-hidden="true" />
                {{ $t('header.github') }}
              </a>
              <button
                class="ui-button ui-button--quiet settings-footer-action reset-button"
                type="button"
                @click="showResetConfirm"
              >
                <i-material-symbols-restart-alt
                  class="settings-icon"
                  aria-hidden="true"
                />
                {{ $t('settings.reset') }}
              </button>
            </footer>
          </div>
        </DialogContent>
      </Transition>
    </DialogPortal>
  </DialogRoot>

  <DialogBox
    :show="showResetDialog"
    :title="$t('dialog.settings_reset.title')"
    :message="$t('dialog.settings_reset.message')"
    :confirm-text="$t('dialog.settings_reset.confirm')"
    @confirm="confirmReset"
    @cancel="showResetDialog = false"
  />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import {
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import { useI18n } from 'vue-i18n'

import { useLocalPreviewFont } from '@/composables/useLocalPreviewFont'
import { useSettings } from '@/composables/useSettings'
import { useTheme } from '@/composables/useTheme'
import { useInstalledPwa } from '@/platform/pwaEnvironment'
import {
  checkForPwaUpdates,
  isCheckingPwaUpdates,
} from '@/platform/pwaUpdateCheck'
import type { EditorSettings } from '@/types/glyph'
import { LOCALE_PREFERENCE_KEY, type SupportedLocale } from '@/utils/locale'
import {
  acquireOverlayLock,
  isNotificationEventTarget,
  releaseOverlayLock,
} from '@/utils/overlayStack'

import DialogBox from './DialogBox.vue'
import SettingsCanvasSection from './Settings/SettingsCanvasSection.vue'
import SettingsGeneralSection from './Settings/SettingsGeneralSection.vue'
import SettingsImportExportSection from './Settings/SettingsImportExportSection.vue'
import SettingsPreviewSection from './Settings/SettingsPreviewSection.vue'
import SettingsSwitchRow from './Settings/SettingsSwitchRow.vue'
import SettingsWorkflowSection from './Settings/SettingsWorkflowSection.vue'
import ShortcutSettings from './ShortcutSettings.vue'

const props = defineProps<{
  modelValue: boolean
  returnFocusTarget?: HTMLElement | null
  settings: EditorSettings
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'update:settings': [value: EditorSettings]
}>()

const { defaultSettings } = useSettings()
const { preference, setPreference } = useTheme()
const { removeLocalPreviewFont } = useLocalPreviewFont()
const { t: $t, locale } = useI18n()
const isInstalledPwa = useInstalledPwa()
const applicationVersion =
  (import.meta.env.VITE_APP_VERSION as string) || '0.0.0'

const modalQuery =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(max-width: 1023px)')
    : null
const isModalMode = ref(modalQuery?.matches ?? false)
const closeButtonRef = ref<HTMLButtonElement | null>(null)
const previewSectionRef = ref<InstanceType<
  typeof SettingsPreviewSection
> | null>(null)
const showResetDialog = ref(false)
let overlayLocked = false

const closeSidebar = (): void => emit('update:modelValue', false)

const handleOpenChange = (open: boolean): void => {
  if (!open && props.modelValue) {
    closeSidebar()
  }
}

const updateSettings = (patch: Partial<EditorSettings>): void => {
  emit('update:settings', { ...props.settings, ...patch })
}

const updateLanguage = (nextLocale: SupportedLocale): void => {
  locale.value = nextLocale
  try {
    window.localStorage.setItem(LOCALE_PREFERENCE_KEY, nextLocale)
  } catch {
    // The selection remains active for this session when storage is unavailable.
  }
}

const handleOpenAutoFocus = (event: Event): void => {
  if (closeButtonRef.value) {
    event.preventDefault()
    closeButtonRef.value.focus()
  }
}

const handleCloseAutoFocus = (event: Event): void => {
  if (props.returnFocusTarget) {
    event.preventDefault()
    props.returnFocusTarget.focus()
  }
}

const handleOutsideInteraction = (event: Event): void => {
  if (
    !isModalMode.value ||
    showResetDialog.value ||
    isNotificationEventTarget(event)
  ) {
    event.preventDefault()
  }
}

const handleFocusOutside = (event: Event): void => {
  if (!isModalMode.value || showResetDialog.value) {
    event.preventDefault()
  }
}

const handleEscapeKeyDown = (event: Event): void => {
  if (showResetDialog.value) {
    event.preventDefault()
  }
}

const syncOverlayLock = (): void => {
  const shouldLock = props.modelValue && isModalMode.value
  if (shouldLock && !overlayLocked) {
    acquireOverlayLock()
    overlayLocked = true
  } else if (!shouldLock && overlayLocked) {
    releaseOverlayLock()
    overlayLocked = false
  }
}

const handleModalQueryChange = (event: MediaQueryListEvent): void => {
  isModalMode.value = event.matches
  syncOverlayLock()
}

watch(
  () => [props.modelValue, isModalMode.value],
  () => {
    syncOverlayLock()
  },
  { immediate: true },
)

onMounted(() => {
  if (modalQuery) {
    isModalMode.value = modalQuery.matches
    modalQuery.addEventListener('change', handleModalQueryChange)
  }
  syncOverlayLock()
})

onBeforeUnmount(() => {
  modalQuery?.removeEventListener('change', handleModalQueryChange)
  if (overlayLocked) releaseOverlayLock()
})

const showResetConfirm = (): void => {
  showResetDialog.value = true
}

const confirmReset = (): void => {
  emit('update:settings', { ...defaultSettings })
  setPreference('auto')
  previewSectionRef.value?.resetTransientState()
  void removeLocalPreviewFont().catch(() => undefined)
  showResetDialog.value = false
}
</script>

<style scoped>
/* Drawer surfaces and safe-area sizing. */
.settings-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-drawer);
  background: color-mix(in srgb, var(--modal-overlay) 58%, transparent);
}

.settings-sidebar {
  position: fixed;
  inset: 0 0 0 auto;
  z-index: calc(var(--z-drawer) + 1);
  width: clamp(20rem, 30vw, 24rem);
  height: 100dvh;
  border-left: 1px solid var(--border-color);
  background: var(--background-light);
  box-shadow: -0.35rem 0 1.4rem rgba(0, 0, 0, 0.14);
  color: var(--text-color);
}

.settings-header {
  min-height: 4rem;
  padding: max(var(--space-3), env(safe-area-inset-top))
    max(var(--space-4), env(safe-area-inset-right)) var(--space-3)
    var(--space-6);
  border-bottom: 1px solid var(--border-color);
  background: var(--background-light);
}

.settings-header h2 {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 750;
  letter-spacing: -0.025em;
}

.settings-close {
  flex: none;
  width: var(--control-height);
  height: var(--control-height);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
}

.settings-content :deep(.settings-icon),
.settings-icon {
  display: block;
  flex: none;
  font-size: 1.25rem;
}

.settings-content {
  padding: 0 var(--space-6) max(var(--space-6), env(safe-area-inset-bottom));
  scrollbar-gutter: stable;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}

/* Shared section hierarchy and field typography across Settings subsections. */
.settings-content :deep(.settings-section) {
  min-width: 0;
  margin: 0;
  padding: var(--space-4) 0;
  border: 0;
  border-bottom: 1px solid var(--border-color);
}

.settings-content > :deep(.settings-section:first-child) {
  margin-top: var(--space-6);
}

.settings-content :deep(.settings-section-title) {
  display: block;
  margin: 0 0 var(--space-3);
  padding: 0;
  color: var(--text-color);
  font-size: 0.9375rem;
  font-weight: 750;
  line-height: 1.25;
}

.settings-content :deep(.settings-description) {
  margin: calc(var(--space-1) * -1) 0 var(--space-3);
  color: var(--text-secondary);
  font-size: 0.825rem;
  line-height: 1.45;
}

.settings-content :deep(.settings-hint) {
  margin: var(--space-2) 0 0;
  color: var(--text-secondary);
  font-size: 0.75rem;
  line-height: 1.4;
}

.settings-content :deep(.settings-section-title + .settings-field) {
  margin-top: 0;
}

.settings-content :deep(.settings-label),
.settings-content :deep(.settings-field-label) {
  min-width: 0;
  color: var(--text-color);
  font-size: 0.8125rem;
  font-weight: 650;
  line-height: 1.4;
}

.settings-content :deep(.settings-field-label) {
  display: block;
}

.settings-content :deep(.settings-field-label--spaced) {
  margin-top: var(--space-4);
}

.settings-content :deep(.settings-field--inline) {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-3);
}

.settings-content :deep(.settings-field--inline .custom-select) {
  min-width: 8rem;
  max-width: 12.5rem;
}

.settings-content :deep(.settings-field .custom-select) {
  box-sizing: border-box;
  width: 100%;
  border: 1px solid var(--input-border);
  border-radius: var(--radius-sm);
  background: var(--input-background);
  color: var(--text-color);
}

.settings-content :deep(.settings-field .custom-select__trigger) {
  min-height: var(--control-height);
}

.settings-version {
  justify-self: end;
  color: var(--text-secondary);
  font-family: var(--monospace-font);
  font-size: 0.8125rem;
  font-weight: 650;
}

.update-check-button {
  width: 100%;
  margin-top: var(--space-3);
  min-height: var(--control-height);
}

.settings-footer {
  border-top: 1px solid var(--border-color);
  padding-top: var(--space-4);
}

.settings-footer-action {
  width: 100%;
  min-height: var(--control-height);
  justify-content: flex-start;
  padding-inline: var(--space-3);
  border-radius: var(--radius-sm);
  border-color: transparent;
  color: var(--text-color);
  text-align: left;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
  transition:
    background-color 150ms ease,
    color 150ms ease;
}

.settings-footer-action .settings-icon {
  color: var(--primary-color);
  margin-right: 0.25rem;
}

.settings-footer-action.reset-button:hover {
  color: var(--danger-text);
  background: color-mix(in srgb, var(--danger-color) 8%, transparent);
}

.settings-footer-action.reset-button:hover .settings-icon {
  color: var(--danger-text);
}

/* Drawer motion and responsive adjustments. */
.settings-drawer-enter-active {
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 180ms ease-out;
}

.settings-drawer-leave-active {
  transition:
    transform 180ms cubic-bezier(0.4, 0, 1, 1),
    opacity 140ms ease-in;
}

.settings-overlay-enter-active {
  transition: opacity 200ms ease-out;
}

.settings-overlay-leave-active {
  transition: opacity 160ms ease-in;
}

.settings-drawer-enter-from,
.settings-drawer-leave-to {
  opacity: 0.82;
  transform: translateX(calc(100% + var(--space-4)));
}

.settings-overlay-enter-from,
.settings-overlay-leave-to {
  opacity: 0;
}

@media (min-width: 1024px) {
  .settings-overlay {
    display: none;
  }
}

@media (min-width: 720px) and (max-width: 1023px) {
  .settings-sidebar {
    width: min(36rem, calc(100vw - 3rem));
  }
}

@media (max-width: 719px) {
  .settings-sidebar {
    inset: 0;
    width: 100vw;
    border-left: 0;
    box-shadow: none;
  }

  .settings-header {
    min-height: 3.5rem;
    padding-top: max(var(--space-3), env(safe-area-inset-top));
    padding-right: max(var(--space-3), env(safe-area-inset-right));
    padding-bottom: var(--space-3);
    padding-left: max(var(--space-4), env(safe-area-inset-left));
  }

  .settings-header h2 {
    font-size: 1.25rem;
  }

  .settings-close {
    width: 2.75rem;
    height: 2.75rem;
  }

  .settings-content {
    padding-top: var(--space-2);
    padding-right: max(var(--space-4), env(safe-area-inset-right));
    padding-bottom: calc(
      var(--space-6) + env(safe-area-inset-bottom, 0px) + 1.5rem
    );
    padding-left: max(var(--space-4), env(safe-area-inset-left));
  }

  .settings-content > :deep(.settings-section:first-child) {
    margin-top: var(--space-3);
  }

  .settings-content :deep(.settings-field--inline) {
    gap: var(--space-2);
  }

  .settings-content :deep(.settings-field--inline .custom-select) {
    min-width: 7.25rem;
    max-width: min(10.5rem, 48vw);
  }
}

@media (prefers-reduced-motion: reduce) {
  .settings-drawer-enter-active,
  .settings-drawer-leave-active,
  .settings-overlay-enter-active,
  .settings-overlay-leave-active {
    transition: none;
  }
}
</style>
