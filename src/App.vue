<template>
  <ConfigProvider
    :locale="locale"
    :scroll-body="false"
    :translations="rekaTranslations"
  >
    <UniCucumber :hex-value="''" :width="16" />
    <NotificationCenter />
    <PwaStatus />
    <AppTooltip />
  </ConfigProvider>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { ConfigProvider, type Translations } from 'reka-ui'
import { useI18n } from 'vue-i18n'

import UniCucumber from './components/GlyphEditor.vue'
import NotificationCenter from './components/NotificationCenter.vue'
import PwaStatus from './components/PwaStatus.vue'
import AppTooltip from './components/AppTooltip.vue'

const { locale, t } = useI18n()

const rekaTranslations = computed<Partial<Translations>>(() => ({
  comboboxTrigger: t('reka.combobox_trigger'),
}))
</script>
