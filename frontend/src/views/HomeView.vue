<template>
  <!-- Custom Home Content: Full Page Mode -->
  <div v-if="hasHomeContent" class="min-h-screen">
    <!-- iframe mode -->
    <iframe
      v-if="isHomeContentUrl"
      :src="homeContent.trim()"
      class="h-screen w-full border-0"
      allowfullscreen
    ></iframe>
    <!-- HTML mode - SECURITY: homeContent is admin-only setting, XSS risk is acceptable -->
    <div v-else v-html="homeContent"></div>
  </div>

  <!-- Compact Home Page -->
  <div
    v-else-if="compactHomeEnabled"
    data-testid="compact-home"
    class="flex min-h-screen flex-col bg-gray-50 text-gray-900 dark:bg-dark-950 dark:text-white"
  >
    <header class="border-b border-gray-200 px-4 py-4 sm:px-6 dark:border-dark-800">
      <nav class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <img
            :src="siteLogo"
            alt="Logo"
            class="h-9 w-9 shrink-0 rounded-lg object-contain"
          />
          <span class="min-w-0 truncate text-base font-semibold">{{ siteName }}</span>
        </div>
        <div class="flex max-w-full shrink-0 flex-wrap items-center justify-end gap-2">
          <LocaleSwitcher />
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:text-dark-400 dark:hover:bg-dark-800"
            :title="t('home.viewDocs')"
          >
            <Icon name="book" size="md" />
          </a>
          <router-link
            v-if="showModelPlazaEntry"
            to="/model-plaza"
            class="flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-dark-400 dark:hover:bg-dark-800 dark:hover:text-white"
            :title="t('nav.modelPlaza')"
          >
            <Icon name="grid" size="md" />
            <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
          </router-link>
          <button
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:text-dark-400 dark:hover:bg-dark-800"
            :title="isDark ? t('home.switchToLight') : t('home.switchToDark')"
            @click="toggleTheme"
          >
            <Icon v-if="isDark" name="sun" size="md" />
            <Icon v-else name="moon" size="md" />
          </button>
          <router-link
            :to="isAuthenticated ? dashboardPath : '/login'"
            class="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
          >
            {{ isAuthenticated ? t('home.dashboard') : t('home.login') }}
          </router-link>
        </div>
      </nav>
    </header>

    <main class="flex min-w-0 flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <div class="min-w-0 max-w-2xl text-center">
        <img
          :src="siteLogo"
          alt="Logo"
          class="mx-auto mb-6 h-20 w-20 rounded-2xl object-contain"
        />
        <h1 class="[overflow-wrap:anywhere] text-3xl font-bold md:text-4xl">{{ siteName }}</h1>
        <p class="mt-4 whitespace-pre-wrap [overflow-wrap:anywhere] text-base text-gray-600 dark:text-dark-300">{{ siteSubtitle }}</p>
        <router-link
          :to="isAuthenticated ? dashboardPath : '/login'"
          class="mt-8 inline-flex min-h-10 items-center justify-center rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
        >
          {{ isAuthenticated ? t('home.goToDashboard') : t('home.login') }}
        </router-link>
      </div>
    </main>

    <footer class="min-w-0 border-t border-gray-200 px-4 py-5 text-center text-sm text-gray-500 [overflow-wrap:anywhere] sm:px-6 dark:border-dark-800 dark:text-dark-400">
      &copy; {{ currentYear }} {{ siteName }}
    </footer>
  </div>

  <div
    v-else
    id="home"
    class="portal"
    :class="{ paused }"
    @keydown.esc="menuOpen = false"
    @click="handlePortalClick"
  >
    <header>
      <div class="logo">
        <img :src="siteLogo" alt="" />
        <span class="truncate">{{ siteName }}</span>
      </div>
      <nav id="portal-links" :class="{ open: menuOpen }">
        <RouterLink v-if="showModelPlazaEntry" to="/model-plaza">{{ t('nav.modelPlaza') }}</RouterLink>
        <a v-else href="#models">{{ t('portal.explore') }}</a>
        <a href="#live">{{ t('portal.activityLink') }}</a>
        <a :href="docUrl || '#start'" :target="docUrl ? '_blank' : undefined" rel="noopener noreferrer">{{
          t('portal.docs')
        }}</a>
        <a href="#faq">{{ t('portal.faq') }}</a>
      </nav>
      <div class="controls">
        <LocaleSwitcher class="locale-control" />
        <RouterLink class="btn" :to="isAuthenticated ? dashboardPath : '/login'">{{
          isAuthenticated ? t('home.dashboard') : t('home.login')
        }}</RouterLink>
        <button
          class="menu"
          :aria-label="t('portal.menu')"
          aria-controls="portal-links"
          :aria-expanded="menuOpen"
          @click.stop="menuOpen = !menuOpen"
        >
          <Icon name="menu" />
        </button>
      </div>
    </header>
    <main>
      <div class="tag">{{ t('portal.gateway') }}</div>
      <h1>
        {{ t('portal.headline') }}<span class="comma">{{ t('portal.separator') }}</span
        ><br class="mobile" /><em>{{ t('portal.accent') }}</em>
      </h1>
      <p v-if="customSubtitle">{{ customSubtitle }}</p>
      <p v-else-if="desktop">{{ t('portal.desktopLead') }}</p>
      <p v-else>{{ t('portal.lead') }}<br class="mobile" />{{ t('portal.end') }}</p>
      <div class="actions">
        <RouterLink
          class="btn primary"
          :to="
            isAuthenticated
              ? dashboardPath
              : appStore.cachedPublicSettings?.registration_enabled
                ? '/register'
                : '/login'
          "
          >{{ isAuthenticated ? t('home.goToDashboard') : t('portal.begin') }}<Icon name="arrowRight"
        /></RouterLink>
        <a
          class="btn"
          :href="docUrl || '#start'"
          :target="docUrl ? '_blank' : undefined"
          rel="noopener noreferrer"
          ><Icon name="book" />{{ t('portal.docs') }}</a
        >
      </div>
    </main>
    <div id="models" class="list">
      <div class="tag">{{ t('portal.explore') }}</div>
      <div class="models">
        <div v-for="name in models" :key="name" class="model"><ModelMark :name="name" />{{ name }}</div>
      </div>
    </div>
    <a class="down" href="#live"
      >{{ desktop ? t('portal.desktopScroll') : t('portal.scroll') }}<svg viewBox="0 0 24 24"><path d="M5 5L12 12L19 5M5 12L12 19L19 12" /></svg
    ></a>
    <CallActivity v-model:paused="paused" :models="models" :desktop="desktop" />
    <section id="start">
      <div>
        <small>{{ t('portal.quickLabel') }}</small>
        <h2>{{ t('portal.quick', { name: siteName }) }}</h2>
        <article v-for="i in 3" :key="i">
          <b>0{{ i }}</b>
          <div>
            <strong>{{ t(`portal.step${i}`) }}</strong>
            <p>{{ t(`portal.detail${i}`) }}</p>
          </div>
        </article>
      </div>
      <aside>
        <div>
          <small>&lt;/&gt;</small> Python <span v-if="desktop" class="filename">example.py</span>
          <button id="copy" :aria-label="t('common.copy')" @click="copyToClipboard(example)">
            <Icon :name="copied ? 'check' : 'copy'" />
          </button>
        </div>
        <pre><code><span v-for="(part, index) in exampleParts" :key="index" :class="part.kind">{{ part.text }}</span></code></pre>
      </aside>
    </section>
    <div id="faq">
      <div class="faq-heading">
        <small>FAQ</small>
        <h2>{{ t('portal.faq') }}</h2>
        <a v-if="desktop" href="#start">{{ t('portal.example') }} ↗</a>
      </div>
      <div class="questions">
        <details v-for="i in 4" :key="i" :open="i === 1">
          <summary>{{ t(`portal.question${i}`) }}</summary>
          <p>{{ t(`portal.answer${i}`) }}</p>
        </details>
      </div>
    </div>
    <footer>
      <span>© {{ currentYear }} {{ siteName }}</span>
      <span class="footer-links">
        <a :href="docUrl || '#start'" :target="docUrl ? '_blank' : undefined" rel="noopener noreferrer">{{ t('portal.docs') }}</a>
        <a href="#faq">{{ t('portal.faq') }}</a>
        <a href="#home">{{ t('portal.top') }} ↑</a>
      </span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import CallActivity from '@/components/home/CallActivity.vue'
