<template>
  <DialogRoot :open="show" :modal="true" @update:open="handleOpenChange">
    <DialogPortal>
      <DialogOverlay class="dialog-overlay" />
      <DialogContent
        :class="[
          'dialog-box',
          {
            'dialog-box--danger': danger,
            'dialog-box--list': type === 'list',
          },
        ]"
        v-bind="message ? {} : { 'aria-describedby': undefined }"
        @open-auto-focus="handleOpenAutoFocus"
        @pointer-down-outside="handleOutsideInteraction"
        @interact-outside="handleOutsideInteraction"
      >
        <DialogTitle as="h3" class="dialog-title">{{ title }}</DialogTitle>
        <div class="dialog-content">
          <DialogDescription v-if="message" as="p" class="dialog-message">
            {{ message }}
          </DialogDescription>
          <div v-if="showProgress" class="progress-section">
            <div class="progress-info">
              <span>{{ progressCurrent }} / {{ progressTotal }}</span>
              <span>{{ progressPercentage }}%</span>
            </div>
            <div class="progress-bar">
              <div
                class="progress-fill"
                :style="{ width: progressPercentage + '%' }"
              ></div>
            </div>
          </div>
          <div
            v-if="hexValue && displayMode === 'glyph-input'"
            class="glyph-preview-section"
          >
            <div class="glyph-preview-container">
              <PixelPreview
                :hex-value="hexValue"
                :width="hexValue.length <= 32 ? 8 : 16"
                display-mode="dialog"
              />
            </div>
            <div class="glyph-info">
              <span class="hex-label">{{ $t('dialog.glyph_hex') }}:</span>
              <span class="hex-display">{{ hexValue }}</span>
            </div>
          </div>
          <div v-if="type === 'list'" class="conflict-list">
            <div class="select-all-row">
              <label class="checkbox-label">
                <input
                  class="conflict-checkbox"
                  type="checkbox"
                  :checked="isAllSelected"
                  @change="toggleSelectAll"
                />
                {{ $t('dialog.select_all') }}
              </label>
            </div>
            <div class="conflict-items-container">
              <div
                v-for="item in items"
                :key="item.codePoint"
                class="conflict-item"
              >
                <label class="checkbox-label">
                  <input
                    v-model="selectedItems"
                    class="conflict-checkbox"
                    type="checkbox"
                    :value="item"
                  />
                  <span class="item-details">
                    <span class="code-info">
                      <span class="code-point">U+{{ item.codePoint }}</span>
                      <span class="hex-value">{{ item.hexValue }}</span>
                    </span>
                    <span class="glyph-preview">
                      {{ String.fromCodePoint(parseInt(item.codePoint, 16)) }}
                    </span>
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>
        <div class="dialog-actions">
          <template v-if="customButtons && customButtons.length > 0">
            <button
              v-for="(button, index) in customButtons"
              :key="index"
              :class="getCustomButtonClasses(button.class)"
              type="button"
              @click="handleCustomButton(button.action)"
            >
              {{ button.text }}
            </button>
          </template>
          <template v-else>
            <button
              v-if="showCancel"
              ref="cancelButtonRef"
              class="ui-button"
              type="button"
              @click="handleCancel"
            >
              {{ cancelText }}
            </button>
            <button
              :class="[
                'ui-button',
                danger ? 'ui-button--danger' : 'ui-button--primary',
              ]"
              type="button"
              @click="handleConfirm"
            >
              {{ confirmText }}
            </button>
          </template>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import { useI18n } from 'vue-i18n'

import PixelPreview from '@/components/GlyphManager/PixelPreview.vue'
import type { Glyph } from '@/types/glyph'
import {
  acquireOverlayLock,
  isNotificationEventTarget,
  releaseOverlayLock,
} from '@/utils/overlayStack'

export interface DialogCustomButton {
  text: string
  action: string
  class?: string
}

export interface DialogBoxProps {
  show?: boolean
  title?: string
  message?: string
  type?: 'alert' | 'confirm' | 'list'
  items?: Glyph[]
  showCancel?: boolean
  confirmText?: string
  cancelText?: string
  danger?: boolean
  hexValue?: string
  displayMode?: string
  customButtons?: DialogCustomButton[]
  progressCurrent?: number
  progressTotal?: number
  showProgress?: boolean
}

