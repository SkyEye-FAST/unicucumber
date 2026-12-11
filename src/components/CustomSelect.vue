<template>
  <div class="custom-select" :class="{ 'is-open': open }">
    <!-- Desktop non-searchable: Reka Select -->
    <SelectRoot
      v-if="!useMobileModal && !searchable"
      :model-value="encodedModelValue"
      :open="open"
      :disabled="disabled"
      @update:model-value="handleEncodedSelect"
      @update:open="handleOpenChange"
    >
      <SelectTrigger
        class="custom-select__trigger"
        :aria-label="ariaLabel"
        :disabled="disabled"
      >
        <span class="custom-select__value">{{
          selectedOption?.label ?? placeholder
        }}</span>
        <i-material-symbols-keyboard-arrow-down
          class="custom-select__indicator"
          aria-hidden="true"
        />
      </SelectTrigger>

      <SelectPortal>
        <SelectContent
          class="custom-select__menu custom-select__menu--popper"
          position="popper"
          :side-offset="4"
          :body-lock="false"
          @pointer-down-outside="handleOutsideInteraction"
        >
          <SelectViewport class="custom-select__options">
            <SelectItem
              v-for="option in options"
              :key="encodeValue(option.value)"
              class="custom-select__option"
              :value="encodeValue(option.value)"
              :disabled="option.disabled"
            >
              <SelectItemText>{{ option.label }}</SelectItemText>
            </SelectItem>
            <p v-if="options.length === 0" class="custom-select__empty">
              {{ emptyLabel }}
            </p>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>

    <!-- Desktop searchable: Reka Combobox -->
    <ComboboxRoot
      v-else-if="!useMobileModal && searchable"
      class="custom-select__combobox"
      :model-value="encodedModelValue"
      :open="open"
      :disabled="disabled"
      :ignore-filter="true"
      :reset-search-term-on-blur="false"
      :reset-search-term-on-select="false"
      @update:model-value="handleEncodedSelect"
      @update:open="handleOpenChange"
    >
      <ComboboxAnchor as-child>
        <ComboboxTrigger as-child>
          <button
            class="custom-select__trigger"
            type="button"
            role="combobox"
            tabindex="0"
            :aria-label="ariaLabel"
            :disabled="disabled"
            @keydown.arrow-down.prevent="openFromTrigger"
            @keydown.arrow-up.prevent="openFromTrigger"
          >
            <span class="custom-select__value">{{
              selectedOption?.label ?? placeholder
            }}</span>
            <i-material-symbols-keyboard-arrow-down
              class="custom-select__indicator"
              aria-hidden="true"
            />
          </button>
        </ComboboxTrigger>
      </ComboboxAnchor>

      <!-- Keep ComboboxContent inside ComboboxRoot so Reka's aria-hidden isolation never hides it. -->
      <ComboboxPortal disabled>
        <ComboboxContent
          class="custom-select__menu custom-select__menu--popper"
          position="popper"
          :side-offset="4"
          :body-lock="false"
          @pointer-down-outside="handleOutsideInteraction"
        >
          <div class="custom-select__search">
            <i-material-symbols-search aria-hidden="true" />
            <ComboboxInput
              v-model="query"
              type="search"
              role="searchbox"
              :aria-label="searchLabel ?? ariaLabel"
              :auto-focus="true"
            />
          </div>
          <ComboboxViewport class="custom-select__options">
            <ComboboxItem
              v-for="option in filteredOptions"
              :key="encodeValue(option.value)"
              class="custom-select__option"
              :value="encodeValue(option.value)"
              :disabled="option.disabled"
              :text-value="option.label"
            >
              {{ option.label }}
            </ComboboxItem>
            <ComboboxEmpty class="custom-select__empty">
              {{ emptyLabel }}
            </ComboboxEmpty>
          </ComboboxViewport>
        </ComboboxContent>
      </ComboboxPortal>
    </ComboboxRoot>

    <!-- Narrow viewport modal drawer: Reka Dialog -->
    <DialogRoot
      v-else
      :open="open"
      :modal="true"
      @update:open="handleOpenChange"
    >
      <DialogTrigger as-child>
        <button
          class="custom-select__trigger"
          type="button"
          role="combobox"
          :aria-label="ariaLabel"
          :disabled="disabled"
          @keydown="handleMobileTriggerKeydown"
        >
          <span class="custom-select__value">{{
            selectedOption?.label ?? placeholder
          }}</span>
          <i-material-symbols-keyboard-arrow-down
            class="custom-select__indicator"
            aria-hidden="true"
          />
        </button>
      </DialogTrigger>

      <DialogPortal force-mount>
        <DialogContent
          class="custom-select__overlay is-modal"
          :style="mobileOverlayStyle"
          :aria-label="ariaLabel"
          :aria-describedby="undefined"
          @open-auto-focus="handleMobileOpenAutoFocus"
          @pointer-down-outside="handleOutsideInteraction"
          @interact-outside="handleOutsideInteraction"
          @click.self="handleOpenChange(false)"
        >
          <div class="custom-select__menu custom-select__menu--modal">
            <header class="custom-select__modal-header">
              <DialogTitle as="strong">{{ ariaLabel }}</DialogTitle>
              <DialogClose as-child>
                <button
                  class="custom-select__close"
                  type="button"
                  :aria-label="closeLabel ?? ariaLabel"
                >
                  <i-material-symbols-close aria-hidden="true" />
                </button>
              </DialogClose>
            </header>
            <div v-if="searchable" class="custom-select__search">
              <i-material-symbols-search aria-hidden="true" />
              <input
                ref="mobileSearchInput"
                v-model="query"
                type="search"
                :aria-label="searchLabel ?? ariaLabel"
                @keydown="handleMobileMenuKeydown"
              />
            </div>
            <div
              class="custom-select__options"
              role="listbox"
              :aria-label="ariaLabel"
              @keydown="handleMobileMenuKeydown"
            >
              <button
                v-for="option in filteredOptions"
                :key="encodeValue(option.value)"
                class="custom-select__option"
                :class="{
                  'is-highlighted': option.value === highlightedValue,
                  'is-selected': option.value === modelValue,
                }"
                type="button"
                role="option"
                :aria-selected="option.value === modelValue"
                :disabled="option.disabled"
                tabindex="-1"
                @click="selectOption(option.value)"
              >
                {{ option.label }}
              </button>
              <p
                v-if="filteredOptions.length === 0"
                class="custom-select__empty"
              >
                {{ emptyLabel }}
              </p>
            </div>
          </div>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type CSSProperties,
} from 'vue'

