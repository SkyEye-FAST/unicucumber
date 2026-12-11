<template>
  <header class="library-toolbar">
    <div
      class="library-toolbar__main tw:grid tw:items-center tw:gap-x-3 tw:gap-y-2"
    >
      <div
        class="library-identity tw:inline-flex tw:items-baseline tw:gap-3 tw:whitespace-nowrap"
      >
        <h2 class="tw:m-0 tw:min-w-0 tw:truncate">
          {{ $t('glyph_manager.library.title') }}
        </h2>
        <span class="library-count" aria-live="polite">
          {{ countLabel }}
        </span>
      </div>

      <div
        class="library-search tw:grid tw:min-w-0 tw:grid-cols-[auto_minmax(0,1fr)_auto] tw:items-center tw:gap-2"
      >
        <i-material-symbols-search aria-hidden="true" />
        <input
          :value="searchQuery"
          type="search"
          :aria-label="$t('glyph_manager.library.search_label')"
          :placeholder="$t('glyph_manager.search')"
          @input="handleSearchInput"
        />
        <button
          v-if="searchQuery"
          class="library-clear-search"
          data-tooltip
          type="button"
          :aria-label="$t('glyph_manager.library.clear_search')"
          @click="$emit('update:searchQuery', '')"
        >
          <i-material-symbols-close aria-hidden="true" />
        </button>
      </div>

      <div
        v-show="filtersOpen"
        id="glyph-library-filters"
        class="library-filters tw:flex tw:min-w-0 tw:items-center tw:gap-2"
      >
        <label>
          <span>{{ $t('glyph_manager.library.source_filter_label') }}</span>
          <CustomSelect
            :model-value="sourceFilter"
            :ariaLabel="$t('glyph_manager.library.source_filter_label')"
            :options="sourceFilterOptions"
            @update:model-value="updateSourceFilter"
          />
        </label>
        <div class="unicode-range-filters tw:grid tw:items-center tw:gap-2">
          <label>
            <span>{{ $t('glyph_manager.library.unicode_plane_label') }}</span>
            <CustomSelect
              :model-value="unicodePlane"
              :ariaLabel="$t('glyph_manager.library.unicode_plane_label')"
              :close-label="
                $t('select.close', {
                  label: $t('glyph_manager.library.unicode_plane_label'),
                })
              "
              :options="unicodePlaneOptions"
              mobile-modal
              searchable
              @update:model-value="updateUnicodePlane"
            />
          </label>
          <label>
            <span>{{ $t('glyph_manager.library.unicode_block_label') }}</span>
            <CustomSelect
              :model-value="unicodeBlock"
              :ariaLabel="$t('glyph_manager.library.unicode_block_label')"
              :close-label="
                $t('select.close', {
                  label: $t('glyph_manager.library.unicode_block_label'),
                })
              "
              :disabled="unicodePlane === 'all'"
              :empty-label="$t('glyph_manager.library.no_matches')"
              :options="unicodeBlockOptions"
              mobile-modal
              searchable
              @update:model-value="updateUnicodeBlock"
            />
          </label>
        </div>
      </div>

      <div
        class="library-toolbar__buttons tw:flex tw:min-w-0 tw:items-center tw:justify-end tw:gap-2"
      >
        <button
          class="ui-button library-filter-toggle"
          type="button"
          :aria-expanded="filtersOpen"
          aria-controls="glyph-library-filters"
          @click="filtersOpen = !filtersOpen"
        >
          <i-material-symbols-filter-alt aria-hidden="true" />
          <span>{{ $t('glyph_manager.library.filters') }}</span>
        </button>
        <button
          class="ui-button library-action library-selection-toggle"
          type="button"
          :class="{ 'is-active': selectionMode }"
          :aria-pressed="selectionMode"
          @click="$emit('toggle-selection-mode')"
        >
          <i-material-symbols-select-check-box aria-hidden="true" />
          <span>{{ $t('glyph_manager.library.selection_mode') }}</span>
        </button>
        <button
          class="ui-button library-tools-toggle"
          type="button"
          :aria-label="$t('glyph_manager.library.tools')"
          :aria-expanded="toolsOpen"
          aria-controls="glyph-library-tools"
          @click="toolsOpen = !toolsOpen"
        >
          <i-material-symbols-tune aria-hidden="true" />
          <span>{{ $t('glyph_manager.library.tools') }}</span>
          <i-material-symbols-keyboard-arrow-up
            v-if="toolsOpen"
            class="library-tools-toggle__indicator"
            aria-hidden="true"
          />
          <i-material-symbols-keyboard-arrow-down
            v-else
            class="library-tools-toggle__indicator"
            aria-hidden="true"
          />
        </button>
        <button
          class="ui-icon-button library-collapse"
          type="button"
          :aria-label="$t('glyph_manager.library.exit_fullscreen')"
          @click="$emit('collapse')"
        >
          <i-material-symbols-arrow-back aria-hidden="true" />
        </button>
      </div>
    </div>

    <div
      v-show="toolsOpen"
      id="glyph-library-tools"
      class="library-tools tw:flex tw:min-w-0 tw:items-center tw:justify-end tw:gap-2"
    >
      <div class="library-export-menu tw:relative">
        <button
          class="ui-button library-action library-export-trigger"
          type="button"
          :aria-label="$t('glyph_manager.export')"
          :aria-expanded="exportMenuOpen"
          aria-controls="glyph-library-export-options"
          @click="exportMenuOpen = !exportMenuOpen"
        >
          <i-material-symbols-download aria-hidden="true" />
          <span>{{ $t('glyph_manager.export') }}</span>
        </button>
        <div
          v-if="exportMenuOpen"
          class="library-export-backdrop"
          @click="closeExportMenu"
        />
        <div
          v-show="exportMenuOpen"
          id="glyph-library-export-options"
          class="library-export-options tw:box-border tw:grid tw:gap-px tw:overflow-y-auto tw:overscroll-contain"
        >
          <FontExportOptions
            :busy="fontExportBusy"
            :metadata="fontMetadata"
            :scope="exportScope"
            @font="exportFont"
            @reset-metadata="$emit('reset-font-metadata')"
            @update:metadata="$emit('update:fontMetadata', $event)"
            @update:scope="$emit('update:exportScope', $event)"
          />
          <p
            class="library-export-options__group library-export-options__group--data"
          >
            {{ $t('glyph_manager.export_data_files') }}
          </p>
          <BatchExportOptions
            :busy="batchExportBusy"
            :saved-count="savedCount"
            :selected-count="selectedCount"
            :filtered-count="filteredCount"
            @export="$emit('batch-export', $event)"
          />
          <button
            type="button"
            class="library-export-item-btn"
            @click="exportBackup"
          >
            <span class="library-export-item-btn__content">
              <i-material-symbols-download aria-hidden="true" />
              <span>{{ $t('glyph_manager.export_backup') }}</span>
            </span>
          </button>
          <div class="library-export-sheet-group">
            <button
              type="button"
              class="library-export-item-btn"
              @click="exportSheet"
            >
              <span class="library-export-item-btn__content">
                <i-material-symbols-download aria-hidden="true" />
                <span>{{ $t('glyph_manager.export_sheet') }}</span>
              </span>
            </button>
            <div class="library-export-sheet-options">
              <label>
                <span>{{ $t('glyph_manager.sheet_columns') }}</span>
                <CustomSelect
                  v-model="sheetColumns"
                  :ariaLabel="$t('glyph_manager.sheet_columns')"
                  :close-label="
                    $t('select.close', {
                      label: $t('glyph_manager.sheet_columns'),
                    })
                  "
                  :options="sheetColumnOptions"
                  mobile-modal
                />
              </label>
              <label>
                <span>{{ $t('glyph_manager.sheet_scale') }}</span>
                <CustomSelect
                  v-model="sheetScale"
                  :ariaLabel="$t('glyph_manager.sheet_scale')"
                  :close-label="
                    $t('select.close', {
                      label: $t('glyph_manager.sheet_scale'),
                    })
                  "
                  :options="sheetScaleOptions"
                  mobile-modal
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      <fieldset class="density-control">
        <legend class="visually-hidden">
          {{ $t('glyph_manager.library.density_label') }}
        </legend>
        <label v-for="option in densityOptions" :key="option">
          <input
            :checked="density === option"
            type="radio"
            name="glyph-library-density"
            :value="option"
            @change="$emit('update:density', option)"
          />
          <span>{{ $t(`glyph_manager.library.density.${option}`) }}</span>
        </label>
      </fieldset>
    </div>

    <div
      v-if="selectionMode"
      class="library-selection-bar tw:flex tw:items-center tw:gap-2"
    >
      <strong>{{ selectedLabel }}</strong>
      <span class="library-selection-spacer tw:flex-1" />
      <button
        class="ui-button ui-button--primary library-selection-add"
        type="button"
        :disabled="selectedAddableCount === 0"
        @click="$emit('add-selected')"
      >
        <i-material-symbols-add-box-outline aria-hidden="true" />
        {{
          $t('glyph_manager.library.add_selected_to_manager', {
            count: selectedAddableCount,
          })
        }}
      </button>
      <button
        class="ui-button ui-button--quiet"
        type="button"
        @click="$emit('select-filtered')"
      >
        {{ $t('glyph_manager.library.select_filtered') }}
      </button>
      <button
        class="ui-button ui-button--quiet"
        type="button"
        :disabled="selectedCount === 0"
        @click="$emit('clear-selection')"
      >
        {{ $t('glyph_manager.library.clear_selection') }}
      </button>
      <button
        v-if="selectedManagedCount > 0"
        class="ui-button ui-button--danger"
        type="button"
        @click="$emit('delete-selected')"
      >
        <i-material-symbols-delete-outline aria-hidden="true" />
        {{
          $t('glyph_manager.library.remove_from_manager', {
            count: selectedManagedCount,
          })
        }}
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import { useI18n } from 'vue-i18n'

