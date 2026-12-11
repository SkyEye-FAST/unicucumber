<template>
  <div
    class="tool-buttons"
    data-tooltip-group
    role="toolbar"
    :aria-label="$t('tools.toolbar')"
  >
    <ToggleGroupRoot
      type="single"
      class="tool-group"
      :model-value="currentTool"
      roving-focus
      @update:model-value="handleToolGroupChange"
    >
      <ToggleGroupItem
        v-for="tool in primaryTools"
        :key="tool.id"
        :value="tool.id"
        :disabled="isPrimaryToolDisabled(tool.id)"
        class="tool-button"
        :class="{ active: currentTool === tool.id }"
        :aria-label="$t(tool.label)"
        :data-tooltip="shortcutTooltip($t(tool.label), tool.id)"
      >
        <i-material-symbols-draw-outline
          v-if="tool.id === 'draw'"
          class="icon"
          aria-hidden="true"
        />
        <i-material-symbols-auto-fix-high
          v-else-if="tool.id === 'smartDraw'"
          class="icon"
          aria-hidden="true"
        />
        <i-material-symbols-ink-eraser-outline
          v-else-if="tool.id === 'erase'"
          class="icon"
          aria-hidden="true"
        />
        <i-material-symbols-select
          v-else-if="tool.id === 'select'"
          class="icon"
          aria-hidden="true"
        />
        <i-material-symbols-pan-tool-outline
          v-else
          class="icon"
          aria-hidden="true"
        />
      </ToggleGroupItem>
    </ToggleGroupRoot>

    <PopoverRoot v-model:open="overflowOpen">
      <PopoverTrigger as-child>
        <button
          type="button"
          class="tool-button tool-overflow-trigger"
          :class="{
            active: secondaryTools.some((tool) => tool.id === currentTool),
          }"
          :aria-label="$t('tools.more')"
          :data-tooltip="$t('tools.more')"
        >
          <i-material-symbols-more-horiz class="icon" aria-hidden="true" />
        </button>
      </PopoverTrigger>

      <PopoverPortal>
        <PopoverContent
          class="tool-sheet"
          side="left"
          align="start"
          :side-offset="8"
          data-tooltip-group
          @pointer-down-outside="handleOutsideInteraction"
        >
          <div
            class="tool-sheet-group tool-sheet-group--tools"
            role="group"
            :aria-label="$t('tools.secondary')"
          >
            <button
              v-for="tool in secondaryTools"
              :key="tool.id"
              type="button"
              :class="{ active: currentTool === tool.id }"
              :aria-label="$t(tool.label)"
              :data-tooltip="shortcutTooltip($t(tool.label), tool.id)"
              @click="updateTool(tool.id)"
            >
              <i-material-symbols-format-color-fill
                v-if="tool.id === 'fill'"
                class="icon"
                aria-hidden="true"
              />
              <i-material-symbols-diagonal-line
                v-else-if="tool.id === 'line'"
                class="icon"
                aria-hidden="true"
              />
              <i-material-symbols-rectangle-outline
                v-else-if="tool.id === 'rectangle'"
                class="icon"
                aria-hidden="true"
              />
              <i-material-symbols-rectangle
                v-else
                class="icon"
                aria-hidden="true"
              />
              <span class="tool-sheet-label">{{ $t(tool.label) }}</span>
            </button>
          </div>
          <div
            class="tool-sheet-group tool-sheet-group--transforms"
            role="group"
            :aria-label="$t('tools.transforms')"
          >
            <button
              type="button"
              :aria-label="$t('tools.invert')"
              @click="runCommand({ type: 'invert' })"
            >
              <i-material-symbols-invert-colors
                class="icon"
                aria-hidden="true"
              />
              <span class="tool-sheet-label">{{ $t('tools.invert') }}</span>
            </button>
            <button
              type="button"
              :aria-label="$t('tools.flip_horizontal')"
              @click="runCommand({ type: 'flipHorizontal' })"
            >
              <i-material-symbols-flip class="icon" aria-hidden="true" />
              <span class="tool-sheet-label">{{
                $t('tools.flip_horizontal')
              }}</span>
            </button>
            <button
              type="button"
              :aria-label="$t('tools.flip_vertical')"
              @click="runCommand({ type: 'flipVertical' })"
            >
              <i-material-symbols-flip
                class="icon vertical"
                aria-hidden="true"
              />
              <span class="tool-sheet-label">{{
                $t('tools.flip_vertical')
              }}</span>
            </button>
          </div>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import {
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
  ToggleGroupItem,
  ToggleGroupRoot,
} from 'reka-ui'
import { useI18n } from 'vue-i18n'

import { useShortcuts } from '@/composables/useShortcuts'
import type { EditorCommand } from '@/types/editor'
import type { EditorTool } from '@/types/glyph'
import { isNotificationEventTarget } from '@/utils/overlayStack'

interface Props {
  modelValue: number
  currentTool: EditorTool
  disabled?: boolean
  enableSelection?: boolean
  drawMode?: 'singleButtonDraw' | 'doubleButtonDraw'
  currentDrawValue?: number
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  enableSelection: true,
  drawMode: 'singleButtonDraw',
  currentDrawValue: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  'update:currentTool': [tool: EditorTool]
  command: [command: EditorCommand]
}>()