import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
  DialogClose,
  DialogContent,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectViewport,
} from 'reka-ui'

import { isNotificationEventTarget } from '@/utils/overlayStack'

export interface CustomSelectOption {
  value: string | number
  label: string
  searchText?: string
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    ariaLabel: string
    closeLabel?: string
    disabled?: boolean
    emptyLabel?: string
    modelValue: string | number
    mobileModal?: boolean
    options: readonly CustomSelectOption[]
    placeholder?: string
    searchable?: boolean
    searchLabel?: string
  }>(),
  {
    disabled: false,
    emptyLabel: 'No matching options',
    mobileModal: false,
    placeholder: '',
    searchable: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
}>()

const narrowViewportQuery =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(max-width: 719px)')
    : null
const mobileSearchInput = ref<HTMLInputElement | null>(null)
const open = ref(false)
const isNarrowViewport = ref(narrowViewportQuery?.matches ?? false)
const query = ref('')
const highlightedValue = ref<string | number | null>(null)
const visualViewportHeight = ref<number | null>(
  typeof window !== 'undefined'
    ? (window.visualViewport?.height ?? null)
    : null,
)
const visualViewportOffsetTop = ref(
  typeof window !== 'undefined' ? (window.visualViewport?.offsetTop ?? 0) : 0,
)

// Reka SelectItem / ComboboxItem forbid empty-string values and rely on string keys.
const encodeValue = (value: string | number): string =>
  typeof value === 'number' ? `n:${value}` : `s:${value}`

const encodedModelValue = computed(() => {
  const match = props.options.find(
    (option) => option.value === props.modelValue,
  )
  return match ? encodeValue(match.value) : undefined
})

