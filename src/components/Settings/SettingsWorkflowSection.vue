<template>
  <section class="settings-section" aria-labelledby="settings-workflow-title">
    <h3 id="settings-workflow-title" class="settings-section-title">
      {{ $t('settings.sections.workflow') }}
    </h3>

    <SettingsSwitchRow
      id="autoSaveEnabled"
      :label="$t('settings.auto_save_enabled')"
      :model-value="settings.autoSaveEnabled"
      @update:model-value="emit('update:settings', { autoSaveEnabled: $event })"
    />

    <div class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2">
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

const autoSaveIntervalOptions = computed<CustomSelectOption[]>(() => [
  { value: 500, label: $t('settings.auto_save_intervals.500ms') },
  { value: 1000, label: $t('settings.auto_save_intervals.1s') },
  { value: 3000, label: $t('settings.auto_save_intervals.3s') },
  { value: 5000, label: $t('settings.auto_save_intervals.5s') },
  { value: 10000, label: $t('settings.auto_save_intervals.10s') },
])

const updateAutoSaveInterval = (value: string | number): void => {
  emit('update:settings', {
    autoSaveInterval: Number(value) as EditorSettings['autoSaveInterval'],
  })
}
</script>
