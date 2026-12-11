<template>
  <Teleport to="body">
    <Transition name="settings-overlay">
      <div
        v-if="modelValue"
        class="settings-overlay"
        aria-hidden="true"
        @click="closeSidebar"
      ></div>
    </Transition>

    <Transition name="settings-drawer">
      <aside
        v-if="modelValue"
        ref="sidebarRef"
        class="settings-sidebar tw:box-border tw:grid tw:grid-rows-[auto_minmax(0,1fr)] tw:overflow-hidden"
        role="dialog"
        :aria-modal="isModalMode ? 'true' : undefined"
        aria-labelledby="settings-sidebar-title"
        @click.stop
      >
        <header
          class="settings-header tw:flex tw:items-center tw:justify-between tw:gap-4"
        >
          <h2 id="settings-sidebar-title">{{ $t('settings.title') }}</h2>
          <button
            ref="closeButtonRef"
            class="ui-icon-button settings-close"
            type="button"
            :aria-label="$t('settings.close_sidebar')"
            @click="closeSidebar"
          >
            <i-material-symbols-close class="settings-icon" />
          </button>
        </header>

        <div
          class="settings-content tw:min-h-0 tw:overflow-y-auto tw:overscroll-contain"
        >
          <fieldset
            class="settings-section"
            aria-describedby="appearance-description"
          >
            <legend class="settings-section-title">
              {{ $t('settings.sections.general') }}
            </legend>
            <span class="settings-field-label">{{
              $t('settings.appearance.label')
            }}</span>
            <p id="appearance-description" class="settings-description">
              {{ $t('settings.appearance.follow_system') }}
            </p>
            <div class="appearance-segment">
              <label class="appearance-choice">
                <input
                  type="radio"
                  name="appearance"
                  value="auto"
                  :checked="preference === 'auto'"
                  @change="setPreference('auto')"
                />
                <span class="appearance-option">
                  <i-material-symbols-brightness-auto class="appearance-icon" />
                  <span>{{ $t('settings.appearance.auto') }}</span>
                </span>
              </label>
              <label class="appearance-choice">
                <input
                  type="radio"
                  name="appearance"
                  value="light"
                  :checked="preference === 'light'"
                  @change="setPreference('light')"
                />
                <span class="appearance-option">
                  <i-material-symbols-light-mode class="appearance-icon" />
                  <span>{{ $t('settings.appearance.light') }}</span>
                </span>
              </label>
              <label class="appearance-choice">
                <input
                  type="radio"
                  name="appearance"
                  value="dark"
                  :checked="preference === 'dark'"
                  @change="setPreference('dark')"
                />
                <span class="appearance-option">
                  <i-material-symbols-dark-mode class="appearance-icon" />
                  <span>{{ $t('settings.appearance.dark') }}</span>
                </span>
              </label>
            </div>

            <div
              class="glyph-colors"
              role="group"
              aria-labelledby="glyph-colors-label"
              aria-describedby="glyph-colors-description"
            >
              <div
                class="glyph-colors-header tw:flex tw:flex-wrap tw:items-start tw:justify-between tw:gap-x-3 tw:gap-y-2"
              >
                <div>
                  <span id="glyph-colors-label" class="settings-field-label">
                    {{ $t('settings.glyph_colors.label') }}
                  </span>
                  <p
                    id="glyph-colors-description"
                    class="settings-hint glyph-colors-description"
                  >
                    {{ $t('settings.glyph_colors.description') }}
                  </p>
                </div>
                <button
                  class="ui-button ui-button--quiet glyph-colors-reset"
                  type="button"
                  :disabled="glyphColorsAreDefault"
                  @click="resetGlyphColors"
                >
                  <i-material-symbols-restart-alt class="settings-icon" />
                  {{ $t('settings.glyph_colors.restore_defaults') }}
                </button>
              </div>

              <div
                class="glyph-color-themes tw:mt-3 tw:grid tw:grid-cols-2 tw:gap-2"
              >
                <div
                  v-for="colorTheme in glyphColorThemes"
                  :key="colorTheme.id"
                  class="glyph-color-theme tw:grid tw:min-w-0 tw:gap-3 tw:p-3"
                >
                  <div
                    class="glyph-color-theme-header tw:flex tw:items-center tw:justify-between tw:gap-2"
                  >
                    <strong>{{ colorTheme.label }}</strong>
                    <span
                      class="glyph-color-sample"
                      :style="{
                        color: settings[colorTheme.foregroundKey],
                        backgroundColor: settings[colorTheme.backgroundKey],
                      }"
                      aria-hidden="true"
                    ></span>
                  </div>

                  <label class="glyph-color-field tw:grid tw:min-w-0 tw:gap-1">
                    <span class="settings-label">{{
                      $t('settings.glyph_colors.foreground')
                    }}</span>
                    <span
                      class="tw:grid tw:min-w-0 tw:grid-cols-[var(--control-height)_minmax(0,1fr)] tw:items-center tw:gap-2"
                    >
                      <input
                        :id="colorTheme.foregroundKey"
                        class="glyph-color-input"
                        type="color"
                        :value="settings[colorTheme.foregroundKey]"
                        :aria-label="
                          $t('settings.glyph_colors.input_label', {
                            theme: colorTheme.label,
                            color: $t('settings.glyph_colors.foreground'),
                          })
                        "
                        @input="
                          updateGlyphColor(colorTheme.foregroundKey, $event)
                        "
                      />
                      <code class="glyph-color-value tw:min-w-0 tw:truncate">{{
                        formatHexColor(settings[colorTheme.foregroundKey])
                      }}</code>
                    </span>
                  </label>

                  <label class="glyph-color-field tw:grid tw:min-w-0 tw:gap-1">
                    <span class="settings-label">{{
                      $t('settings.glyph_colors.background')
                    }}</span>
                    <span
                      class="tw:grid tw:min-w-0 tw:grid-cols-[var(--control-height)_minmax(0,1fr)] tw:items-center tw:gap-2"
                    >
                      <input
                        :id="colorTheme.backgroundKey"
                        class="glyph-color-input"
                        type="color"
                        :value="settings[colorTheme.backgroundKey]"
                        :aria-label="
                          $t('settings.glyph_colors.input_label', {
                            theme: colorTheme.label,
                            color: $t('settings.glyph_colors.background'),
                          })
                        "
                        @input="
                          updateGlyphColor(colorTheme.backgroundKey, $event)
                        "
                      />
                      <code class="glyph-color-value tw:min-w-0 tw:truncate">{{
                        formatHexColor(settings[colorTheme.backgroundKey])
                      }}</code>
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div
              class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2"
            >
              <span class="settings-label">{{
                $t('settings.language.label')
              }}</span>
              <CustomSelect
                :model-value="locale"
                :ariaLabel="$t('settings.language.label')"
                :options="languageOptions"
                @update:model-value="updateLanguage"
              />
            </div>
          </fieldset>

          <section
            class="settings-section"
            aria-labelledby="settings-drawing-title"
          >
            <h3 id="settings-drawing-title" class="settings-section-title">
              {{ $t('settings.sections.canvas') }}
            </h3>

            <div
              class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2"
            >
              <span class="settings-label">{{
                $t('settings.glyph_width.label')
              }}</span>
              <CustomSelect
                :model-value="settings.glyphWidth"
                :ariaLabel="$t('settings.glyph_width.label')"
                :options="glyphWidthOptions"
                @update:model-value="updateGlyphWidth"
              />
            </div>

            <div
              class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2"
            >
              <span class="settings-label">{{
                $t('settings.draw_mode.label')
              }}</span>
              <CustomSelect
                :model-value="settings.drawMode"
                :ariaLabel="$t('settings.draw_mode.label')"
                :options="drawModeOptions"
                @update:model-value="updateDrawMode"
              />
            </div>

            <label
              class="settings-check-row tw:mt-2 tw:flex tw:items-center tw:justify-between tw:gap-4"
              for="showBorder"
            >
              <span class="settings-label">
                {{ $t('settings.show_border') }}
              </span>
              <input
                id="showBorder"
                type="checkbox"
                role="switch"
                :checked="settings.showBorder"
                @change="updateBoolean('showBorder', $event)"
              />
            </label>

            <label
              class="settings-check-row tw:mt-2 tw:flex tw:items-center tw:justify-between tw:gap-4"
              for="enableSelection"
            >
              <span class="settings-label">{{
                $t('settings.enable_selection')
              }}</span>
              <input
                id="enableSelection"
                type="checkbox"
                role="switch"
                :checked="settings.enableSelection"
                @change="updateBoolean('enableSelection', $event)"
              />
            </label>

            <label
              class="settings-check-row tw:mt-2 tw:flex tw:items-center tw:justify-between tw:gap-4"
              for="alwaysShowMouseCursor"
            >
              <span class="settings-label">
                {{ $t('settings.always_show_mouse_cursor') }}
              </span>
              <input
                id="alwaysShowMouseCursor"
                type="checkbox"
                role="switch"
                :checked="settings.alwaysShowMouseCursor"
                @change="updateBoolean('alwaysShowMouseCursor', $event)"
              />
            </label>
          </section>

          <ShortcutSettings
            :model-value="settings.shortcuts"
            @update:model-value="
              emit('update:settings', { ...settings, shortcuts: $event })
            "
          />

          <section
            class="settings-section"
            aria-labelledby="settings-workflow-title"
          >
            <h3 id="settings-workflow-title" class="settings-section-title">
              {{ $t('settings.sections.workflow') }}
            </h3>
            <label
              class="settings-check-row tw:mt-2 tw:flex tw:items-center tw:justify-between tw:gap-4"
              for="autoSaveEnabled"
            >
              <span class="settings-label">{{
                $t('settings.auto_save_enabled')
              }}</span>
              <input
                id="autoSaveEnabled"
                type="checkbox"
                role="switch"
                :checked="settings.autoSaveEnabled"
                @change="updateBoolean('autoSaveEnabled', $event)"
              />
            </label>
            <div
              class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2"
            >
              <span class="settings-label">{{
                $t('settings.auto_save_interval')
              }}</span>
              <CustomSelect
                :model-value="settings.autoSaveInterval"
                :ariaLabel="$t('settings.auto_save_interval')"
                :disabled="!settings.autoSaveEnabled"
                :options="autoSaveIntervalOptions"
                @update:model-value="updateAutoSaveInterval"
              />
            </div>
            <p class="settings-hint">{{ $t('settings.auto_save_hint') }}</p>
          </section>

          <section
            class="settings-section"
            aria-labelledby="settings-import-export-title"
          >
            <h3
              id="settings-import-export-title"
              class="settings-section-title"
            >
              {{ $t('settings.sections.import_export') }}
            </h3>

            <span class="settings-field-label">{{
              $t('settings.export_defaults')
            }}</span>
            <div
              class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2"
            >
              <span class="settings-label">{{
                $t('settings.export_scale')
              }}</span>
              <CustomSelect
                :model-value="settings.exportScale"
                :ariaLabel="$t('settings.export_scale')"
                :options="exportScaleOptions"
                @update:model-value="updateExportScale"
              />
            </div>
            <label
              class="settings-check-row tw:mt-2 tw:flex tw:items-center tw:justify-between tw:gap-4"
              for="exportTransparent"
            >
              <span class="settings-label">{{
                $t('settings.export_transparent')
              }}</span>
              <input
                id="exportTransparent"
                type="checkbox"
                role="switch"
                :checked="settings.exportTransparent"
                @change="updateBoolean('exportTransparent', $event)"
              />
            </label>

            <span class="settings-field-label settings-field-label--spaced">{{
              $t('settings.image_import_defaults')
            }}</span>
            <div
              class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2"
            >
              <span class="settings-label">{{
                $t('settings.image_import_mode')
              }}</span>
              <CustomSelect
                :model-value="settings.imageImportMode"
                :ariaLabel="$t('settings.image_import_mode')"
                :options="imageImportModeOptions"
                @update:model-value="updateImageImportMode"
              />
            </div>
            <div
              class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2"
            >
              <label class="settings-label" for="imageImportThreshold">{{
                $t('settings.image_import_threshold')
              }}</label>
              <input
                id="imageImportThreshold"
                class="settings-number-input"
                type="number"
                min="0"
                max="255"
                step="1"
                :value="settings.imageImportThreshold"
                @change="updateImageImportThreshold"
              />
            </div>
            <label
              class="settings-check-row tw:mt-2 tw:flex tw:items-center tw:justify-between tw:gap-4"
              for="imageImportTransparentAsWhite"
            >
              <span class="settings-label">{{
                $t('settings.image_import_transparent_white')
              }}</span>
              <input
                id="imageImportTransparentAsWhite"
                type="checkbox"
                role="switch"
                :checked="settings.imageImportTransparentAsWhite"
                @change="updateBoolean('imageImportTransparentAsWhite', $event)"
              />
            </label>
          </section>

          <section
            class="settings-section"
            aria-labelledby="settings-glyph-title"
          >
            <h3 id="settings-glyph-title" class="settings-section-title">
              {{ $t('settings.sections.glyph_preview') }}
            </h3>

            <div
              class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2"
            >
              <span class="settings-label">{{
                $t('settings.glyph_preview.label')
              }}</span>
              <CustomSelect
                :model-value="settings.glyphPreviewMode"
                :ariaLabel="$t('settings.glyph_preview.label')"
                :options="glyphPreviewModeOptions"
                @update:model-value="updatePreviewMode"
              />
            </div>

            <div
              class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2"
            >
              <span class="settings-label">{{
                $t('settings.glyph_library_density')
              }}</span>
              <CustomSelect
                :model-value="settings.glyphLibraryDensity"
                :ariaLabel="$t('settings.glyph_library_density')"
                :options="glyphLibraryDensityOptions"
                @update:model-value="updateGlyphLibraryDensity"
              />
            </div>

            <label
              class="settings-check-row tw:mt-2 tw:flex tw:items-center tw:justify-between tw:gap-4"
              for="preserveGlyphLibraryFilters"
            >
              <span class="settings-label">{{
                $t('settings.preserve_glyph_library_filters')
              }}</span>
              <input
                id="preserveGlyphLibraryFilters"
                type="checkbox"
                role="switch"
                :checked="settings.preserveGlyphLibraryFilters"
                @change="updateBoolean('preserveGlyphLibraryFilters', $event)"
              />
            </label>
            <p class="settings-hint">
              {{ $t('settings.preserve_glyph_library_filters_hint') }}
            </p>

            <label
              class="settings-check-row tw:mt-2 tw:flex tw:items-center tw:justify-between tw:gap-4"
              for="glyphManagerPushEditor"
            >
              <span class="settings-label">{{
                $t('settings.glyph_manager_push_editor')
              }}</span>
              <input
                id="glyphManagerPushEditor"
                type="checkbox"
                role="switch"
                :checked="settings.glyphManagerPushEditor"
                @change="updateBoolean('glyphManagerPushEditor', $event)"
              />
            </label>
            <p class="settings-hint">
              {{ $t('settings.glyph_manager_push_editor_hint') }}
            </p>

            <div class="settings-field tw:mt-3 tw:grid tw:gap-2">
              <span id="browser-font-label" class="settings-field-label">
                {{ $t('settings.browser_preview_font') }}
              </span>
              <input
                ref="localFontInputRef"
                class="visually-hidden"
                type="file"
                :accept="LOCAL_PREVIEW_FONT_ACCEPT"
                @change="handleLocalFontImport"
              />
              <div class="tw:grid tw:gap-2">
                <div class="local-font-actions tw:flex tw:flex-wrap tw:gap-2">
                  <button
                    class="ui-button"
                    type="button"
                    :disabled="localPreviewFontLoading"
                    @click="openLocalFontPicker"
                  >
                    <i-material-symbols-upload-file-outline
                      class="settings-icon"
                    />
                    {{
                      localPreviewFontName
                        ? $t('settings.local_font.replace')
                        : $t('settings.local_font.import')
                    }}
                  </button>
                  <button
                    v-if="localPreviewFontActive"
                    class="ui-button ui-button--quiet"
                    type="button"
                    :disabled="localPreviewFontLoading"
                    @click="clearLocalFont"
                  >
                    {{ $t('settings.local_font.remove') }}
                  </button>
                </div>
                <div
                  v-if="localPreviewFontName"
                  class="local-font-status tw:grid tw:gap-[0.2rem] tw:px-3 tw:py-2"
                  role="status"
                >
                  <strong class="local-font-name">{{
                    $t('settings.local_font.active', {
                      name: localPreviewFontName,
                    })
                  }}</strong>
                  <span>{{ $t('settings.local_font.priority_hint') }}</span>
                  <span v-if="!localPreviewFontPersisted">
                    {{ $t('settings.local_font.session_only') }}
                  </span>
                </div>
                <p v-else class="settings-hint">
                  {{ $t('settings.local_font.supported') }}
                </p>
                <p
                  v-if="localFontErrorMessage"
                  class="local-font-error"
                  role="alert"
                >
                  {{ localFontErrorMessage }}
                </p>
              </div>
              <button
                class="ui-button font-button"
                type="button"
                aria-labelledby="browser-font-label"
                :aria-expanded="showFontEdit"
                aria-controls="font-editor"
                :title="settings.browserPreviewFont"
                @click="toggleFontEdit"
              >
                <span class="tw:min-w-0 tw:truncate">{{
                  settings.browserPreviewFont
                }}</span>
                <i-material-symbols-edit class="settings-icon" />
              </button>

              <div
                v-if="showFontEdit"
                id="font-editor"
                class="tw:grid tw:gap-2 tw:pt-1"
              >
                <label for="fontInput" class="visually-hidden">
                  {{ $t('settings.font_edit.title') }}
                </label>
                <textarea
                  id="fontInput"
                  ref="fontInputRef"
                  v-model="tempFont"
                  class="font-input"
                  rows="5"
                ></textarea>
                <div class="tw:flex tw:justify-end tw:gap-2">
                  <button
                    class="ui-button ui-button--primary"
                    type="button"
                    :disabled="tempFont.trim().length === 0"
                    @click="saveFontEdit"
                  >
                    {{ $t('settings.font_edit.save') }}
                  </button>
                  <button
                    class="ui-button ui-button--quiet"
                    type="button"
                    @click="cancelFontEdit"
                  >
                    {{ $t('settings.font_edit.cancel') }}
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section
            class="settings-section"
            aria-labelledby="settings-behaviour-title"
          >
            <h3 id="settings-behaviour-title" class="settings-section-title">
              {{ $t('settings.sections.safety') }}
            </h3>

            <label
              class="settings-check-row tw:mt-2 tw:flex tw:items-center tw:justify-between tw:gap-4"
              for="confirmClear"
            >
              <span class="settings-label">
                {{ $t('settings.confirm_clear') }}
              </span>
              <input
                id="confirmClear"
                type="checkbox"
                role="switch"
                :checked="settings.confirmClear"
                @change="updateBoolean('confirmClear', $event)"
              />
            </label>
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
            <p class="settings-hint">{{ $t('settings.updates.hint') }}</p>
            <button
              class="ui-button ui-button--primary update-check-button"
              type="button"
              :disabled="isCheckingPwaUpdates"
              @click="void checkForPwaUpdates()"
            >
              <i-material-symbols-system-update-alt class="settings-icon" />
              {{
                isCheckingPwaUpdates
                  ? $t('settings.updates.checking')
                  : $t('settings.updates.check')
              }}
            </button>
          </section>

          <footer class="settings-footer tw:grid tw:gap-2 tw:pt-3">
            <a
              class="ui-button ui-button--quiet settings-footer-action repository-link"
              href="https://github.com/SkyEye-FAST/unicucumber"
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
              <i-material-symbols-restart-alt class="settings-icon" />
              {{ $t('settings.reset') }}
            </button>
          </footer>
        </div>
      </aside>
    </Transition>
  </Teleport>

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
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useI18n } from 'vue-i18n'