import CustomSelect, {
  type CustomSelectOption,
} from '@/components/CustomSelect.vue'
import {
  blocksForPlane,
  getUnicodeBlockNameForLocale,
  UNICODE_PLANES,
  type UnicodeBlock,
} from '@/data/unicodeBlocks'
import type {
  GlyphLibraryDensity,
  GlyphSourceFilter,
  GlyphUnicodeBlockFilter,
  GlyphUnicodePlaneFilter,
} from '@/types/glyph'
import type { FontExportMetadata, FontExportScope } from '@/utils/fontExport'

import FontExportOptions from './FontExportOptions.vue'
import BatchExportOptions from './BatchExportOptions.vue'
import type { BatchExportRequest } from '@/utils/batchExport'

const { t: $t, locale } = useI18n()

const props = defineProps<{
  batchExportBusy: boolean
  savedCount: number
  density: GlyphLibraryDensity
  exportScope: FontExportScope
  filteredCount: number
  fontExportBusy: boolean
  fontMetadata: FontExportMetadata
  modifiedCount: number
  searchQuery: string
  selectedAddableCount: number
  sourceFilter: GlyphSourceFilter
  selectedCount: number
  selectedManagedCount: number
  selectionMode: boolean
  totalCount: number
  unicodeBlock: GlyphUnicodeBlockFilter
  unicodePlane: GlyphUnicodePlaneFilter
}>()