import ModelMark from '@/components/home/ModelMark.vue'
import { useClipboard } from '@/composables/useClipboard'
import { useI18n } from 'vue-i18n'
import { useAuthStore, useAppStore } from '@/stores'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import Icon from '@/components/icons/Icon.vue'
import { customSiteSubtitle, resolveSiteLogo, resolveSiteName } from '@/utils/branding'
import { sanitizeUrl } from '@/utils/url'
import { FeatureFlags, isFeatureFlagEnabled } from '@/utils/featureFlags'

const { t } = useI18n()

const authStore = useAuthStore()
const appStore = useAppStore()

// Site settings - directly from appStore (already initialized from injected config)
const siteName = computed(() => resolveSiteName(appStore.cachedPublicSettings?.site_name || appStore.siteName))
const siteLogo = computed(() => resolveSiteLogo(appStore.cachedPublicSettings?.site_logo || appStore.siteLogo))
const customSubtitle = computed(() => customSiteSubtitle(appStore.cachedPublicSettings?.site_subtitle))
const siteSubtitle = computed(() => customSubtitle.value || t('home.heroSubtitle'))
const docUrl = computed(() => sanitizeUrl(appStore.cachedPublicSettings?.doc_url || appStore.docUrl || ''))
const homeContent = computed(() => appStore.cachedPublicSettings?.home_content || '')
const hasHomeContent = computed(() => homeContent.value.trim().length > 0)
const compactHomeEnabled = computed(() => appStore.cachedPublicSettings?.compact_home_enabled === true)
const modelPlazaEnabled = computed(() => isFeatureFlagEnabled(FeatureFlags.modelPlaza))