import CustomSelect, {
  type CustomSelectOption,
} from '@/components/CustomSelect.vue'
import {
  LOCAL_PREVIEW_FONT_ACCEPT,
  useLocalPreviewFont,
} from '@/composables/useLocalPreviewFont'
import { useSettings } from '@/composables/useSettings'
import { useTheme } from '@/composables/useTheme'
import {
  checkForPwaUpdates,
  isCheckingPwaUpdates,
} from '@/platform/pwaUpdateCheck'
import type { EditorSettings } from '@/types/glyph'
import { acquireOverlayLock, releaseOverlayLock } from '@/utils/overlayStack'
import { LOCALE_PREFERENCE_KEY, type SupportedLocale } from '@/utils/locale'

import DialogBox from './DialogBox.vue'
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
const { t: $t, locale } = useI18n()
const applicationVersion =
  (import.meta.env.VITE_APP_VERSION as string) || '0.0.0'

const sidebarRef = ref<HTMLElement | null>(null)
const closeButtonRef = ref<HTMLButtonElement | null>(null)
const fontInputRef = ref<HTMLTextAreaElement | null>(null)
const localFontInputRef = ref<HTMLInputElement | null>(null)
const isModalMode = ref(false)
const showFontEdit = ref(false)
const tempFont = ref('')
const localFontActionError = ref('')
const showResetDialog = ref(false)
const {
  localPreviewFontName,
  localPreviewFontActive,
  localPreviewFontLoading,
  localPreviewFontPersisted,
  localPreviewFontError,
  importLocalPreviewFont,
  removeLocalPreviewFont,
} = useLocalPreviewFont()
const localFontErrorMessage = computed(() => {
  if (localFontActionError.value) return localFontActionError.value
  if (localPreviewFontError.value && !localPreviewFontActive.value) {
    return $t('settings.local_font.restore_failed')
  }
  return ''
})
const drawModeOptions = computed<CustomSelectOption[]>(() => [
  {
    value: 'doubleButtonDraw',
    label: $t('settings.draw_mode.double_button'),
  },
  {
    value: 'singleButtonDraw',
    label: $t('settings.draw_mode.single_button'),
  },
])
const glyphWidthOptions = computed<CustomSelectOption[]>(() => [
  { value: 4, label: '4×16' },
  { value: 8, label: $t('settings.glyph_width.8px') },
  { value: 12, label: '12×16' },
  { value: 16, label: $t('settings.glyph_width.16px') },
  { value: 20, label: '20×16' },
])
const glyphPreviewModeOptions = computed<CustomSelectOption[]>(() => [
  { value: 'pixelOnly', label: $t('settings.glyph_preview.pixel_only') },
  { value: 'browserOnly', label: $t('settings.glyph_preview.browser_only') },
  { value: 'both', label: $t('settings.glyph_preview.both') },
])
const glyphLibraryDensityOptions = computed<CustomSelectOption[]>(() => [
  { value: 'compact', label: $t('glyph_manager.library.density.compact') },
  {
    value: 'comfortable',
    label: $t('glyph_manager.library.density.comfortable'),
  },
  { value: 'large', label: $t('glyph_manager.library.density.large') },
])
const exportScaleOptions: CustomSelectOption[] = [1, 2, 4, 8, 16].map(
  (value) => ({ value, label: `${value}×` }),
)
const imageImportModeOptions = computed<CustomSelectOption[]>(() => [
  { value: 'fit', label: $t('image_import.fit') },
  { value: 'crop', label: $t('image_import.crop') },
])
const autoSaveIntervalOptions = computed<CustomSelectOption[]>(() => [
  { value: 500, label: $t('settings.auto_save_intervals.500ms') },
  { value: 1000, label: $t('settings.auto_save_intervals.1s') },
  { value: 3000, label: $t('settings.auto_save_intervals.3s') },
  { value: 5000, label: $t('settings.auto_save_intervals.5s') },
  { value: 10000, label: $t('settings.auto_save_intervals.10s') },
])
const languageOptions: CustomSelectOption[] = [
  { value: 'en', label: 'English' },
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-TW', label: '繁體中文' },
  { value: 'lzh', label: '文言' },
]