const emit = defineEmits<{
  'add-selected': []
  backup: []
  collapse: []
  'clear-selection': []
  'delete-selected': []
  'batch-export': [request: BatchExportRequest]
  font: [format: 'otf' | 'ttf' | 'woff' | 'woff2' | 'bdf' | 'psf']
  'reset-font-metadata': []
  'select-filtered': []
  sheet: [options: { columns: number; scale: number }]
  'toggle-selection-mode': []
  'update:density': [value: GlyphLibraryDensity]
  'update:exportScope': [value: FontExportScope]
  'update:fontMetadata': [value: FontExportMetadata]
  'update:searchQuery': [value: string]
  'update:sourceFilter': [value: GlyphSourceFilter]
  'update:unicodeBlock': [value: GlyphUnicodeBlockFilter]
  'update:unicodePlane': [value: GlyphUnicodePlaneFilter]
}>()

const densityOptions: GlyphLibraryDensity[] = [
  'compact',
  'comfortable',
  'large',
]
const exportMenuOpen = ref(false)
const filtersOpen = ref(false)
const toolsOpen = ref(false)
const sheetColumns = ref(16)
const sheetScale = ref(2)
const sheetColumnOptions: CustomSelectOption[] = [
  { value: 8, label: '8' },
  { value: 16, label: '16' },
  { value: 32, label: '32' },
]
const sheetScaleOptions: CustomSelectOption[] = [
  { value: 1, label: '1×' },
  { value: 2, label: '2×' },
  { value: 4, label: '4×' },
]