// Check if homeContent is a URL (for iframe display)
const isHomeContentUrl = computed(() => {
  const content = homeContent.value.trim()
  return content.startsWith('http://') || content.startsWith('https://')
})

// Theme
const isDark = ref(document.documentElement.classList.contains('dark'))

const models = ['GPT', 'Claude', 'Gemini', 'DeepSeek', 'Qwen']
const desktop = useMediaQuery('(min-width: 1080px)')
const menuOpen = ref(false)
const paused = ref(false)

// Native hash navigation triggers the router's global scroll-to-top behavior.
function handlePortalClick(event: MouseEvent) {
  menuOpen.value = false
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null
  if (!link) return
  const target = document.getElementById(link.hash.slice(1))
  if (!target) return
  event.preventDefault()
  target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

const { copied, copyToClipboard } = useClipboard()
const example = `from openai import OpenAI
from os import environ as env

client = OpenAI(
    api_key=env["RELAY_API_KEY"],
    base_url=env["RELAY_BASE_URL"],
)

chat = client.chat.completions
reply = chat.create(
    model=env["RELAY_MODEL"],
    messages=[{
        "role": "user",
        "content": "Hello",
    }],
)
print(reply.choices[0].message.content)`
const exampleParts = example.split(/("[^"]*"|\bimport\b|\bfrom\b)/).map((text) => ({
  text,
  kind: text.startsWith('"') ? 'literal' : text === 'from' || text === 'import' ? 'keyword' : undefined,
}))

// Auth state
const isAuthenticated = computed(() => authStore.isAuthenticated)
const modelPlazaRequiresAuth = computed(
  () => appStore.cachedPublicSettings?.model_plaza_require_auth === true,
)
const showModelPlazaEntry = computed(
  () => modelPlazaEnabled.value && (isAuthenticated.value || !modelPlazaRequiresAuth.value),
)
const isAdmin = computed(() => authStore.isAdmin)
const dashboardPath = computed(() => (isAdmin.value ? '/admin/dashboard' : '/dashboard'))
// Current year for footer
const currentYear = computed(() => new Date().getFullYear())

// Toggle theme
function toggleTheme() {
  isDark.value = !isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
}

// Initialize theme
function initTheme() {
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    isDark.value = true
    document.documentElement.classList.add('dark')
  }
}

onMounted(() => {
  initTheme()

  // Check auth state
  authStore.checkAuth()

  // Ensure public settings are loaded (will use cache if already loaded from injected config)
  if (!appStore.publicSettingsLoaded) {
    appStore.fetchPublicSettings()
  }
})
</script>
<style scoped>
.footer-links { display:flex; flex-wrap:wrap; justify-content:center; gap:20px }