type GlyphColorSettingKey =
  | 'lightGlyphForegroundColor'
  | 'lightGlyphBackgroundColor'
  | 'darkGlyphForegroundColor'
  | 'darkGlyphBackgroundColor'

interface GlyphColorTheme {
  id: 'light' | 'dark'
  label: string
  foregroundKey: GlyphColorSettingKey
  backgroundKey: GlyphColorSettingKey
}

const glyphColorThemes = computed<GlyphColorTheme[]>(() => [
  {
    id: 'light',
    label: $t('settings.appearance.light'),
    foregroundKey: 'lightGlyphForegroundColor',
    backgroundKey: 'lightGlyphBackgroundColor',
  },
  {
    id: 'dark',
    label: $t('settings.appearance.dark'),
    foregroundKey: 'darkGlyphForegroundColor',
    backgroundKey: 'darkGlyphBackgroundColor',
  },
])
const glyphColorsAreDefault = computed(
  () =>
    props.settings.lightGlyphForegroundColor ===
      defaultSettings.lightGlyphForegroundColor &&
    props.settings.lightGlyphBackgroundColor ===
      defaultSettings.lightGlyphBackgroundColor &&
    props.settings.darkGlyphForegroundColor ===
      defaultSettings.darkGlyphForegroundColor &&
    props.settings.darkGlyphBackgroundColor ===
      defaultSettings.darkGlyphBackgroundColor,
)