const { t: $t } = useI18n()
const { shortcutTooltip } = useShortcuts()
const overflowOpen = ref(false)

const primaryTools = [
  { id: 'smartDraw', label: 'tools.smart_draw' },
  { id: 'draw', label: 'tools.draw' },
  { id: 'erase', label: 'tools.erase' },
  { id: 'select', label: 'tools.select' },
  { id: 'pan', label: 'tools.pan' },
] satisfies Array<{ id: EditorTool; label: string }>

const secondaryTools = [
  { id: 'fill', label: 'tools.fill' },
  { id: 'line', label: 'tools.line' },
  { id: 'rectangle', label: 'tools.rectangle' },
  {
    id: 'filledRectangle',
    label: 'tools.filled_rectangle',
  },
] satisfies Array<{ id: EditorTool; label: string }>

const isPrimaryToolDisabled = (tool: EditorTool): boolean =>
  (props.disabled && (tool === 'draw' || tool === 'erase')) ||
  (tool === 'select' && !props.enableSelection)

const closeOverflow = (): void => {
  overflowOpen.value = false
}

const updateTool = (tool: EditorTool): void => {
  if (isPrimaryToolDisabled(tool)) return
  emit('update:currentTool', tool)
  if (tool === 'draw') emit('update:modelValue', 1)
  else if (tool === 'erase') emit('update:modelValue', 0)
  else if (tool === 'select') emit('update:modelValue', 2)
  closeOverflow()
}

const handleToolGroupChange = (nextTool: unknown): void => {
  if (typeof nextTool !== 'string') return
  updateTool(nextTool as EditorTool)
}

const runCommand = (command: EditorCommand): void => {
  emit('command', command)
  closeOverflow()
}

const handleOutsideInteraction = (event: Event): void => {
  if (isNotificationEventTarget(event)) {
    event.preventDefault()
  }
}
</script>

<style scoped>
.tool-buttons {
  width: 100%;
  display: flex;
  margin: 0;
  position: relative;
}

.tool-group {
  display: contents;
}

.tool-button {
  position: relative;
  min-width: var(--control-height);
  min-height: var(--control-height);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 0.45rem 0;
  border: 1px solid var(--border-color);
  border-inline-end-width: 0;
  background: var(--background-light);
  color: var(--text-color);
  cursor: pointer;
}

.tool-group > .tool-button:first-child {
  border-start-start-radius: var(--radius-sm);
  border-end-start-radius: var(--radius-sm);
}

.tool-overflow-trigger {
  border-inline-end-width: 1px;
  border-start-end-radius: var(--radius-sm);
  border-end-end-radius: var(--radius-sm);
}

.tool-button.active,
.tool-button[data-state='on'] {
  border-color: var(--primary-color);
  background: var(--primary-color);
  color: var(--on-primary);
}

.tool-button:hover:not(.active, [data-state='on'], :disabled) {
  border-color: var(--border-hover);
  background: var(--background-hover);
}

.tool-sheet {
  width: min(32rem, calc(100vw - 1rem));
  position: relative;
  z-index: var(--z-dropdown);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
  padding: 0.6rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--background-light);
  box-shadow: 0 4px 14px var(--modal-overlay);
}

.tool-sheet-group {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.25rem;
}

.tool-sheet button {
  min-height: 44px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.65rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--background-base);
  color: var(--text-color);
  font-family: var(--normal-font);
  font-size: 0.875rem;
  cursor: pointer;
}

.tool-sheet button:hover:not(.active) {
  border-color: var(--border-hover);
  background: var(--background-hover);
}

.tool-sheet button.active {
  border-color: var(--primary-color);
  background: var(--primary-color);
  color: var(--on-primary);
}

.tool-sheet-label {
  min-width: 0;
  text-align: start;
}

.vertical {
  rotate: 90deg;
}

@media (max-width: 719px) {
  .tool-buttons {
    display: none;
  }
}

@media (min-width: 720px) {
  .tool-buttons {
    width: var(--control-height);
    display: grid;
    grid-template-columns: var(--control-height);
    grid-auto-rows: var(--control-height);
    gap: var(--space-1);
    align-items: start;
  }

  .tool-button {
    width: var(--control-height);
    min-width: var(--control-height);
    flex: none;
    box-sizing: border-box;
    grid-column: 1;
    border-width: 1px;
    border-radius: var(--radius-sm);
  }

  .tool-group > .tool-button:first-child,
  .tool-overflow-trigger {
    border-radius: var(--radius-sm);
  }

  .tool-sheet {
    width: calc(var(--control-height) + (2 * var(--space-2)));
    box-sizing: border-box;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-2);
    padding: var(--space-2);
    box-shadow: 0 3px 10px
      color-mix(in srgb, var(--modal-overlay) 72%, transparent);
  }

  .tool-sheet-group--tools,
  .tool-sheet-group--transforms {
    grid-template-columns: minmax(0, 1fr);
  }

  .tool-sheet-group + .tool-sheet-group {
    padding-top: var(--space-2);
    border-top: 1px solid var(--border-color);
  }

  .tool-sheet button {
    width: var(--control-height);
    min-width: var(--control-height);
    min-height: var(--control-height);
    position: relative;
    justify-content: center;
    padding: 0;
    background: var(--background-light);
  }

  .tool-sheet button .icon {
    flex: none;
  }

  .tool-sheet-label {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
}
</style>