.portal {
  margin: 0;
  isolation: isolate;
  color: #f6faff;
  font-family: 'Helvetica Neue', 'PingFang SC', sans-serif;
  -webkit-font-smoothing: antialiased;
  overflow-wrap: anywhere;
  position: relative;
  line-height: normal;
  background: #030919 url('@/assets/orbit.webp') no-repeat center top / 100% 752px;
}
.portal header,
.portal footer,
.portal section {
  max-width: 1200px;
  margin: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.portal header {
  height: 86px;
}
.portal svg {
  height: 1em;
  width: 1em;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.65;
  stroke-linecap: round;
  stroke-linejoin: round;
  vertical-align: middle;
}
.portal .logo,
.portal .btn,
.portal .actions,
.portal nav,
.portal .models,
.portal .model,
.portal .tag {
  display: flex;
  align-items: center;
}
.portal .logo {
  font-size: 25px;
  font-weight: 650;
  letter-spacing: -0.9px;
  gap: 10px;
  min-width: 0;
  max-width: min(26%, calc(50% - 218px));
}

.portal nav {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  color: #bbcae4;
  font-size: 15px;
  white-space: nowrap;
  gap: 32px;
  z-index: 4;
}
.portal strong {
  color: white;
  font-weight: 550;
}
.portal .btn {
  border: 1px solid #b9dcff45;
  border-radius: 30px;
  padding: 0 24px;
  height: 44px;
  font-size: 15px;
  gap: 10px;
  justify-content: center;
  background: #10203a;
  white-space: nowrap;
}
.portal .menu {
  display: none;
}
.portal main {
  text-align: center;
  padding-top: 66px;
  min-height: 666px;
  height: auto;
  padding-inline: 12px;
}
.portal .tag {
  font: 500 12px 'Helvetica Neue';
  letter-spacing: 3px;
  color: #9dcaff;
  justify-content: center;
  gap: 13px;
}
.portal .tag:before,
.portal .tag:after {
  content: '';
  width: 46px;
  height: 1px;
  background: linear-gradient(90deg, transparent, #71b4ff);
}
.portal .tag:after {
  transform: rotate(180deg);
}
.portal h1 {
  font-size: 76px;
  letter-spacing: -3px;
  line-height: 1.21;
  margin: 20px 0 18px;
  font-weight: 650;
}
.portal em {
  font-style: normal;
  background: linear-gradient(110deg, #ebf7ff, #81dfff 44%, #6b94ff 96%);
  background-clip: text;
  color: transparent;
}
.portal p {
  font-size: 18px;
  color: #b4c6e3;
  letter-spacing: 0.4px;
  margin: 0;
  line-height: 1.8;
}
.portal .actions {
  justify-content: center;
  gap: 16px;
  margin-top: 32px;
  flex-wrap: wrap;
}
.portal .actions .btn {
  height: 52px;
  font-size: 16px;
  padding: 0 29px;
  font-weight: 500;
  gap: 12px;
}
.portal .btn svg {
  font-size: 19px;
}
.portal .primary {
  background: #2462e8;
  box-shadow: none;
}
.portal .models {
  justify-content: space-between;
  max-width: 1100px;
  margin: 31px auto 0;
}
.portal .model {
  font-size: 26px;
  letter-spacing: -0.8px;
  font-weight: 550;
  gap: 10px;
  color: #dce7fc;
}
.portal .model svg {
  font-size: 35px;
}
.portal .model:nth-child(2) {
  font: 600 30px Georgia;
}
.portal .model:nth-child(3) {
  font-weight: 450;
}
.portal .model:last-child {
  font-size: 28px;
}
.portal .list {
  text-align: center;
  padding-top: 10px;
  height: auto;
}
.portal .list .tag {
  font: 14px 'PingFang SC';
  letter-spacing: 2px;
  color: #a9bcdc;
}
.portal section {
  padding: 94px 28px 103px;
  border-top: 1px solid #86aaff24;
  position: relative;
}
.portal section:before {
  content: '';
  position: absolute;
  background: radial-gradient(ellipse at 70% 50%, #0c2760, transparent 58%);
  z-index: -1;
  inset: 0;
}
.portal small {
  font: 500 12px monospace;
  letter-spacing: 2px;
  color: #72b5ff;
}
.portal h2 {
  font-size: 42px;
  margin: 14px 0 36px;
  letter-spacing: -1px;
  line-height: 1.3;
}
.portal article {
  display: grid;
  grid-template-columns: 48px auto;
  margin-top: 26px;
}
.portal b {
  font: 14px monospace;
  color: #74b7ff;
  line-height: 26px;
}
.portal article strong {
  font-size: 18px;
}
.portal article p {
  font-size: 15px;
  color: #97accd;
  margin-top: 5px;
}
.portal aside {
  width: 580px;
  background: #08152a;
  border: 1px solid #48679980;
  border-radius: 19px;
  overflow: hidden;
  max-width: 100%;
}
.portal aside div {
  padding: 19px 25px;
  font: 14px monospace;
  color: #c6d7f5;
  border-bottom: 1px solid #ffffff1a;
  display: flex;
  align-items: center;
  gap: 9px;
}
.portal aside svg {
  margin-left: auto;
  font-size: 18px;
}
.portal pre {
  font:
    15px/1.85 Menlo,
    monospace;
  padding: 10px 27px 18px;
  color: #dae6ff;
  white-space: pre-wrap;
  margin: 12px 0;
}
.portal footer {
  border-top: 1px solid #ffffff20;
  height: 110px;
  color: #9bacce;
  font-size: 14px;
  gap: 18px;
}
.portal .mobile {
  display: none;
}
.portal a,
.portal button {
  cursor: pointer;
  color: inherit;
  text-decoration: none;
  font: inherit;
}
.portal button {
  border: none;
  background: none;
  padding: 0;
}
.portal a:hover,
.portal button:hover {
  color: #8edfff;
}
.portal .btn:hover {
  color: white;
  border-color: #9dc6ff;
}
.portal header,
.portal section,
.portal footer,
.portal .models {
  width: 92%;
}
.portal section,
.portal aside,
.portal #faq {
  scroll-margin-top: 24px;
}
.portal #copy {
  margin-left: auto;
  font-size: 16px;
}
.portal main:after {
  content: '';
  position: absolute;
  top: 578px;
  left: 50%;
  width: min(68%, 850px);
  height: 3px;
  background: linear-gradient(90deg, transparent, #63dbff, white, #63dbff, transparent);
  box-shadow: 0 0 24px #428bff66;
  transform: translateX(-50%);
  animation: flash 4s ease-in-out infinite;
  pointer-events: none;
  transform-origin: left center;
}
@keyframes flash {
  0%,
  100% {
    opacity: 0.1;
    scale: 0.55 1;
  }
  50% {
    opacity: 0.85;
    scale: 1 1;
  }
}
.portal .down {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  color: #98caff;
  margin: 36px auto 0;
  width: fit-content;
  padding: 9px 18px;
  border: 1px solid #6dbaff42;
  border-radius: 30px;
  background: #0c1d37;
}
.portal .down svg {
  animation: float 2s infinite;
  font-size: 18px;
}
@keyframes float {
  50% {
    transform: translateY(3px);
  }
}
.portal #faq {
  margin: auto;
  text-align: center;
  padding: 70px 0 84px;
  width: 92%;
  max-width: 860px;
  border-top: 1px solid #7499ce38;
}
.portal details {
  text-align: left;
  border-bottom: 1px solid #7394c53b;
}
.portal summary {
  cursor: pointer;
  padding: 24px 0;
  font-size: 18px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  list-style: none;
}
.portal summary::-webkit-details-marker {
  display: none;
}
.portal summary:after {
  content: '+';
  color: #88bdff;
}
.portal details[open] summary:after {
  content: '−';
}
.portal details p {
  font-size: 15px;
  padding: 0 22px 24px 0;
}
.portal.paused main:after,
.portal.paused .down svg {
  animation-play-state: paused;
}
.portal .logo img {
  height: 37px;
  width: 37px;
  object-fit: contain;
  flex-shrink: 0;
}
.controls {
  display: flex;
  align-items: center;
  gap: 12px;
}
.locale-control :deep(button[title]) {
  color: #d1e3ff;
  background: transparent;
}
.portal h1,
.portal h2 {
  font-weight: 650;
}
.portal main p {
  max-width: 850px;
  margin: auto;
}
@media (max-width: 950px) {
  .portal nav {
    display: none;
  }
  .portal header {
    width: 100%;
    padding: 0 5%;
  }
  .portal header .btn {
    margin-left: auto;
  }
  .portal .menu {
    display: block;
    font-size: 24px;
    margin-left: 4px;
  }
  .portal nav.open {
    display: grid;
    gap: 0;
    position: absolute;
    top: 68px;
    background: #091930;
    border: 1px solid #375278;
    width: 92%;
    padding: 6px 18px;
    border-radius: 16px;
    z-index: 4;
  }
  .portal nav a {
    padding: 13px 0;
  }
  .portal h1 {
    font-size: min(7.7vw, 66px);
  }
  .portal .models {
    flex-wrap: wrap;
    justify-content: center;
    gap: 24px;
  }
  .portal .model,
  .portal .model:last-child,
  .portal .model:nth-child(2) {
    font-size: 21px;
  }
  .portal .logo {
    max-width: 46%;
  }
  .controls {
    gap: 6px;
  }
}
@media (max-width: 600px) {
  .portal header {
    padding: 0 21px;
    height: 72px;
    gap: 4px;
    padding-inline: 4%;
  }
  .portal .logo {
    font-size: 21px;
    gap: 7px;
    max-width: none;
    flex: 1;
  }

  .portal nav {
    display: none;
  }
  .portal header .btn {
    margin-left: auto;
    height: 34px;
    font-size: 13px;
    padding: 0 17px;
  }
  .portal .menu {
    display: block;
    font-size: 23px;
    margin-left: 17px;
  }
  .portal .mobile {
    display: block;
  }
  .portal main {
    min-height: 588px;
    padding-top: 60px;
  }
  .portal h1 {
    letter-spacing: -1.5px;
    margin: 19px 0 18px;
    line-height: 1.23;
    font-size: min(12vw, 47px);
  }
  .portal .comma {
    display: none;
  }
  .portal .tag {
    font-size: 10px;
    letter-spacing: 2px;
  }
  .portal p {
    font-size: 15px;
    line-height: 1.75;
  }
  .portal .actions {
    margin-top: 27px;
    gap: 12px;
  }
  .portal .actions .btn {
    font-size: 14px;
    height: 45px;
    padding: 0 19px;
    gap: 8px;
    padding-inline: 13px;
  }
  .portal .actions svg {
    font-size: 17px;
  }
  .portal .models {
    flex-wrap: wrap;
    justify-content: center;
    margin: 22px auto;
    gap: 18px;
  }
  .portal .model,
  .portal .model:last-child {
    font-size: 18px;
    gap: 5px;
  }
  .portal .model:nth-child(2) {
    font-size: 20px;
  }
  .portal .model svg {
    font-size: 24px;
  }
  .portal .list .tag {
    font-size: 13px;
  }
  .portal main:after {
    top: 548px;
  }
  .portal .model,
  .portal .model:last-child,
  .portal .model:nth-child(2) {
    font-size: 17px;
  }
  .portal .down {
    margin-top: 18px;
    font-size: 13px;
  }
  .portal section,
  .portal footer {
    display: block;
    text-align: center;
  }
  .portal section,
  .portal #faq {
    padding: 52px 0;
  }
  .portal section {
    padding-inline: 6px;
  }
  .portal article {
    text-align: left;
    grid-template-columns: 34px auto;
  }
  .portal article p {
    font-size: 14px;
  }
  .portal aside {
    margin-top: 28px;
    text-align: left;
  }
  .portal pre {
    font-size: 12px;
    padding: 6px 14px;
  }
  .portal footer {
    display: grid;
    gap: 18px;
    justify-content: center;
    height: auto;
    padding: 30px 0;
  }
  .portal h2 {
    font-size: 29px;
    margin: 10px 0 22px;
  }
  .portal summary {
    font-size: 16px;
  }
  .portal details p {
    font-size: 14px;
    padding-right: 0;
  }
  .portal {
    background-image: url('@/assets/orbit-mobile.webp');
    background-size: 100% 660px;
  }

  .portal .logo img {
    width: 30px;
    height: 30px;
  }
  .footer-links { gap:10px }

}
@media (max-width: 375px) {
  .portal .menu { margin-left: 0; }
  .portal header .btn { padding-inline: 10px; }
  .portal .logo { font-size: 19px; gap: 5px; }
  .portal .logo img { width: 26px; }
  .locale-control :deep(button[title]) { padding-inline: 4px; }
  .portal pre { padding-inline: 9px; font-size: clamp(10.5px, 3.25vw, 12px); }
}
@media (min-width: 601px) and (max-width: 1079px) {
  .portal section {
    display: block;
    padding: 65px 0 62px;
    text-align: center;
  }
  .portal section > div {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }
  .portal h2,
  .portal small {
    grid-column: 1/-1;
  }
  .portal h2 {
    margin-bottom: 14px;
  }
  .portal article {
    display: block;
    position: relative;
  }
  .portal article b {
    display: block;
    border-radius: 50%;
    border: 1px solid #4876bf;
    width: 40px;
    line-height: 38px;
    margin: 0 auto 15px;
    background: #0b2046;
  }
  .portal article + article:before {
    content: '';
    position: absolute;
    top: 20px;
    left: -38%;
    width: 76%;
    height: 1px;
    background: linear-gradient(90deg, #25487c, #5099f4, #25487c);
  }
  .portal aside {
    margin: 38px auto 0;
    width: 860px;
    text-align: left;
  }
  .portal pre {
    font-size: 14px;
    line-height: 1.65;
  }
  .portal aside div {
    padding: 14px 25px;
  }
  .portal section:before {
    background: radial-gradient(ellipse at 50% 50%, #0c2555, transparent 65%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .portal main:after,
  .portal .down svg {
    animation: none !important;
  }

}
@media (min-width: 951px) and (max-width: 1079px) and (max-height: 920px) {
  .portal main {
    min-height: 524px;
    padding-top: 22px;
  }
  .portal main:after {
    top: 469px;
  }
  .portal h1 {
    font-size: 66px;
    margin: 14px 0;
  }
  .portal main .actions {
    margin-top: 22px;
  }
  .portal .models {
    margin-top: 19px;
  }
  .portal .down {
    margin-top: 21px;
  }
  .portal {
    background-size: 100% 610px;
  }
}

.faq-heading,
.questions {
  display: contents;
}
@media (min-width: 1080px) {
  .portal {
    --page: min(84%, 1240px);
    --rule: 1px solid #8bb6f42b;
    background-size: 100% 651px;
  }
  .portal header,
  .portal footer,
  .portal #start,
  .portal #faq {
    width: var(--page);
    max-width: none;
  }
  .portal .faq-heading,
  .portal .questions {
    display: block;
  }
  .portal .faq-heading a {
    font-size: 15px;
    color: #82bcff;
  }
  .portal .filename {
    font-size: 12px;
    color: #7493ba;
    margin-left: 10px;
  }
  .portal #start > div {
    padding-right: 32px;
  }
  .portal aside {
    min-width: 0;
  }
  .portal header {
    height: 82px;
  }
  .portal header .btn {
    height: 38px;
    padding-inline: 24px;
  }
  .portal nav {
    gap: 42px;
  }
  .portal main {
    min-height: 570px;
    padding-top: 49px;
  }
  .portal main:after {
    top: 502px;
  }
  .portal h1 {
    font-size: clamp(62px, 4.94vw, 79px);
    margin: 16px 0 13px;
    letter-spacing: -2px;
  }
  .portal main p {
    font-size: 18px;
    color: #b7cbe9;
  }
  .portal .actions {
    margin-top: 25px;
  }
  .portal .actions .btn {
    height: 48px;
    padding-inline: 26px;
  }
  .portal .list {
    padding: 0;
    width: var(--page);
    margin: auto;
  }
  .portal .list .tag {
    display: none;
  }
  .portal .models {
    margin: 21px auto 0;
    max-width: 970px;
    width: 89%;
  }
  .portal .model,
  .portal .model:last-child {
    font-size: 24px;
  }
  .portal .model:nth-child(2) {
    font-size: 27px;
  }
  .portal .model svg {
    font-size: 33px;
  }
  .portal .down {
    margin: 30px auto 0;
    padding: 6px 12px;
    font-size: 13px;
    gap: 9px;
    letter-spacing: 1px;
    background: none;
    border: none;
    color: #a2b8d9;
  }
  .portal .down svg {
    color: #77c6ff;
  }
  .portal small {
    font: 500 12px 'Helvetica Neue';
    letter-spacing: 2.4px;
    display: flex;
    align-items: center;
    gap: 12px;
    color: #79baff;
  }
  .portal small:before {
    content: '';
    width: 27px;
    height: 2px;
    display: inline-block;
    background: linear-gradient(90deg, #2865ff, #6eeaff);
    box-shadow: 0 0 14px #359aff66;
  }
  .portal h2 {
    font-size: clamp(32px, 2.55vw, 41px);
    line-height: 1.25;
    letter-spacing: -1px;
    margin: 14px 0 0;
    font-weight: 600;
  }
  .portal #start {
    display: grid;
    grid-template-columns: 41% 59%;
    text-align: left;
    padding: 90px 0;
    border-top: var(--rule);
  }
  .portal #start:before {
    background: radial-gradient(ellipse at 73% 55%, #0c245188, transparent 60%);
    inset: 0;
  }
  .portal #start > div {
    display: block;
  }
  .portal #start h2 {
    margin-bottom: 38px;
  }
  .portal article {
    position: relative;
    display: grid;
    grid-template-columns: 56px 1fr;
    margin-top: 31px;
    align-items: start;
  }
  .portal article b {
    border-radius: 12px;
    margin: 0;
    width: 38px;
    height: 38px;
    line-height: 36px;
    text-align: center;
    color: #86caff;
    background: linear-gradient(140deg, #0f2a53, #091935);
    border: 1px solid #284778;
  }
  .portal article + article:before {
    content: '';
    position: absolute;
    left: 18px;
    top: -39px;
    width: 1px;
    height: 31px;
    background: linear-gradient(180deg, #284c81, #3a90ff);
  }
  .portal article strong {
    font-size: 17px;
    line-height: 1.4;
  }
  .portal article p {
    font-size: 14px;
    margin-top: 6px;
  }
  .portal aside {
    margin: 0;
    width: 100%;
    border-radius: 17px;
    background: #08152a;
    border-color: #2a4164;
  }
  .portal aside div {
    font: 500 14px 'Helvetica Neue';
    padding: 15px 27px;
    color: #cfdef5;
    gap: 11px;
  }
  .portal aside small {
    font: 15px Menlo;
    letter-spacing: 0;
  }
  .portal aside small:before {
    display: none;
  }
  .portal pre {
    padding: 8px 28px 12px;
    font:
      14px/1.46 Menlo,
      monospace;
    color: #cbdbf7;
  }
  .portal .keyword {
    color: #ba9bff;
  }
  .portal .literal {
    color: #7cd8db;
  }
  .portal #faq {
    display: grid;
    grid-template-columns: 36% 64%;
    text-align: left;
    padding: 77px 0 95px;
    border-top: var(--rule);
  }
  .portal #faq h2 {
    margin-bottom: 28px;
  }
  .portal details:first-child summary {
    padding-top: 3px;
  }
  .portal summary {
    font-size: 17px;
    padding: 22px 0;
  }
  .portal details p {
    color: #a0b5d2;
    line-height: 1.9;
    max-width: 685px;
    padding-right: 34px;
  }
  .portal details[open] summary {
    color: #c7e1ff;
  }
  .portal footer {
    height: 100px;
  }
}
@media (min-width: 1080px) and (max-width: 1280px) {
  .portal {
    --page: 89%;
  }
  .portal pre {
    font-size: 13px;
  }
}
@media (min-width: 1080px) and (max-height: 820px) {
  .portal {
    background-size: 100% 554px;
  }
  .portal header {
    height: 70px;
  }
  .portal main {
    min-height: 484px;
    padding-top: 30px;
  }
  .portal main:after {
    top: 426px;
  }
  .portal h1 {
    font-size: 61px;
    margin: 13px 0 12px;
  }
  .portal main p {
    font-size: 17px;
  }
  .portal .actions {
    margin-top: 21px;
  }
  .portal .actions .btn {
    height: 46px;
  }
  .portal .models {
    margin-top: 22px;
    max-width: 880px;
  }
  .portal .down {
    margin-top: 20px;
  }
}
</style>