let modalQuery: MediaQueryList | null = null
let overlayLocked = false
let openSession = false
let previouslyFocused: HTMLElement | null = null

const closeSidebar = (): void => emit('update:modelValue', false)

const updateSettings = (patch: Partial<EditorSettings>): void => {
  emit('update:settings', { ...props.settings, ...patch })
}

const updateGlyphColor = (key: GlyphColorSettingKey, event: Event): void => {
  const value = (event.target as HTMLInputElement).value.toLowerCase()
  updateSettings({ [key]: value } as Partial<EditorSettings>)
}

const formatHexColor = (value: string): string => value.toUpperCase()

const resetGlyphColors = (): void => {
  updateSettings({
    lightGlyphForegroundColor: defaultSettings.lightGlyphForegroundColor,
    lightGlyphBackgroundColor: defaultSettings.lightGlyphBackgroundColor,
    darkGlyphForegroundColor: defaultSettings.darkGlyphForegroundColor,
    darkGlyphBackgroundColor: defaultSettings.darkGlyphBackgroundColor,
  })
}

const updateDrawMode = (value: string | number): void => {
  updateSettings({
    drawMode: value as EditorSettings['drawMode'],
  })
}

const updateGlyphWidth = (value: string | number): void => {
  updateSettings({
    glyphWidth: Number(value) as EditorSettings['glyphWidth'],
  })
}

