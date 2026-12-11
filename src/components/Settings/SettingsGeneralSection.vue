<template>
  <fieldset class="settings-section" aria-describedby="appearance-description">
    <legend class="settings-section-title">
      {{ $t('settings.sections.general') }}
    </legend>
    <span class="settings-field-label">{{
      $t('settings.appearance.label')
    }}</span>
    <p id="appearance-description" class="settings-description">
      {{ $t('settings.appearance.follow_system') }}
    </p>
    <RadioGroupRoot
      class="appearance-segment"
      :model-value="preference"
      orientation="horizontal"
      :aria-label="$t('settings.appearance.label')"
      @update:model-value="handlePreferenceChange"
    >
      <RadioGroupItem class="appearance-choice" value="auto">
        <span class="appearance-option">
          <i-material-symbols-brightness-auto
            class="appearance-icon"
            aria-hidden="true"
          />
          <span>{{ $t('settings.appearance.auto') }}</span>
        </span>
      </RadioGroupItem>
      <RadioGroupItem class="appearance-choice" value="light">
        <span class="appearance-option">
          <i-material-symbols-light-mode
            class="appearance-icon"
            aria-hidden="true"
          />
          <span>{{ $t('settings.appearance.light') }}</span>
        </span>
      </RadioGroupItem>
      <RadioGroupItem class="appearance-choice" value="dark">
        <span class="appearance-option">
          <i-material-symbols-dark-mode
            class="appearance-icon"
            aria-hidden="true"
          />
          <span>{{ $t('settings.appearance.dark') }}</span>
        </span>
      </RadioGroupItem>
    </RadioGroupRoot>

    <div
      class="glyph-colors"
      role="group"
      aria-labelledby="glyph-colors-label"
      aria-describedby="glyph-colors-description"
    >
      <div
        class="glyph-colors-header tw:flex tw:flex-wrap tw:items-start tw:justify-between tw:gap-x-3 tw:gap-y-2"
      >
        <div>
          <span id="glyph-colors-label" class="settings-field-label">
            {{ $t('settings.glyph_colors.label') }}
          </span>
          <p
            id="glyph-colors-description"
            class="settings-hint glyph-colors-description"
          >
            {{ $t('settings.glyph_colors.description') }}
          </p>
        </div>
        <button
          class="ui-button ui-button--quiet glyph-colors-reset"
          type="button"
          :disabled="glyphColorsAreDefault"
          @click="resetGlyphColors"
        >
          <i-material-symbols-restart-alt
            class="settings-icon"
            aria-hidden="true"
          />
          {{ $t('settings.glyph_colors.restore_defaults') }}
        </button>
      </div>

      <div class="glyph-color-themes tw:mt-3 tw:grid tw:grid-cols-2 tw:gap-2">
        <div
          v-for="colorTheme in glyphColorThemes"
          :key="colorTheme.id"
          class="glyph-color-theme tw:grid tw:min-w-0 tw:gap-3 tw:p-3"
        >
          <div
            class="glyph-color-theme-header tw:flex tw:items-center tw:justify-between tw:gap-2"
          >
            <strong>{{ colorTheme.label }}</strong>
            <span
              class="glyph-color-sample"
              :style="{
                color: settings[colorTheme.foregroundKey],
                backgroundColor: settings[colorTheme.backgroundKey],
              }"
              aria-hidden="true"
            ></span>
          </div>

          <label class="glyph-color-field tw:grid tw:min-w-0 tw:gap-1">
            <span class="settings-label">{{
              $t('settings.glyph_colors.foreground')
            }}</span>
            <span
              class="tw:grid tw:min-w-0 tw:grid-cols-[var(--control-height)_minmax(0,1fr)] tw:items-center tw:gap-2"
            >
              <input
                :id="colorTheme.foregroundKey"
                class="glyph-color-input"
                type="color"
                :value="settings[colorTheme.foregroundKey]"
                :aria-label="
                  $t('settings.glyph_colors.input_label', {
                    theme: colorTheme.label,
                    color: $t('settings.glyph_colors.foreground'),
                  })
                "
                @input="updateGlyphColor(colorTheme.foregroundKey, $event)"
              />
              <code class="glyph-color-value tw:min-w-0 tw:truncate">{{
                formatHexColor(settings[colorTheme.foregroundKey])
              }}</code>
            </span>
          </label>

          <label class="glyph-color-field tw:grid tw:min-w-0 tw:gap-1">
            <span class="settings-label">{{
              $t('settings.glyph_colors.background')
            }}</span>
            <span
              class="tw:grid tw:min-w-0 tw:grid-cols-[var(--control-height)_minmax(0,1fr)] tw:items-center tw:gap-2"
            >
              <input
                :id="colorTheme.backgroundKey"
                class="glyph-color-input"
                type="color"
                :value="settings[colorTheme.backgroundKey]"
                :aria-label="
                  $t('settings.glyph_colors.input_label', {
                    theme: colorTheme.label,
                    color: $t('settings.glyph_colors.background'),
                  })
                "
                @input="updateGlyphColor(colorTheme.backgroundKey, $event)"
              />
              <code class="glyph-color-value tw:min-w-0 tw:truncate">{{
                formatHexColor(settings[colorTheme.backgroundKey])
              }}</code>
            </span>
          </label>
        </div>
      </div>
    </div>

    <div class="settings-field settings-field--inline tw:mt-3 tw:grid tw:gap-2">
      <span class="settings-label">{{ $t('settings.language.label') }}</span>
      <CustomSelect
        :model-value="locale"
        :ariaLabel="$t('settings.language.label')"
        :options="languageOptions"
        @update:model-value="updateLanguage"
      />
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import { useI18n } from 'vue-i18n'

