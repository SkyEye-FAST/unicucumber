<template>
  <aside class="editor-control-stack">
    <div class="editor-actions" data-tooltip-group>
      <div class="action-group">
        <button
          v-if="hasSelection"
          class="action-button icon-only ui-icon-button"
          type="button"
          :aria-label="$t('glyph_editor.cut_title')"
          :data-tooltip="shortcutTooltip($t('glyph_editor.cut_title'), 'cut')"
          @click="emit('cut')"
        >
          <i-material-symbols-content-cut class="icon" aria-hidden="true" />
        </button>
        <button
          v-if="hasSelection"
          class="action-button icon-only ui-icon-button"
          type="button"
          :aria-label="$t('glyph_editor.copy_title')"
          :data-tooltip="shortcutTooltip($t('glyph_editor.copy_title'), 'copy')"
          @click="emit('copy')"
        >
          <i-material-symbols-content-copy class="icon" aria-hidden="true" />
        </button>
        <button
          v-if="hasClipboardData"
          class="action-button icon-only ui-icon-button"
          type="button"
          :aria-label="$t('glyph_editor.paste_title')"
          :data-tooltip="
            shortcutTooltip($t('glyph_editor.paste_title'), 'paste')
          "
          @click="emit('paste')"
        >
          <i-material-symbols-content-paste class="icon" aria-hidden="true" />
        </button>
        <button
          class="action-button restore-action ui-button"
          type="button"
          :disabled="!hasUnsavedChanges || !activeGlyphId"
          :aria-label="$t('editor.actions.restore.title')"
          @click="emit('restore')"
        >
          <i-material-symbols-restore-page-outline
            class="icon"
            aria-hidden="true"
          />
          <span class="action-label">{{
            $t('editor.actions.restore.button')
          }}</span>
        </button>
        <button
          class="action-button clear-action ui-button ui-button--danger-ghost"
          :aria-label="$t('editor.actions.clear.title')"
          type="button"
          @click="emit('clear')"
        >
          <i-material-symbols-mop-outline class="icon" aria-hidden="true" />
          <span class="action-label">{{
            $t('editor.actions.clear.button')
          }}</span>
        </button>
        <button
          class="action-button save-action ui-button ui-button--primary"
          :data-tooltip="
            shortcutTooltip(
              $t(
                currentGlyphIsManaged
                  ? 'editor.actions.save.title'
                  : 'editor.actions.add_to_glyphset.title',
              ),
              'save',
            )
          "
          :disabled="!hasUnsavedChanges || !currentCodePoint || isSavingGlyph"
          :aria-label="
            $t(
              currentGlyphIsManaged
                ? 'editor.actions.save.title'
                : 'editor.actions.add_to_glyphset.title',
            )
          "
          type="button"
          @click="emit('save')"
        >
          <i-material-symbols-save-outline class="icon" aria-hidden="true" />
          <span class="action-label">
            {{
              $t(
                currentGlyphIsManaged
                  ? 'editor.actions.save.button'
                  : 'editor.actions.add_to_glyphset.button',
              )
            }}
          </span>
        </button>
      </div>
      <div class="history-controls">
        <button
          class="icon-button ui-icon-button"
          :disabled="!canUndo"
          type="button"
          :aria-label="$t('editor.actions.undo.title')"
          :data-tooltip="
            shortcutTooltip($t('editor.actions.undo.title'), 'undo')
          "
          @click="emit('undo')"
        >
          <i-material-symbols-undo class="icon" aria-hidden="true" />
        </button>
        <button
          class="icon-button ui-icon-button"
          :disabled="!canRedo"
          type="button"
          :aria-label="$t('editor.actions.redo.title')"
          :data-tooltip="
            shortcutTooltip($t('editor.actions.redo.title'), 'redo')
          "
          @click="emit('redo')"
        >
          <i-material-symbols-redo class="icon" aria-hidden="true" />
        </button>
      </div>
    </div>
    <ToolButtons
      :model-value="drawValue"
      :current-tool="currentTool"
      :disabled="disableTools"
      :enable-selection="enableSelection"
      :draw-mode="drawMode"
      :current-draw-value="currentDrawValue"
      @command="emit('command', $event)"
      @update:model-value="emit('update:drawValue', $event)"
      @update:current-tool="emit('update:currentTool', $event)"
    />
  </aside>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import { useShortcuts } from '@/composables/useShortcuts'