const updatePreviewMode = (value: string | number): void => {
  updateSettings({
    glyphPreviewMode: value as EditorSettings['glyphPreviewMode'],
  })
}

const updateGlyphLibraryDensity = (value: string | number): void => {
  updateSettings({
    glyphLibraryDensity: value as EditorSettings['glyphLibraryDensity'],
  })
}

const updateExportScale = (value: string | number): void => {
  updateSettings({
    exportScale: Number(value) as EditorSettings['exportScale'],
  })
}

const updateImageImportMode = (value: string | number): void => {
  updateSettings({
    imageImportMode: value as EditorSettings['imageImportMode'],
  })
}

const updateImageImportThreshold = (event: Event): void => {
  const input = event.target as HTMLInputElement
  const value = Number(input.value)
  if (!Number.isInteger(value) || value < 0 || value > 255) {
    input.value = String(props.settings.imageImportThreshold)
    return
  }
  updateSettings({ imageImportThreshold: value })
}

const updateAutoSaveInterval = (value: string | number): void => {
  updateSettings({
    autoSaveInterval: Number(value) as EditorSettings['autoSaveInterval'],
  })
}

const updateLanguage = (value: string | number): void => {
  const nextLocale = value as SupportedLocale
  locale.value = nextLocale
  try {
    window.localStorage.setItem(LOCALE_PREFERENCE_KEY, nextLocale)
  } catch {
    // The selection remains active for this session when storage is unavailable.
  }
}