const countLabel = computed(() =>
  props.filteredCount === props.totalCount
    ? $t('glyph_manager.library.glyph_count', { count: props.totalCount })
    : $t('glyph_manager.library.filtered_count', {
        filtered: props.filteredCount,
        total: props.totalCount,
      }),
)
const selectedLabel = computed(() =>
  $t('glyph_manager.library.selected_count', { count: props.selectedCount }),
)

const handleSearchInput = (event: Event): void => {
  emit('update:searchQuery', (event.target as HTMLInputElement).value)
}
const unicodePlanes = UNICODE_PLANES
const sourceFilterOptions = computed<CustomSelectOption[]>(() => [
  { value: 'all', label: $t('glyph_manager.library.source.all') },
  {
    value: 'modified',
    label: $t('glyph_manager.library.source.modified', {
      count: props.modifiedCount,
    }),
  },
])
const unicodePlaneOptions = computed<CustomSelectOption[]>(() => [
  { value: 'all', label: $t('glyph_manager.library.unicode_plane.all') },
  ...unicodePlanes.map((plane) => ({
    value: plane,
    label: $t(`glyph_manager.library.unicode_plane.${plane}`),
  })),
])
const availableBlocks = computed(() =>
  props.unicodePlane === 'all'
    ? []
    : blocksForPlane(Number.parseInt(props.unicodePlane, 10)),
)
const formatCodePoint = (value: number): string =>
  value.toString(16).toUpperCase().padStart(4, '0')
const blockLabel = (block: UnicodeBlock): string => {
  const localized = getUnicodeBlockNameForLocale(locale.value, block.id)
  const name = localized ? `${localized}（${block.name}）` : block.name
  return `${name}  U+${formatCodePoint(block.start)}–U+${formatCodePoint(block.end)}`
}
const unicodeBlockOptions = computed<CustomSelectOption[]>(() => [
  { value: 'all', label: $t('glyph_manager.library.unicode_block_all') },
  ...availableBlocks.value.map((block) => ({
    value: block.id,
    label: blockLabel(block),
    searchText: `${block.name} ${formatCodePoint(block.start)} ${formatCodePoint(block.end)}`,
  })),
])
const updateSourceFilter = (value: string | number): void => {
  emit('update:sourceFilter', value as GlyphSourceFilter)
}
const updateUnicodePlane = (value: string | number): void => {
  emit('update:unicodePlane', value as GlyphUnicodePlaneFilter)
  emit('update:unicodeBlock', 'all')
}
const updateUnicodeBlock = (value: string | number): void => {
  emit('update:unicodeBlock', value as GlyphUnicodeBlockFilter)
}