import CustomSelect, {
  type CustomSelectOption,
} from '@/components/CustomSelect.vue'
import type { ThemePreference } from '@/composables/useTheme'
import type { EditorSettings } from '@/types/glyph'
import type { SupportedLocale } from '@/utils/locale'

const props = defineProps<{
  settings: EditorSettings
  defaultSettings: EditorSettings
  preference: ThemePreference
  locale: string
}>()

const emit = defineEmits<{
  'update:settings': [patch: Partial<EditorSettings>]
  'update:preference': [value: ThemePreference]
  'update:locale': [value: SupportedLocale]
}>()

const { t: $t } = useI18n()

const languageOptions: CustomSelectOption[] = [
  { value: 'en', label: 'English' },
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-TW', label: '繁體中文' },
  { value: 'lzh', label: '文言' },
]

type GlyphColorSettingKey =
  | 'lightGlyphForegroundColor'
  | 'lightGlyphBackgroundColor'
  | 'darkGlyphForegroundColor'
  | 'darkGlyphBackgroundColor'

interface GlyphColorTheme {
  id: 'light' | 'dark'
  label: string
  foregroundKey: GlyphColorSettingKey
  backgroundKey: GlyphColorSettingKey
}

const glyphColorThemes = computed<GlyphColorTheme[]>(() => [
  {
    id: 'light',
    label: $t('settings.appearance.light'),
    foregroundKey: 'lightGlyphForegroundColor',
    backgroundKey: 'lightGlyphBackgroundColor',
  },
  {
    id: 'dark',
    label: $t('settings.appearance.dark'),
    foregroundKey: 'darkGlyphForegroundColor',
    backgroundKey: 'darkGlyphBackgroundColor',
  },
])

const glyphColorsAreDefault = computed(
  () =>
    props.settings.lightGlyphForegroundColor ===
      props.defaultSettings.lightGlyphForegroundColor &&
    props.settings.lightGlyphBackgroundColor ===
      props.defaultSettings.lightGlyphBackgroundColor &&
    props.settings.darkGlyphForegroundColor ===
      props.defaultSettings.darkGlyphForegroundColor &&
    props.settings.darkGlyphBackgroundColor ===
      props.defaultSettings.darkGlyphBackgroundColor,
)

const handlePreferenceChange = (value: unknown): void => {
  if (value === 'auto' || value === 'light' || value === 'dark') {
    emit('update:preference', value)
  }
}

const updateGlyphColor = (key: GlyphColorSettingKey, event: Event): void => {
  const value = (event.target as HTMLInputElement).value.toLowerCase()
  emit('update:settings', { [key]: value } as Partial<EditorSettings>)
}

const formatHexColor = (value: string): string => value.toUpperCase()