const updateBoolean = (
  key:
    | 'alwaysShowMouseCursor'
    | 'showBorder'
    | 'glyphManagerPushEditor'
    | 'preserveGlyphLibraryFilters'
    | 'confirmClear'
    | 'enableSelection'
    | 'exportTransparent'
    | 'imageImportTransparentAsWhite'
    | 'autoSaveEnabled',
  event: Event,
): void => {
  updateSettings({ [key]: (event.target as HTMLInputElement).checked })
}

const openLocalFontPicker = (): void => {
  localFontActionError.value = ''
  localFontInputRef.value?.click()
}

const handleLocalFontImport = async (event: Event): Promise<void> => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  localFontActionError.value = ''
  try {
    await importLocalPreviewFont(file)
  } catch {
    localFontActionError.value = $t('settings.local_font.import_failed')
  }
}

const clearLocalFont = async (): Promise<void> => {
  localFontActionError.value = ''
  try {
    await removeLocalPreviewFont()
  } catch {
    localFontActionError.value = $t('settings.local_font.remove_failed')
  }
}

const toggleFontEdit = (): void => {
  if (showFontEdit.value) {
    cancelFontEdit()
    return
  }
  tempFont.value = props.settings.browserPreviewFont
  showFontEdit.value = true
  void nextTick(() => fontInputRef.value?.focus())
}

const cancelFontEdit = (): void => {
  showFontEdit.value = false
  tempFont.value = ''
}

const saveFontEdit = (): void => {
  const nextFont = tempFont.value.trim()
  if (!nextFont) return
  updateSettings({ browserPreviewFont: nextFont })
  cancelFontEdit()
}