const closeExportMenu = (): void => {
  exportMenuOpen.value = false
}
const exportBackup = (): void => {
  emit('backup')
  closeExportMenu()
}
const exportFont = (
  format: 'otf' | 'ttf' | 'woff' | 'woff2' | 'bdf' | 'psf',
): void => {
  emit('font', format)
  closeExportMenu()
}
const exportSheet = (): void => {
  emit('sheet', { columns: sheetColumns.value, scale: sheetScale.value })
  closeExportMenu()
}
</script>

<style scoped>
/* Toolbar placement and control surfaces; static layout is expressed in the template. */
.library-toolbar {
  position: sticky;
  inset-block-start: 0;
  z-index: 12;
  flex: none;
  border-bottom: 1px solid var(--border-color);
  background: color-mix(in srgb, var(--background-light) 96%, transparent);
  backdrop-filter: blur(10px);
}

.library-toolbar__main {
  grid-template-areas:
    'identity actions'
    'search search'
    'filters filters';
  grid-template-columns: minmax(0, 1fr) auto;
  padding: 0.75rem max(0.75rem, env(safe-area-inset-right)) 0.55rem
    max(0.75rem, env(safe-area-inset-left));
}

.library-identity {
  grid-area: identity;
}

.library-identity h2 {
  color: var(--text-color);
  font-size: 1.5rem;
  font-weight: 700;
}

.library-count {
  min-width: 1.5rem;
  padding: 0.12rem 0.38rem;
  border-radius: 999px;
  background: var(--background-color);
  color: var(--text-secondary);
  font-family: var(--monospace-font);
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.library-search {
  grid-area: search;
  height: var(--control-height);
  padding-inline: 0.7rem 0.3rem;
  border: 1px solid var(--input-border);
  border-radius: var(--radius-sm);
  background: var(--input-background);
  color: var(--text-secondary);
}

.library-search:focus-within {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px var(--focus-ring);
}

.library-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text-color);
  font-family: var(--normal-font);
  font-size: 0.875rem;
}

.library-search input::-webkit-search-cancel-button {
  display: none;
}

.library-clear-search {
  width: 2rem;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-secondary);
}

.library-filters {
  grid-area: filters;
}

.library-filters label {
  display: grid;
  grid-template-columns: auto auto;
  align-items: center;
  gap: 0.35rem;
  color: var(--text-secondary);
  font-size: 0.7rem;
  white-space: nowrap;
}

.library-filters :deep(.custom-select) {
  min-width: 8rem;
  max-width: 13rem;
}

.library-filters :deep(.custom-select__trigger) {
  min-height: var(--control-height-compact);
  font-size: 0.75rem;
}

.unicode-range-filters {
  grid-template-columns: minmax(8rem, 0.9fr) minmax(12rem, 1.4fr);
}

.unicode-range-filters label {
  min-width: 0;
}

.unicode-range-filters :deep(.custom-select) {
  width: 100%;
  max-width: none;
}

.library-toolbar__buttons {
  grid-area: actions;
}

.library-filter-toggle,
.library-tools-toggle,
.library-selection-toggle {
  min-height: var(--control-height-compact);
  padding-inline: 0.55rem;
  font-size: 0.75rem;
}

.library-selection-toggle {
  color: var(--text-secondary);
}

.library-tools {
  min-height: 3rem;
  padding: 0.35rem max(0.75rem, env(safe-area-inset-right)) 0.35rem
    max(0.75rem, env(safe-area-inset-left));
  border-top: 1px solid var(--border-color);
  background: color-mix(
    in srgb,
    var(--background-color) 45%,
    var(--background-light)
  );
}

.library-action,
.library-collapse {
  min-height: var(--control-height-compact);
  height: var(--control-height-compact);
  font-size: 0.78rem;
}

