<template>
  <section class="settings-section" aria-labelledby="settings-glyph-title">
    <h3 id="settings-glyph-title" class="settings-section-title">
      {{ $t('settings.sections.glyph_preview') }}
    </h3>

    <div class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2">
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

    <div class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2">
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

    <SettingsSwitchRow
      id="preserveGlyphLibraryFilters"
      :label="$t('settings.preserve_glyph_library_filters')"
      :model-value="settings.preserveGlyphLibraryFilters"
      @update:model-value="
        emit('update:settings', { preserveGlyphLibraryFilters: $event })
      "
    />
    <p class="settings-hint">
      {{ $t('settings.preserve_glyph_library_filters_hint') }}
    </p>

    <SettingsSwitchRow
      id="glyphManagerPushEditor"
      :label="$t('settings.glyph_manager_push_editor')"
      :model-value="settings.glyphManagerPushEditor"
      @update:model-value="
        emit('update:settings', { glyphManagerPushEditor: $event })
      "
    />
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
              aria-hidden="true"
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
        <p v-if="localFontErrorMessage" class="local-font-error" role="alert">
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
        <i-material-symbols-edit class="settings-icon" aria-hidden="true" />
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
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

import { useI18n } from 'vue-i18n'

import CustomSelect, {
  type CustomSelectOption,
} from '@/components/CustomSelect.vue'
import {
  LOCAL_PREVIEW_FONT_ACCEPT,
  useLocalPreviewFont,
} from '@/composables/useLocalPreviewFont'
import type { EditorSettings } from '@/types/glyph'

import SettingsSwitchRow from './SettingsSwitchRow.vue'

const props = defineProps<{
  settings: EditorSettings
  isOpen: boolean
}>()

const emit = defineEmits<{
  'update:settings': [patch: Partial<EditorSettings>]
}>()

const { t: $t } = useI18n()

const fontInputRef = ref<HTMLTextAreaElement | null>(null)
const localFontInputRef = ref<HTMLInputElement | null>(null)
const showFontEdit = ref(false)
const tempFont = ref('')
const localFontActionError = ref('')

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

const updatePreviewMode = (value: string | number): void => {
  emit('update:settings', {
    glyphPreviewMode: value as EditorSettings['glyphPreviewMode'],
  })
}

const updateGlyphLibraryDensity = (value: string | number): void => {
  emit('update:settings', {
    glyphLibraryDensity: value as EditorSettings['glyphLibraryDensity'],
  })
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
  emit('update:settings', { browserPreviewFont: nextFont })
  cancelFontEdit()
}

const resetTransientState = (): void => {
  showFontEdit.value = false
  tempFont.value = ''
  localFontActionError.value = ''
}

watch(
  () => props.isOpen,
  (open) => {
    if (!open) {
      showFontEdit.value = false
    }
  },
)

defineExpose({ resetTransientState })
</script>

<style scoped>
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
  box-sizing: border-box;
  width: 100%;
  min-height: 7rem;
  resize: vertical;
  padding: var(--space-3);
  border: 1px solid var(--input-border);
  border-radius: var(--radius-sm);
  background: var(--input-background);
  color: var(--text-color);
  font-family: var(--monospace-font);
  font-size: 0.8rem;
  line-height: 1.45;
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
  color: var(--danger-text);
  font-size: 0.78rem;
  line-height: 1.4;
}

@media (max-width: 719px) {
  .local-font-actions .ui-button {
    flex: 1 1 auto;
    justify-content: center;
    min-height: var(--control-height);
  }
}
</style>