import type { EditorCommand } from '@/types/editor'
import type { DrawMode, EditorTool } from '@/types/glyph'

import ToolButtons from './ToolButtons.vue'

defineProps<{
  hasSelection: boolean
  hasClipboardData: boolean
  hasUnsavedChanges: boolean
  activeGlyphId: string | null
  currentGlyphIsManaged: boolean
  currentCodePoint: string
  isSavingGlyph: boolean
  canUndo: boolean
  canRedo: boolean
  drawValue: number
  currentTool: EditorTool
  disableTools: boolean
  enableSelection: boolean
  drawMode: DrawMode
  currentDrawValue?: number
}>()

const emit = defineEmits<{
  cut: []
  copy: []
  paste: []
  restore: []
  clear: []
  save: []
  undo: []
  redo: []
  command: [command: EditorCommand]
  'update:drawValue': [value: number]
  'update:currentTool': [tool: EditorTool]
}>()

const { t: $t } = useI18n()
const { shortcutTooltip } = useShortcuts()
</script>

<style scoped>
.editor-control-stack {
  box-sizing: border-box;
  width: min(100%, var(--editor-flow-max));
  display: grid;
  gap: var(--space-2);
}

.editor-actions {
  width: 100%;
  margin: 0;
  display: flex;
  gap: var(--space-3);
  justify-content: space-between;
  align-items: center;
}

.action-group {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.action-button {
  flex: none;
}

.action-button.icon-only {
  padding: 0;
  background: var(--background-light);
  color: var(--text-secondary);
}

.action-button.icon-only .icon {
  font-size: 20px;
}

.action-button.icon-only:hover,
.action-button.icon-only:focus-visible {
  background: var(--background-hover);
  color: var(--text-color);
}

.action-button.restore-action {
  color: var(--text-secondary);
}

.action-button .icon {
  font-size: 20px;
}

.history-controls {
  display: flex;
  flex: none;
  gap: var(--space-1);
}

.icon-button {
  color: var(--text-secondary);
}

.icon-button .icon {
  font-size: 20px;
}

@media (max-width: 719px) {
  .editor-control-stack {
    order: 2;
  }

  .editor-actions {
    align-items: center;
    gap: var(--space-2);
  }

  .action-group {
    min-width: 0;
    flex: 1;
    flex-wrap: nowrap;
  }

  .restore-action,
  .action-button.icon-only {
    display: none;
  }

  .save-action {
    min-width: 0;
    flex: 1;
  }

  .action-button {
    min-height: 2.75rem;
    padding-inline: 0.65rem;
    font-size: 0.8rem;
  }

  .history-controls {
    gap: var(--space-1);
  }
}

@media (min-width: 720px) {
  .editor-control-stack {
    grid-column: 2;
    grid-row: 1;
    position: sticky;
    top: var(--space-4);
    width: var(--control-height);
    align-content: start;
    padding-top: 0.15rem;
  }

  .editor-control-stack .action-button {
    width: var(--control-height);
    position: relative;
    overflow: visible;
    padding: 0;
    gap: 0;
  }

  .editor-control-stack .action-label {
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

  .editor-control-stack .history-controls button {
    position: relative;
    overflow: visible;
  }

  .editor-actions,
  .action-group,
  .history-controls {
    width: var(--control-height);
    flex-direction: column;
    gap: var(--space-1);
  }

  .editor-actions {
    align-items: center;
    gap: var(--space-2);
  }

  .action-group {
    flex-wrap: nowrap;
  }

  .history-controls,
  .editor-control-stack :deep(.tool-buttons) {
    padding-top: var(--space-2);
    border-top: 1px solid var(--border-color);
  }
}
</style>