const selectedOption = computed(() =>
  props.options.find((option) => option.value === props.modelValue),
)
const useMobileModal = computed(
  () => props.mobileModal && isNarrowViewport.value,
)
const mobileOverlayStyle = computed<CSSProperties | undefined>(() => {
  if (!useMobileModal.value || visualViewportHeight.value === null) {
    return undefined
  }
  return {
    bottom: 'auto',
    height: `${visualViewportHeight.value}px`,
    top: `${visualViewportOffsetTop.value}px`,
  }
})
const filteredOptions = computed(() => {
  const normalizedQuery = query.value.trim().toLocaleLowerCase()
  if (!normalizedQuery) return props.options
  return props.options.filter((option) =>
    `${option.label} ${option.searchText ?? ''}`
      .toLocaleLowerCase()
      .includes(normalizedQuery),
  )
})

const firstEnabledOption = (): CustomSelectOption | undefined =>
  filteredOptions.value.find((option) => !option.disabled)

const setInitialHighlight = (): void => {
  const selected = filteredOptions.value.find(
    (option) => option.value === props.modelValue && !option.disabled,
  )
  highlightedValue.value =
    selected?.value ?? firstEnabledOption()?.value ?? null
}

const handleOpenChange = (nextOpen: boolean): void => {
  if (nextOpen && props.disabled) return
  open.value = nextOpen
  query.value = ''
  if (nextOpen) {
    setInitialHighlight()
    if (useMobileModal.value && props.searchable) {
      void nextTick(() => mobileSearchInput.value?.focus())
    }
  } else {
    highlightedValue.value = null
  }
}

const openFromTrigger = (): void => {
  if (!props.disabled) handleOpenChange(true)
}

const handleEncodedSelect = (encoded: unknown): void => {
  if (typeof encoded !== 'string') return
  const matched = props.options.find(
    (option) => encodeValue(option.value) === encoded,
  )
  if (matched) {
    emit('update:modelValue', matched.value)
  }
}

const selectOption = (value: string | number): void => {
  emit('update:modelValue', value)
  handleOpenChange(false)
}

const moveHighlight = (direction: 1 | -1): void => {
  const available = filteredOptions.value.filter((option) => !option.disabled)
  if (!available.length) return
  const currentIndex = available.findIndex(
    (option) => option.value === highlightedValue.value,
  )
  const nextIndex =
    currentIndex === -1
      ? direction === 1
        ? 0
        : available.length - 1
      : (currentIndex + direction + available.length) % available.length
  highlightedValue.value = available[nextIndex]?.value ?? null
}

const selectHighlighted = (): void => {
  const option = filteredOptions.value.find(
    (candidate) => candidate.value === highlightedValue.value,
  )
  if (option && !option.disabled) selectOption(option.value)
}

const handleMobileTriggerKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (!open.value) handleOpenChange(true)
    moveHighlight(event.key === 'ArrowDown' ? 1 : -1)
  }
}

const handleMobileMenuKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    moveHighlight(event.key === 'ArrowDown' ? 1 : -1)
  } else if (event.key === 'Home') {
    event.preventDefault()
    highlightedValue.value = firstEnabledOption()?.value ?? null
  } else if (event.key === 'End') {
    event.preventDefault()
    highlightedValue.value =
      [...filteredOptions.value].reverse().find((option) => !option.disabled)
        ?.value ?? null
  } else if (event.key === 'Enter') {
    event.preventDefault()
    selectHighlighted()
  }
}

const handleMobileOpenAutoFocus = (event: Event): void => {
  if (props.searchable && mobileSearchInput.value) {
    event.preventDefault()
    mobileSearchInput.value.focus()
  }
}

const handleOutsideInteraction = (event: Event): void => {
  if (isNotificationEventTarget(event)) {
    event.preventDefault()
  }
}

watch(query, setInitialHighlight)
watch(
  () => props.disabled,
  (disabled) => {
    if (disabled) handleOpenChange(false)
  },
)
watch(useMobileModal, () => {
  if (open.value) handleOpenChange(false)
})

const handleNarrowViewportChange = (event: MediaQueryListEvent): void => {
  isNarrowViewport.value = event.matches
}
const updateVisualViewport = (): void => {
  const viewport = window.visualViewport
  visualViewportHeight.value = viewport?.height ?? null
  visualViewportOffsetTop.value = viewport?.offsetTop ?? 0
}