.library-action {
  padding-inline: 0.65rem;
}

.library-action.is-active {
  border-color: color-mix(
    in srgb,
    var(--primary-color) 55%,
    var(--border-color)
  );
  background: color-mix(
    in srgb,
    var(--primary-color) 11%,
    var(--background-light)
  );
  color: var(--primary-text);
}

[data-theme='dark'] .library-action.is-active {
  border-color: color-mix(
    in srgb,
    var(--primary-color) 70%,
    var(--border-color)
  );
  background: color-mix(
    in srgb,
    var(--primary-color) 18%,
    var(--background-light)
  );
}

.library-export-backdrop {
  display: none;
}

/* Export popover and nested-select stacking. */
.library-export-options {
  position: absolute;
  inset-block-start: calc(100% + 0.35rem);
  inset-inline-end: 0;
  z-index: var(--z-dropdown);
  width: min(34rem, calc(100vw - 1.5rem));
  max-height: calc(100dvh - 12rem);
  padding: 0.35rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--dialog-background);
  box-shadow: 0 8px 24px var(--shadow-color);
}

.library-export-options button,
.library-export-options label {
  min-height: 2.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding-inline: 0.6rem;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-color);
  font-size: 0.75rem;
  line-height: 1.25;
  text-align: start;
}

.library-export-item-btn {
  width: 100%;
}

.library-export-item-btn__content {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.library-export-sheet-group {
  display: grid;
  gap: 0.2rem;
}

.library-export-sheet-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
  padding: 0.15rem 0.6rem 0.35rem;
}

.library-export-sheet-options label {
  min-height: 2rem;
  padding-inline: 0;
  color: var(--text-secondary);
  font-size: 0.72rem;
}

.library-export-options__group {
  margin: 0;
  padding: 0.5rem 0.6rem 0.15rem;
  color: var(--text-secondary);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.library-export-options__group--data {
  margin-block-start: 0.2rem;
  border-block-start: 1px solid var(--border-color);
}

.library-export-options button:hover,
.library-export-options button:focus-visible {
  background: var(--background-hover);
}

.library-export-options :deep(.custom-select) {
  width: 5rem;
}

.library-export-options :deep(.custom-select__trigger) {
  min-height: 1.875rem;
  font-size: 0.75rem;
}

.library-export-options label:last-child :deep(.custom-select__menu) {
  inset-block-start: auto;
  inset-block-end: calc(100% + 0.3rem);
  z-index: var(--z-sticky);
}

/* Density selection and bulk actions. */
.density-control {
  height: var(--control-height-compact);
  display: inline-flex;
  align-items: stretch;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--background-light);
}

.density-control label {
  position: relative;
  display: inline-flex;
  align-items: stretch;
}

.density-control input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.density-control span {
  min-width: 3.25rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding-inline: 0.45rem;
  border-inline-start: 1px solid var(--border-color);
  color: var(--text-secondary);
  font-size: 0.72rem;
  cursor: pointer;
}

.density-control label:first-of-type span {
  border-inline-start: 0;
}

.density-control input:checked + span {
  background: var(--primary-color);
  color: var(--on-primary);
  font-weight: 700;
}

.density-control input:focus-visible + span {
  position: relative;
  z-index: 1;
  outline: 2px solid var(--focus-ring);
  outline-offset: -2px;
}

.library-selection-bar {
  min-height: 3rem;
  padding: 0.35rem max(0.75rem, env(safe-area-inset-right)) 0.35rem
    max(0.75rem, env(safe-area-inset-left));
  border-top: 1px solid var(--border-color);
  background: color-mix(
    in srgb,
    var(--primary-color) 5%,
    var(--background-light)
  );
  font-size: 0.8125rem;
}

.library-selection-bar .ui-button {
  min-height: var(--control-height-compact);
  padding: 0.45rem 0.65rem;
  font-size: 0.78rem;
}