const getFocusableElements = (): HTMLElement[] => {
  if (!sidebarRef.value) return []
  return Array.from(
    sidebarRef.value.querySelectorAll<HTMLElement>(
      'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => element.offsetParent !== null)
}

const handleDocumentKeydown = (event: KeyboardEvent): void => {
  if (!props.modelValue) return
  if (event.key === 'Escape') {
    if (showResetDialog.value) return
    event.preventDefault()
    closeSidebar()
    return
  }
  if (event.key !== 'Tab' || !isModalMode.value) return

  const focusable = getFocusableElements()
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (!first || !last) return

  if (!sidebarRef.value?.contains(document.activeElement)) {
    event.preventDefault()
    first.focus()
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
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
  () => props.modelValue,
  (open) => {
    if (open && !openSession) {
      openSession = true
      previouslyFocused =
        props.returnFocusTarget ??
        (document.activeElement as HTMLElement | null)
      document.addEventListener('keydown', handleDocumentKeydown)
      syncOverlayLock()
      void nextTick(() => closeButtonRef.value?.focus())
    } else if (!open && openSession) {
      openSession = false
      document.removeEventListener('keydown', handleDocumentKeydown)
      syncOverlayLock()
      showFontEdit.value = false
      const focusTarget = previouslyFocused
      previouslyFocused = null
      void nextTick(() => focusTarget?.focus())
    }
  },
  { immediate: true },
)

onMounted(() => {
  modalQuery = window.matchMedia('(max-width: 1023px)')
  isModalMode.value = modalQuery.matches
  modalQuery.addEventListener('change', handleModalQueryChange)
  syncOverlayLock()
})

onBeforeUnmount(() => {
  modalQuery?.removeEventListener('change', handleModalQueryChange)
  document.removeEventListener('keydown', handleDocumentKeydown)
  if (overlayLocked) releaseOverlayLock()
})

const showResetConfirm = (): void => {
  showResetDialog.value = true
}

const confirmReset = (): void => {
  emit('update:settings', { ...defaultSettings })
  setPreference('auto')
  localFontActionError.value = ''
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

/* Section hierarchy and shared field typography. */
.settings-section {
  min-width: 0;
  margin: 0;
  padding: var(--space-4) 0;
  border: 0;
  border-bottom: 1px solid var(--border-color);
}

.settings-content > .settings-section:first-child {
  margin-top: var(--space-6);
}

.settings-section-title {
  display: block;
  margin: 0 0 var(--space-3);
  padding: 0;
  color: var(--text-color);
  font-size: 0.9375rem;
  font-weight: 750;
  line-height: 1.25;
}

.settings-description {
  margin: calc(var(--space-1) * -1) 0 var(--space-3);
  color: var(--text-secondary);
  font-size: 0.825rem;
  line-height: 1.45;
}

.settings-hint {
  margin: var(--space-2) 0 0;
  color: var(--text-secondary);
  font-size: 0.75rem;
  line-height: 1.4;
}

.settings-section-title + .settings-field {
  margin-top: 0;
}

.settings-label,
.settings-field-label {
  min-width: 0;
  color: var(--text-color);
  font-size: 0.8125rem;
  font-weight: 650;
  line-height: 1.4;
}

.settings-field-label {
  display: block;
}

.settings-field-label--spaced {
  margin-top: var(--space-4);
}

.settings-field--inline {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-3);
}

.settings-field--inline :deep(.custom-select) {
  min-width: 8rem;
  max-width: 12.5rem;
}

/* Theme-aware glyph colors and native color controls. */
.glyph-colors {
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--border-color);
}

.glyph-colors-header > div {
  min-width: min(100%, 12rem);
  flex: 1;
}

.glyph-colors-description {
  margin-top: var(--space-1);
}

.glyph-colors-reset {
  min-height: var(--control-height-compact);
  flex: none;
  padding-inline: var(--space-2);
  font-size: 0.75rem;
}

.glyph-color-theme {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--background-base);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.glyph-color-theme-header {
  color: var(--text-color);
  font-size: 0.8125rem;
}

.glyph-color-sample {
  min-width: 2.25rem;
  height: 1.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid var(--glyph-preview-border);
  border-radius: var(--radius-sm);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.05);
}

.glyph-color-sample::before {
  content: '';
  width: 0.45rem;
  height: 0.45rem;
  background: currentColor;
  box-shadow:
    0.45rem 0 currentColor,
    0 0.45rem currentColor;
}

.glyph-color-field {
  cursor: pointer;
}

.glyph-color-input {
  box-sizing: border-box;
  width: var(--control-height);
  height: var(--control-height);
  margin: 0;
  padding: 0.2rem;
  border: 1px solid var(--input-border);
  border-radius: var(--radius-sm);
  background: var(--input-background);
  cursor: pointer;
  transition:
    border-color 150ms ease,
    transform 150ms ease;
}

.glyph-color-input:hover {
  border-color: var(--border-hover);
  transform: scale(1.04);
}

.glyph-color-input::-webkit-color-swatch-wrapper {
  padding: 0;
}

.glyph-color-input::-webkit-color-swatch {
  border: 0;
  border-radius: calc(var(--radius-sm) - 2px);
}

.glyph-color-input::-moz-color-swatch {
  border: 0;
  border-radius: calc(var(--radius-sm) - 2px);
}

.glyph-color-value {
  color: var(--text-secondary);
  font-family: var(--monospace-font);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  background: color-mix(in srgb, var(--text-color) 5%, transparent);
  padding: 0.25rem 0.5rem;
  border-radius: var(--radius-sm);
  border: 1px solid color-mix(in srgb, var(--border-color) 60%, transparent);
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

.settings-field :deep(.custom-select),
.font-input,
.settings-number-input {
  box-sizing: border-box;
  width: 100%;
  border: 1px solid var(--input-border);
  border-radius: var(--radius-sm);
  background: var(--input-background);
  color: var(--text-color);
}

.settings-field :deep(.custom-select__trigger) {
  min-height: var(--control-height);
}

.settings-number-input {
  width: 5.5rem;
  min-height: var(--control-height);
  padding: 0.4rem 0.6rem;
  text-align: center;
  font: inherit;
  font-family: var(--monospace-font);
  font-variant-numeric: tabular-nums;
  font-size: 0.85rem;
  justify-self: end;
}

/* Switch and appearance controls keep their state rules together. */
.settings-check-row {
  min-height: 2.875rem;
  padding: var(--space-1) var(--space-2);
  margin-inline: calc(var(--space-2) * -1);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color 150ms ease;
}

.settings-check-row:hover {
  background-color: color-mix(in srgb, var(--text-color) 4%, transparent);
}

.settings-check-row:active {
  background-color: color-mix(in srgb, var(--text-color) 8%, transparent);
}

.settings-check-row input[type='checkbox'] {
  appearance: none;
  width: 2.75rem;
  height: 1.5rem;
  flex: none;
  position: relative;
  margin: 0;
  border: 1px solid var(--input-border);
  border-radius: 999px;
  background: var(--background-active);
  cursor: pointer;
  transition:
    border-color 180ms ease,
    background-color 180ms ease,
    box-shadow 180ms ease;
}

.settings-check-row input[type='checkbox']::after {
  content: '';
  position: absolute;
  top: 0.125rem;
  left: 0.125rem;
  width: 1.125rem;
  height: 1.125rem;
  border-radius: 50%;
  background: var(--background-light);
  box-shadow: 0 1px 3px color-mix(in srgb, var(--text-color) 28%, transparent);
  transform: translateX(0);
  scale: 1;
  transition:
    transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1),
    scale 120ms ease,
    background-color 180ms ease;
}

.settings-check-row input[type='checkbox']:hover {
  border-color: var(--border-hover);
}

.settings-check-row input[type='checkbox']:checked {
  border-color: var(--primary-color);
  background: var(--primary-color);
}

.settings-check-row input[type='checkbox']:checked::after {
  transform: translateX(1.25rem);
}

.settings-check-row input[type='checkbox']:active::after {
  scale: 0.88;
}

.settings-check-row input[type='checkbox']:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.appearance-segment {
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  overflow: hidden;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--background-base);
  padding: 3px;
  gap: 3px;
}

