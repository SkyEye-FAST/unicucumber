<template>
  <section class="settings-section" aria-labelledby="settings-drawing-title">
    <h3 id="settings-drawing-title" class="settings-section-title">
      {{ $t('settings.sections.canvas') }}
    </h3>

    <div class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2">
      <span class="settings-label">{{ $t('settings.glyph_width.label') }}</span>
      <CustomSelect
        :model-value="settings.glyphWidth"
        :ariaLabel="$t('settings.glyph_width.label')"
        :options="glyphWidthOptions"
        @update:model-value="updateGlyphWidth"
      />
    </div>

    <div class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2">
      <span class="settings-label">{{ $t('settings.draw_mode.label') }}</span>
      <CustomSelect
        :model-value="settings.drawMode"
        :ariaLabel="$t('settings.draw_mode.label')"
        :options="drawModeOptions"
        @update:model-value="updateDrawMode"
      />
    </div>

    <SettingsSwitchRow
      id="showBorder"
      :label="$t('settings.show_border')"
      :model-value="settings.showBorder"
      @update:model-value="emit('update:settings', { showBorder: $event })"
    />

    <SettingsSwitchRow
      id="enableSelection"
      :label="$t('settings.enable_selection')"
      :model-value="settings.enableSelection"
      @update:model-value="emit('update:settings', { enableSelection: $event })"
    />

    <SettingsSwitchRow
      id="alwaysShowMouseCursor"
      :label="$t('settings.always_show_mouse_cursor')"
      :model-value="settings.alwaysShowMouseCursor"
      @update:model-value="
        emit('update:settings', { alwaysShowMouseCursor: $event })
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

defineProps<{
  settings: EditorSettings
}>()

const emit = defineEmits<{
  'update:settings': [patch: Partial<EditorSettings>]
}>()

const { t: $t } = useI18n()

const glyphWidthOptions = computed<CustomSelectOption[]>(() => [
  { value: 4, label: '4×16' },
  { value: 8, label: $t('settings.glyph_width.8px') },
  { value: 12, label: '12×16' },
  { value: 16, label: $t('settings.glyph_width.16px') },
  { value: 20, label: '20×16' },
])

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

const updateGlyphWidth = (value: string | number): void => {
  emit('update:settings', {
    glyphWidth: Number(value) as EditorSettings['glyphWidth'],
  })
}

const updateDrawMode = (value: string | number): void => {
  emit('update:settings', {
    drawMode: value as EditorSettings['drawMode'],
  })
}
</script>