const resetGlyphColors = (): void => {
  emit('update:settings', {
    lightGlyphForegroundColor: props.defaultSettings.lightGlyphForegroundColor,
    lightGlyphBackgroundColor: props.defaultSettings.lightGlyphBackgroundColor,
    darkGlyphForegroundColor: props.defaultSettings.darkGlyphForegroundColor,
    darkGlyphBackgroundColor: props.defaultSettings.darkGlyphBackgroundColor,
  })
}

const updateLanguage = (value: string | number): void => {
  emit('update:locale', value as SupportedLocale)
}
</script>

<style scoped>
.appearance-segment {
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  overflow: hidden;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--background-base);
  padding: 3px;
  gap: 3px;
}

.appearance-choice {
  position: relative;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  font: inherit;
}

.appearance-option {
  min-height: 2.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: var(--space-2) 0.25rem;
  box-sizing: border-box;
  border-radius: calc(var(--radius-md) - 3px);
  color: var(--text-secondary);
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1;
  text-align: center;
  transition:
    background-color 160ms ease,
    color 160ms ease,
    box-shadow 160ms ease;
}

.appearance-icon {
  flex: none;
  font-size: 1.15rem;
}

.appearance-choice:hover .appearance-option {
  background: var(--background-hover);
  color: var(--text-color);
}

.appearance-choice[data-state='checked'] .appearance-option {
  background: var(--background-light);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  color: var(--primary-color);
  font-weight: 750;
}

.appearance-choice[data-state='checked'] .appearance-option .appearance-icon {
  color: var(--primary-color);
}

.appearance-choice:focus-visible {
  outline: none;
}

.appearance-choice:focus-visible .appearance-option {
  position: relative;
  z-index: 1;
  outline: 2px solid var(--focus-ring);
  outline-offset: 1px;
}

@media (forced-colors: active) {
  .appearance-choice[data-state='checked'] .appearance-option {
    outline: 2px solid Highlight;
    outline-offset: -2px;
  }
}

.glyph-colors {
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--border-color);
}

.glyph-colors-header > div {
  min-width: min(100%, 12rem);
  flex: 1;
}

.glyph-colors-description {
  margin-top: var(--space-1);
}

.glyph-colors-reset {
  min-height: var(--control-height-compact);
  flex: none;
  padding-inline: var(--space-2);
  font-size: 0.75rem;
}

.glyph-color-theme {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--background-base);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.glyph-color-theme-header {
  color: var(--text-color);
  font-size: 0.8125rem;
}

.glyph-color-sample {
  min-width: 2.25rem;
  height: 1.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid var(--glyph-preview-border);
  border-radius: var(--radius-sm);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.05);
}

.glyph-color-sample::before {
  content: '';
  width: 0.45rem;
  height: 0.45rem;
  background: currentColor;
  box-shadow:
    0.45rem 0 currentColor,
    0 0.45rem currentColor;
}

.glyph-color-field {
  cursor: pointer;
}

.glyph-color-input {
  box-sizing: border-box;
  width: var(--control-height);
  height: var(--control-height);
  margin: 0;
  padding: 0.2rem;
  border: 1px solid var(--input-border);
  border-radius: var(--radius-sm);
  background: var(--input-background);
  cursor: pointer;
  transition:
    border-color 150ms ease,
    transform 150ms ease;
}

.glyph-color-input:hover {
  border-color: var(--border-hover);
  transform: scale(1.04);
}

.glyph-color-input::-webkit-color-swatch-wrapper {
  padding: 0;
}

.glyph-color-input::-webkit-color-swatch {
  border: 0;
  border-radius: calc(var(--radius-sm) - 2px);
}

.glyph-color-input::-moz-color-swatch {
  border: 0;
  border-radius: calc(var(--radius-sm) - 2px);
}

.glyph-color-value {
  color: var(--text-secondary);
  font-family: var(--monospace-font);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  background: color-mix(in srgb, var(--text-color) 5%, transparent);
  padding: 0.25rem 0.5rem;
  border-radius: var(--radius-sm);
  border: 1px solid color-mix(in srgb, var(--border-color) 60%, transparent);
}

@media (max-width: 719px) {
  .appearance-option {
    min-height: 3.25rem;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.775rem;
  }

  .appearance-icon {
    font-size: 1.25rem;
  }

  .glyph-color-themes {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