/* Width-dependent layout belongs together, after the control rules. */
@media (min-width: 720px) {
  .library-toolbar__main {
    align-items: end;
  }

  .library-identity {
    align-self: center;
  }

  .library-filters {
    align-items: end;
  }

  .library-filters > label,
  .unicode-range-filters label {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.2rem;
  }
}

@media (min-width: 1360px) and (max-width: 1899px) {
  .library-toolbar__main {
    grid-template-areas:
      'identity filters actions'
      'search search search';
    grid-template-columns: auto minmax(0, 1fr) auto;
  }
}

@media (min-width: 1900px) {
  .library-toolbar__main {
    grid-template-areas: 'identity search filters actions';
    grid-template-columns: auto minmax(10rem, 1fr) auto auto;
  }
}

@media (min-width: 1600px) {
  .library-filters > label {
    width: 12rem;
  }

  .unicode-range-filters {
    grid-template-columns: 19rem 30rem;
  }
}

@media (min-width: 1200px) and (max-width: 1599px) {
  .library-filters > label {
    width: 11rem;
  }

  .unicode-range-filters {
    grid-template-columns: 12rem 18rem;
  }
}

@media (min-width: 960px) and (max-width: 1199px) {
  .library-filters > label {
    width: 9rem;
  }

  .unicode-range-filters {
    grid-template-columns: 11rem 15rem;
  }
}

@media (max-width: 719px) {
  .library-toolbar__main {
    gap: var(--space-2);
    padding: max(0.75rem, env(safe-area-inset-top))
      max(0.75rem, env(safe-area-inset-right)) 0.75rem
      max(0.75rem, env(safe-area-inset-left));
  }

  .library-identity {
    min-width: 0;
    gap: var(--space-2);
    overflow: hidden;
  }

  /* Keep the action row usable on narrow screens; the searchable library
     remains identifiable without repeating its total in the constrained row. */
  .library-count {
    display: none;
  }

  .library-filters {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .library-filters label {
    grid-template-columns: 1fr;
    gap: 0.2rem;
  }

  .library-filters :deep(.custom-select) {
    width: 100%;
    max-width: none;
  }

  .unicode-range-filters {
    grid-column: 1 / -1;
  }

  .library-tools {
    justify-content: flex-start;
    flex-wrap: wrap;
  }

  .library-export-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    z-index: calc(var(--z-dropdown) - 2);
    background: color-mix(in srgb, var(--modal-overlay) 45%, transparent);
  }

  .library-export-options {
    position: fixed;
    inset-block-start: auto;
    inset-block-end: max(0.5rem, env(safe-area-inset-bottom));
    inset-inline: 0.5rem;
    z-index: var(--z-dropdown);
    width: auto;
    max-width: none;
    max-height: min(80dvh, calc(100dvh - 3.5rem));
    border-radius: var(--radius-lg);
    box-shadow: 0 12px 32px var(--shadow-color);
  }

  .library-toolbar__buttons {
    gap: 0.2rem;
  }

  .library-filter-toggle {
    width: 2.25rem;
    min-width: 2.25rem;
    justify-content: center;
    padding: 0;
  }

  .library-filter-toggle span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
  }

  .library-selection-toggle {
    padding-inline: 0.45rem;
  }

  .library-action span {
    white-space: nowrap;
  }

  .library-selection-bar {
    flex-wrap: wrap;
    padding-block: 0.45rem;
  }

  .library-selection-spacer {
    display: none;
  }

  .library-selection-bar .library-selection-add {
    order: -1;
    width: 100%;
  }
}

@media (max-width: 420px) {
  .library-identity h2 {
    font-size: 0.95rem;
  }

  .density-control {
    flex: none;
  }

  .density-control span {
    min-width: 2.65rem;
    padding-inline: 0.3rem;
    font-size: 0.66rem;
  }
}
</style>