.appearance-choice {
  position: relative;
  min-width: 0;
  cursor: pointer;
}

.appearance-choice input {
  position: absolute;
  z-index: 2;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.appearance-option {
  min-height: 2.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: var(--space-2) 0.25rem;
  box-sizing: border-box;
  border-radius: calc(var(--radius-md) - 3px);
  color: var(--text-secondary);
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1;
  text-align: center;
  transition:
    background-color 160ms ease,
    color 160ms ease,
    box-shadow 160ms ease;
}

.appearance-icon {
  flex: none;
  font-size: 1.15rem;
}

.appearance-choice:hover .appearance-option {
  background: var(--background-hover);
  color: var(--text-color);
}

.appearance-choice input:checked + .appearance-option {
  background: var(--background-light);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  color: var(--primary-color);
  font-weight: 750;
}

.appearance-choice input:checked + .appearance-option .appearance-icon {
  color: var(--primary-color);
}

.appearance-choice input:focus-visible + .appearance-option {
  position: relative;
  z-index: 1;
  outline: 2px solid var(--focus-ring);
  outline-offset: 1px;
}

/* Font editor and footer actions. */
.font-button {
  width: 100%;
  min-width: 0;
  min-height: var(--control-height);
  justify-content: space-between;
  padding-inline: var(--space-3);
  border-radius: var(--radius-sm);
  font-weight: 500;
  text-align: left;
}

.font-input {
  min-height: 7rem;
  resize: vertical;
  padding: var(--space-3);
  font-family: var(--monospace-font);
  font-size: 0.8rem;
  line-height: 1.45;
  border-radius: var(--radius-sm);
}

.local-font-actions {
  gap: var(--space-2);
}

.local-font-actions .ui-button {
  min-height: var(--control-height-compact);
  min-width: 0;
}

.local-font-status {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--background-color);
  color: var(--text-secondary);
  font-size: 0.78rem;
  line-height: 1.4;
}

.local-font-name {
  overflow-wrap: anywhere;
  color: var(--text-color);
}

.local-font-error {
  margin: 0;
  color: var(--danger-color);
  font-size: 0.78rem;
  line-height: 1.4;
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
  color: var(--danger-color);
  background: color-mix(in srgb, var(--danger-color) 8%, transparent);
}

.settings-footer-action.reset-button:hover .settings-icon {
  color: var(--danger-color);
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

  .settings-content > .settings-section:first-child {
    margin-top: var(--space-3);
  }

  .settings-field--inline {
    gap: var(--space-2);
  }

  .settings-field--inline :deep(.custom-select) {
    min-width: 7.25rem;
    max-width: min(10.5rem, 48vw);
  }

  .settings-number-input {
    width: 5rem;
  }

  .appearance-option {
    min-height: 3.25rem;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.775rem;
  }

  .appearance-icon {
    font-size: 1.25rem;
  }

  .glyph-color-themes {
    grid-template-columns: minmax(0, 1fr);
  }

  .local-font-actions .ui-button {
    flex: 1 1 auto;
    justify-content: center;
    min-height: var(--control-height);
  }
}

@media (prefers-reduced-motion: reduce) {
  .settings-check-row input[type='checkbox'],
  .settings-check-row input[type='checkbox']::after {
    transition: none;
  }

  .settings-drawer-enter-active,
  .settings-drawer-leave-active,
  .settings-overlay-enter-active,
  .settings-overlay-leave-active {
    transition: none;
  }
}
</style>