const props = withDefaults(defineProps<DialogBoxProps>(), {
  show: false,
  title: '',
  message: '',
  type: 'alert',
  items: () => [],
  showCancel: true,
  confirmText: '',
  cancelText: '',
  danger: false,
  hexValue: '',
  displayMode: '',
  customButtons: () => [],
  progressCurrent: 0,
  progressTotal: 0,
  showProgress: false,
})

const emit = defineEmits<{
  confirm: [selectedItems?: Glyph[]]
  cancel: []
  customAction: [action: string]
  'update:show': [value: boolean]
}>()

const { t: $t } = useI18n()

const selectedItems = ref<Glyph[]>([])
const cancelButtonRef = ref<HTMLButtonElement | null>(null)
let dialogIsRegistered = false

const syncOverlayLock = (open: boolean): void => {
  if (open && !dialogIsRegistered) {
    dialogIsRegistered = true
    acquireOverlayLock()
  } else if (!open && dialogIsRegistered) {
    dialogIsRegistered = false
    releaseOverlayLock()
  }
}

watch(
  () => props.show,
  (show) => {
    selectedItems.value = []
    syncOverlayLock(show)
  },
  { immediate: true },
)

onBeforeUnmount(() => syncOverlayLock(false))

const confirmText = computed(() => props.confirmText || $t('dialog.confirm'))
const cancelText = computed(() => props.cancelText || $t('dialog.cancel'))

const isAllSelected = computed(
  () =>
    props.items.length > 0 && selectedItems.value.length === props.items.length,
)

const progressPercentage = computed(() => {
  if (props.progressTotal === 0) return 0
  return Math.round((props.progressCurrent / props.progressTotal) * 100)
})

const getCustomButtonClasses = (buttonClass?: string): string[] => {
  const mapped = (buttonClass ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => {
      if (token === 'btn-primary') return 'ui-button--primary'
      if (token === 'btn-danger') return 'ui-button--danger'
      if (token === 'btn-secondary') return ''
      return token
    })
    .filter(Boolean)
  return ['ui-button', 'btn-custom', ...mapped]
}

const toggleSelectAll = (): void => {
  selectedItems.value = isAllSelected.value ? [] : [...props.items]
}

const handleConfirm = (): void => {
  emit('confirm', props.type === 'list' ? selectedItems.value : undefined)
  selectedItems.value = []
}

const handleCancel = (): void => {
  emit('cancel')
  selectedItems.value = []
}

const handleCustomButton = (action: string): void => {
  emit('customAction', action)
  selectedItems.value = []
}

const handleOpenChange = (open: boolean): void => {
  if (open || !props.show) return
  if (props.showCancel) handleCancel()
  else handleConfirm()
}

const handleOpenAutoFocus = (event: Event): void => {
  if (props.danger && props.showCancel && cancelButtonRef.value) {
    event.preventDefault()
    cancelButtonRef.value.focus()
  }
}

const handleOutsideInteraction = (event: Event): void => {
  if (isNotificationEventTarget(event) || props.danger) {
    event.preventDefault()
  }
}
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: var(--modal-overlay);
  z-index: var(--z-dialog);
  pointer-events: auto;
}

.dialog-box {
  --dialog-accent: var(--primary-color);
  position: fixed;
  inset-block-start: 50%;
  inset-inline-start: 50%;
  transform: translate(-50%, -50%);
  z-index: calc(var(--z-dialog) + 1);
  box-sizing: border-box;
  background: color-mix(
    in srgb,
    var(--dialog-background) 96%,
    var(--dialog-accent)
  );
  border: 1px solid
    color-mix(in srgb, var(--dialog-accent) 45%, var(--dialog-border));
  border-radius: var(--radius-md);
  padding: var(--space-5);
  width: min(
    800px,
    calc(
      100vw - max(24px, env(safe-area-inset-left)) -
        max(24px, env(safe-area-inset-right))
    )
  );
  max-height: calc(
    100dvh - max(24px, env(safe-area-inset-top)) -
      max(24px, env(safe-area-inset-bottom))
  );
  display: flex;
  flex-direction: column;
  box-shadow: 0 12px 32px var(--modal-shadow);
  pointer-events: auto;
}

.dialog-box--danger {
  --dialog-accent: var(--danger-color);
}

.dialog-box--list {
  --dialog-accent: var(--info-color);
}

.dialog-title {
  margin: 0 0 var(--space-3);
  color: var(--text-color);
  font-size: 1.25rem;
  font-weight: 750;
  letter-spacing: -0.015em;
}

.dialog-content {
  margin-bottom: var(--space-4);
  color: var(--text-color);
  overflow: auto;
  overscroll-behavior: contain;
}

