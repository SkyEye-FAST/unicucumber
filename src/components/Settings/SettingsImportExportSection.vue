<template>
  <section
    class="settings-section"
    aria-labelledby="settings-import-export-title"
  >
    <h3 id="settings-import-export-title" class="settings-section-title">
      {{ $t('settings.sections.import_export') }}
    </h3>

    <span class="settings-field-label">{{
      $t('settings.export_defaults')
    }}</span>
    <div class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2">
      <span class="settings-label">{{ $t('settings.export_scale') }}</span>
      <CustomSelect
        :model-value="settings.exportScale"
        :ariaLabel="$t('settings.export_scale')"
        :options="exportScaleOptions"
        @update:model-value="updateExportScale"
      />
    </div>

    <SettingsSwitchRow
      id="exportTransparent"
      :label="$t('settings.export_transparent')"
      :model-value="settings.exportTransparent"
      @update:model-value="
        emit('update:settings', { exportTransparent: $event })
      "
    />

    <span class="settings-field-label settings-field-label--spaced">{{
      $t('settings.image_import_defaults')
    }}</span>
    <div class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2">
      <span class="settings-label">{{ $t('settings.image_import_mode') }}</span>
      <CustomSelect
        :model-value="settings.imageImportMode"
        :ariaLabel="$t('settings.image_import_mode')"
        :options="imageImportModeOptions"
        @update:model-value="updateImageImportMode"
      />
    </div>
    <div class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2">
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

    <SettingsSwitchRow
      id="imageImportTransparentAsWhite"
      :label="$t('settings.image_import_transparent_white')"
      :model-value="settings.imageImportTransparentAsWhite"
      @update:model-value="
        emit('update:settings', { imageImportTransparentAsWhite: $event })
      "
    />
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { useI18n } from 'vue-i18n'

import CustomSelect, {
  type CustomSelectOption,
} from '@/components/CustomSelect.vue'
import type { EditorSettings } from '@/types/glyph'

import SettingsSwitchRow from './SettingsSwitchRow.vue'

const props = defineProps<{
  settings: EditorSettings
}>()

const emit = defineEmits<{
  'update:settings': [patch: Partial<EditorSettings>]
}>()

const { t: $t } = useI18n()

const exportScaleOptions: CustomSelectOption[] = [1, 2, 4, 8, 16].map(
  (value) => ({ value, label: `${value}×` }),
)

const imageImportModeOptions = computed<CustomSelectOption[]>(() => [
  { value: 'fit', label: $t('image_import.fit') },
  { value: 'crop', label: $t('image_import.crop') },
])

const updateExportScale = (value: string | number): void => {
  emit('update:settings', {
    exportScale: Number(value) as EditorSettings['exportScale'],
  })
}

const updateImageImportMode = (value: string | number): void => {
  emit('update:settings', {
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
  emit('update:settings', { imageImportThreshold: value })
}
</script>

<style scoped>
.settings-number-input {
  box-sizing: border-box;
  width: 5.5rem;
  min-height: var(--control-height);
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--input-border);
  border-radius: var(--radius-sm);
  background: var(--input-background);
  color: var(--text-color);
  text-align: center;
  font: inherit;
  font-family: var(--monospace-font);
  font-variant-numeric: tabular-nums;
  font-size: 0.85rem;
  justify-self: end;
}

@media (max-width: 719px) {
  .settings-number-input {
    width: 5rem;
  }
}
</style>
