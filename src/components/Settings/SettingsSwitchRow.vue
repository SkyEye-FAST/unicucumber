<template>
  <div
    class="settings-check-row tw:mt-2 tw:flex tw:items-center tw:justify-between tw:gap-4"
    @click="handleRowClick"
  >
    <label class="settings-label settings-check-label" :for="id">
      {{ label }}
    </label>
    <SwitchRoot
      :id="id"
      class="settings-switch"
      :model-value="modelValue"
      :disabled="disabled"
      :aria-label="label"
      @update:model-value="$emit('update:modelValue', $event)"
    >
      <SwitchThumb class="settings-switch-thumb" />
    </SwitchRoot>
  </div>
</template>

<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui'

const props = withDefaults(
  defineProps<{
    id: string
    label: string
    modelValue: boolean
    disabled?: boolean
  }>(),
  {
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const handleRowClick = (event: MouseEvent): void => {
  if (event.target === event.currentTarget && !props.disabled) {
    emit('update:modelValue', !props.modelValue)
  }
}
</script>

<style scoped>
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

.settings-check-label {
  flex: 1;
  padding-block: var(--space-1);
  cursor: pointer;
}

.settings-switch {
  appearance: none;
  width: 2.75rem;
  height: 1.5rem;
  flex: none;
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 0;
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

.settings-switch:hover:not(:disabled) {
  border-color: var(--border-hover);
}

.settings-switch[data-state='checked'] {
  border-color: var(--primary-color);
  background: var(--primary-color);
}

.settings-switch:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.settings-switch-thumb {
  position: absolute;
  top: 0.125rem;
  left: 0.125rem;
  width: 1.125rem;
  height: 1.125rem;
  border-radius: 50%;
  background: var(--background-light);
  box-shadow: 0 1px 3px color-mix(in srgb, var(--text-color) 28%, transparent);
  transform: translateX(0);
  transition:
    transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1),
    background-color 180ms ease;
}

.settings-switch[data-state='checked'] .settings-switch-thumb {
  transform: translateX(1.25rem);
}

@media (forced-colors: active) {
  .settings-switch {
    border: 2px solid ButtonText;
    background: Canvas;
  }

  .settings-switch[data-state='checked'] {
    border-color: Highlight;
    background: Highlight;
  }

  .settings-switch-thumb {
    background: ButtonText;
  }

  .settings-switch[data-state='checked'] .settings-switch-thumb {
    background: HighlightText;
  }
}

@media (prefers-reduced-motion: reduce) {
  .settings-switch,
  .settings-switch-thumb {
    transition: none;
  }
}
</style>