.dialog-message {
  margin: 0;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  flex: 0 0 auto;
  padding-top: var(--space-3);
  border-top: 1px solid
    color-mix(in srgb, var(--dialog-accent) 18%, var(--border-color));
}

.conflict-list {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 12px;
  margin: 12px 0;
  background: var(--glyph-card-background);
}

.select-all-row {
  padding: 8px 0;
  margin-bottom: 8px;
  border-bottom: 1px solid var(--border-color);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  cursor: pointer;
}

.conflict-checkbox {
  width: 1.125rem;
  height: 1.125rem;
  flex: none;
  margin: 0;
  cursor: pointer;
}

.conflict-items-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  width: 100%;
}

.conflict-item {
  padding: 8px;
  background: var(--glyph-card-background);
  border: 1px solid var(--glyph-card-border);
  border-radius: 4px;
  transition: background-color 0.2s;
}

.conflict-item:hover {
  background-color: var(--glyph-preview-hover);
}

.item-details {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 1;
  min-width: 0;
}

.code-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.code-point {
  font-family: var(--monospace-font);
  font-size: 0.9375rem;
  color: var(--text-secondary);
}

.hex-value {
  font-family: var(--monospace-font);
  font-size: 0.8125rem;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.glyph-preview {
  flex-shrink: 0;
  font-size: 1.5em;
  padding: 4px;
  background: var(--glyph-preview-background);
  color: var(--glyph-foreground-color);
  border: 1px solid var(--glyph-preview-border);
  border-radius: 4px;
  min-width: 40px;
  text-align: center;
  margin-left: 8px;
}

[data-theme='dark'] .conflict-checkbox {
  background-color: var(--checkbox-background);
  border-color: var(--checkbox-border);
}

[data-theme='dark'] .conflict-checkbox:checked {
  background-color: var(--checkbox-checked);
}

.glyph-preview-section {
  margin: 16px 0;
  padding: 16px;
  background: var(--background-light);
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.progress-section {
  margin: 16px 0;
  padding: 16px;
  background: var(--background-light);
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-family: var(--monospace-font);
  font-size: 0.9em;
  color: var(--text-secondary);
}

.progress-bar {
  width: 100%;
  height: 20px;
  background: var(--glyph-card-background);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--primary-color);
  border-radius: 10px;
  transition: width 0.3s ease;
  min-width: 2px;
}

[data-theme='dark'] .progress-bar {
  background: var(--glyph-card-background);
  border-color: var(--glyph-card-border);
}

[data-theme='dark'] .progress-fill {
  background: var(--primary-color);
}

.glyph-preview-container {
  display: flex;
  justify-content: center;
  margin-bottom: 12px;
  padding: 8px;
  background: var(--glyph-preview-background);
  border-radius: 4px;
  border: 1px solid var(--border-color);
}

.glyph-info {
  text-align: center;
  font-family: var(--monospace-font);
}

.hex-label {
  color: var(--text-secondary);
  font-size: 0.9em;
}

.hex-display {
  color: var(--text-color);
  font-weight: 600;
  word-break: break-all;
  margin-left: 8px;
}

@media (min-width: 1024px) {
  .dialog-box {
    padding: var(--space-6);
  }

  .conflict-items-container {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  }

  .conflict-list {
    max-height: 70vh;
  }
}

@media (max-width: 719px) {
  .dialog-box {
    padding: var(--space-4);
    width: min(
      800px,
      calc(
        100vw - max(32px, env(safe-area-inset-left)) -
          max(32px, env(safe-area-inset-right))
      )
    );
  }

  .dialog-actions {
    flex-direction: column-reverse;
    gap: var(--space-3);
  }

  .dialog-actions .ui-button {
    width: 100%;
  }

  .conflict-list {
    padding: var(--space-2);
    margin: var(--space-2) 0;
    max-height: 70vh;
  }

  .checkbox-label {
    gap: var(--space-2);
  }

  .glyph-preview {
    font-size: 1.3em;
    min-width: 32px;
  }

  .glyph-preview-section {
    margin: 12px 0;
    padding: 12px;
  }

  .progress-section {
    margin: 12px 0;
    padding: 12px;
  }

  .progress-info {
    font-size: 0.8em;
    margin-bottom: 8px;
  }

  .progress-bar {
    height: 16px;
  }

  .glyph-info {
    font-size: 0.9em;
  }

  .hex-display {
    margin-left: 4px;
  }
}
</style>
