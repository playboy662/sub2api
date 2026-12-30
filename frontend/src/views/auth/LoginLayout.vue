<template>
  <div class="login-shell dark">
    <header class="flex items-center justify-between gap-3">
      <div class="brand flex min-w-0 items-center">
        <img :src="logo" alt="" class="shrink-0 object-contain" />
        <span class="truncate">{{ appStore.siteName }}</span>
      </div>
      <label class="language relative flex shrink-0 items-center rounded focus-within:ring-2">
        <Icon name="globe" size="md" />
        {{ languageName(locale) }}
        <Icon name="chevronDown" size="sm" />
        <select
          class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          :aria-label="t('auth.loginLanguage')"
          :value="locale"
          @change="setLocale(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="item in availableLocales" :key="item.code" :value="item.code">
            {{ languageName(item.code) }}
          </option>
        </select>
      </label>
    </header>
    <section class="intro hidden lg:block">
      <div class="eyebrow">{{ t('auth.gatewayLabel') }}</div>
      <h1 v-if="subtitle">
        {{ subtitle }}
      </h1>
      <h1 v-else>
        {{ t('auth.relayHeadline') }}<br />
        <strong>{{ t('auth.relayTagline') }}</strong>
      </h1>
    </section>
    <main class="login-card">
      <slot />
      <div v-if="$slots.footer" class="join">
        <slot name="footer" />
      </div>
    </main>
    <footer>&copy; {{ new Date().getFullYear() }} {{ appStore.siteName }}</footer>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Icon from '@/components/icons/Icon.vue'
import { availableLocales, setLocale } from '@/i18n'
import { useAppStore } from '@/stores'
import { customSiteSubtitle, resolveSiteLogo } from '@/utils/branding'

const { t, locale } = useI18n()
const appStore = useAppStore()
const logo = computed(() => resolveSiteLogo(appStore.siteLogo))
const subtitle = computed(() => customSiteSubtitle(appStore.cachedPublicSettings?.site_subtitle))

function languageName(code: string) {
  return code === 'zh' ? '简体中文' : availableLocales.find(item => item.code === code)?.name
}
</script>

<style scoped>
.login-shell {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100svh;
  padding: 31px 16px 26px;
  background: #03091c url('./dawn-mobile.webp') center top / cover no-repeat;
  color: #f6faff;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'PingFang SC', 'Microsoft Yahei', sans-serif;
  -webkit-font-smoothing: antialiased;
}
header {
  margin: 0 7px 51px;
}
.brand {
  font-size: 22px;
  font-weight: 660;
  letter-spacing: -1.2px;
  gap: 7px;
}
.brand img { width: 32px; height: 36px; }
.language {
  gap: 6px;
  font-size: 13px;
  color: #f1f8ffe6;
  color-scheme: dark;
}
.language svg:first-child { width: 17px; }
.login-card {
  position: relative;
  isolation: isolate;
  width: min(100%, 452px);
  margin: auto;
  padding: 31px clamp(12px, 6.16vw, 24px) 29px;
  border-radius: 12px;
  background: #09162dd9;
  overflow-wrap: anywhere;
}
.join {
  text-align: center;
  margin-top: 26px;
  font-size: 14px;
  line-height: 20px;
}
footer {
  margin-top: 40px;
  text-align: center;
  color: #b8c5df;
  font-size: 12px;
  letter-spacing: .3px;
  overflow-wrap: anywhere;
}
@media (max-width: 350px) {
  header { margin-inline: 0; }
  .brand { font-size: 20px; gap: 5px; }
  .language { gap: 4px; }
}
@media (min-width: 768px) {
  .login-shell { background-image: url('./dawn-desktop.webp'); }
}
@media (min-width: 1024px) {
  .login-shell {
    padding: 49px 5.14vw 44px;
    background-position: center;
  }
  header { margin: 0 0 24px; }
  .brand { font-size: 28px; gap: 12px; line-height: 36px; }
  .brand img { width: 43px; }
  .language { font-size: 16px; gap: 10px; }
  .language svg:first-child { width: 20px; }
  .intro {
    position: absolute;
    top: max(100px, 27.89vh);
    left: 7.36vw;
    max-width: 42vw;
    overflow-wrap: anywhere;
    text-wrap: balance;
  }
  .eyebrow {
    display: flex;
    align-items: center;
    gap: 14px;
    letter-spacing: 3.8px;
    color: #9dbbef;
    font-size: 13px;
    line-height: 16px;
    font-weight: 520;
  }
  .eyebrow::before { content: ''; width: 32px; height: 1px; background: #a6c3f4; }
  h1 {
    margin-top: 21px;
    font-size: min(4.167vw, 6.67vh, 76px);
    line-height: 1.28;
    letter-spacing: -.037em;
    font-weight: 570;
  }
  strong {
    font-weight: inherit;
    background: linear-gradient(110deg, #fbfdff 2%, #ccdfff 55%, #81b7ff 90%);
    background-clip: text;
    color: transparent;
  }
  .login-card {
    margin-right: 3.75vw;
    padding: 42px 40px 36px;
  }
  .join { font-size: 15px; line-height: 21px; }
  footer { margin-top: 47px; text-align: left; font-size: 14px; line-height: 18px; }
}
@media (min-width: 1024px) and (max-height: 840px) {
  .login-shell { padding-block: 20px; }
  header { margin-bottom: 12px; }
  footer { margin-top: 30px; }
}
</style>