onMounted(() => {
  if (narrowViewportQuery) {
    isNarrowViewport.value = narrowViewportQuery.matches
    narrowViewportQuery.addEventListener('change', handleNarrowViewportChange)
  }
  updateVisualViewport()
  window.visualViewport?.addEventListener('resize', updateVisualViewport)
  window.visualViewport?.addEventListener('scroll', updateVisualViewport)
})
onBeforeUnmount(() => {
  narrowViewportQuery?.removeEventListener('change', handleNarrowViewportChange)
  window.visualViewport?.removeEventListener('resize', updateVisualViewport)
  window.visualViewport?.removeEventListener('scroll', updateVisualViewport)
})
</script>

<style scoped>
.custom-select {
  position: relative;
  min-width: 0;
}

.custom-select__combobox {
  min-width: 0;
}

.custom-select__trigger {
  width: 100%;
  min-height: var(--control-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  box-sizing: border-box;
  padding: 0.4rem 0.55rem 0.4rem 0.7rem;
  border: 1px solid var(--input-border);
  border-radius: var(--radius-sm);
  background: var(--input-background);
  color: var(--text-color);
  cursor: pointer;
  text-align: start;
}

.custom-select__trigger:hover:not(:disabled),
.custom-select__trigger[data-state='open'],
.custom-select.is-open .custom-select__trigger {
  border-color: var(--primary-color);
}

.custom-select__trigger[data-state='open'],
.custom-select.is-open .custom-select__trigger {
  box-shadow: 0 0 0 2px var(--focus-ring);
}

.custom-select__value {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.custom-select__indicator {
  flex: none;
  color: var(--text-secondary);
  transition: transform 160ms ease;
}

.custom-select__trigger[data-state='open'] .custom-select__indicator,
.custom-select.is-open .custom-select__indicator {
  transform: rotate(180deg);
}

.custom-select__menu {
  overflow: hidden;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--dialog-background);
  box-shadow: 0 8px 24px var(--shadow-color);
}

.custom-select__menu--popper {
  position: relative;
  z-index: var(--z-select-modal);
  display: flex;
  flex-direction: column;
  min-width: max(
    var(--reka-select-trigger-width, var(--reka-combobox-trigger-width, 0px)),
    max-content
  );
  max-width: calc(100vw - 1rem);
  max-height: min(22rem, 60dvh, var(--reka-popper-available-height, 22rem));
}

.custom-select__overlay.is-modal {
  position: fixed;
  z-index: var(--z-select-modal);
  inset: 0;
  display: grid;
  align-items: end;
  background: color-mix(in srgb, var(--modal-overlay) 65%, transparent);
}

.custom-select__menu--modal {
  position: static;
  min-width: 0;
  max-height: min(78dvh, 38rem, 100%);
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr);
  border-width: 1px 0 0;
  border-radius: var(--radius-md) var(--radius-md) 0 0;
  box-shadow: 0 -8px 24px var(--shadow-color);
}

.custom-select__modal-header {
  min-height: 3.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: 0 var(--space-4);
  border-bottom: 1px solid var(--border-color);
  color: var(--text-color);
}

.custom-select__close {
  width: 2.25rem;
  height: 2.25rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
}

.custom-select__search {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2);
  border-bottom: 1px solid var(--border-color);
  color: var(--text-secondary);
}

.custom-select__search input {
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text-color);
}

.custom-select__options {
  max-height: min(18rem, 50dvh);
  overflow-y: auto;
  padding: 0.25rem;
}

.custom-select__option {
  width: 100%;
  min-height: 2.25rem;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  padding: 0.45rem 0.55rem;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-color);
  cursor: pointer;
  font: inherit;
  text-align: start;
}

.custom-select__option:hover:not(:disabled, [data-disabled]),
.custom-select__option.is-highlighted,
.custom-select__option[data-highlighted] {
  background: var(--background-hover);
  outline: none;
}

.custom-select__option.is-selected,
.custom-select__option[data-state='checked'] {
  color: var(--primary-text);
  font-weight: 700;
}

.custom-select__option[data-disabled],
.custom-select__option:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.custom-select__empty {
  margin: 0;
  padding: 0.65rem;
  color: var(--text-secondary);
  font-size: 0.8125rem;
}
</style>
