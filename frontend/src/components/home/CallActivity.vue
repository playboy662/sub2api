<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useDocumentVisibility, usePreferredReducedMotion } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import ModelMark from './ModelMark.vue'

const props = defineProps<{ models: string[]; desktop: boolean }>()
const paused = defineModel<boolean>('paused', { required: true })
const { t } = useI18n()
const visibility = useDocumentVisibility()
const motion = usePreferredReducedMotion()
watch(
  motion,
  (value) => {
    if (value === 'reduce') paused.value = true
  },
  { immediate: true },
)

// This local window is the only source for both the chart and the feed.
let sequence = 0
function sample(tokens = 230 + Math.floor(Math.random() * 1190)) {
  const id = 100 + Math.floor(Math.random() * 900)
  return {
    sequence: sequence++,
    id,
    tokens,
    model: props.models[Math.floor(Math.random() * props.models.length)],
  }
}
const records = ref(
  [
    410, 612, 496, 878, 632, 690, 982, 1240, 834, 762, 514, 650, 1098, 864, 490, 726, 640, 1014, 887, 1193,
  ].map(sample),
)
const latest = computed(() => records.value.slice(-5).reverse())
const total = computed(() => records.value.reduce((sum, r) => sum + r.tokens, 0))
const points = computed(() => records.value.map((r) => 144 * (1 - r.tokens / 1500)))
const curve = computed(() => {
  const y = points.value
  let path = 'M0 ' + y[0]
  for (let i = 1; i < y.length; i++) {
    const x = i * 50
    if (props.desktop) {
      // Use neighboring samples for a smoother tangent on the taller desktop chart.
      const start = y[i - 1] + (y[i] - y[Math.max(0, i - 2)]) / 6
      const end = y[i] - (y[Math.min(i + 1, y.length - 1)] - y[i - 1]) / 6
      path += ` C${x - 33} ${start} ${x - 17} ${end} ${x} ${y[i]}`
    } else {
      path += ` C${x - 25} ${y[i - 1]} ${x - 25} ${y[i]} ${x} ${y[i]}`
    }
  }
  return path
})
const format = new Intl.NumberFormat('en-US').format
watch(
  [paused, visibility],
  ([stop, state], _, cleanup) => {
    if (stop || state === 'hidden') return
    const timer = window.setInterval(() => {
      records.value = [...records.value.slice(1), sample()]
    }, 3600)
    cleanup(() => window.clearInterval(timer))
  },
  { immediate: true },
)
</script>
<template>
  <div id="live">
    <div class="activity-heading">
      <small>{{ t('portal.activityLabel') }}</small>
      <h2>{{ t('portal.activity') }}</h2>
    </div>
    <div class="panel">
      <div class="tools">
        <span class="example">{{ t('portal.illustration') }}</span>
        <button id="toggle" @click="paused = !paused">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path :d="paused ? 'M4 2L13 8L4 14Z' : 'M5 3V13M11 3V13'" />
          </svg>
          {{ paused ? t('portal.resume') : t('portal.pause') }}
        </button>
      </div>
      <div class="activity-content">
        <div class="trend">
          <div class="stat">
            <div>
              {{ t('portal.total') }}
              <strong>{{ format(total) }}</strong>
            </div>
            <div>
              {{ t('portal.mean') }}
              <strong>{{ format(Math.round(total / records.length)) }}</strong>
            </div>
          </div>
          <div class="plot">
            <svg
              id="chart"
              role="img"
              :aria-label="t('portal.chart')"
              preserveAspectRatio="none"
              viewBox="0 0 950 144"
            >
              <defs>
                <linearGradient id="area" x2="0" y2="1">
                  <stop stop-color="#198aff" stop-opacity=".55" />
                  <stop offset="1" stop-color="#1953ff" stop-opacity=".02" />
                </linearGradient>
                <linearGradient id="stroke">
                  <stop stop-color="#696aff" />
                  <stop offset=".5" stop-color="#388aff" />
                  <stop offset="1" stop-color="#56efff" />
                </linearGradient>
              </defs>
              <path
                d="M0 0H950M0 48H950M0 96H950M0 144H950"
                stroke="#264067"
                stroke-width="1"
                stroke-dasharray="4 6"
              />
              <path :d="curve + ' V144 H0 Z'" fill="url(#area)" stroke="none" />
              <path
                id="curve"
                :d="curve"
                stroke="url(#stroke)"
                stroke-width="3"
                vector-effect="non-scaling-stroke"
              />
            </svg>
            <div class="scale">
              <span>1,500</span>
              <span>1,000</span>
              <span>500</span>
              <span>0</span>
            </div>
            <span
              id="dot"
              :data-value="format(latest[0].tokens)"
              :style="{ top: (points[points.length - 1] / 144) * 100 + '%' }"
            ></span>
          </div>
          <div class="axis">
            <span>{{ t('portal.older') }}</span>
            <span>{{ t('portal.chart') }}</span>
            <span>{{ t('portal.latest') }}</span>
          </div>
        </div>
        <div class="history">
          <div class="row caption">
            <span>{{ t('portal.user') }}</span>
            <span>{{ t('portal.model') }}</span>
            <span>Tokens</span>
          </div>
          <TransitionGroup id="feed" tag="div" name="call">
            <div v-for="r in latest" :key="r.sequence" class="row">
              <span>
                {{ t('portal.user') }} #{{ r.id }}
              </span>
              <span>
                <ModelMark :name="r.model" />
                {{ r.model }}
              </span>
              <span>{{ format(r.tokens) }}</span>
            </div>
          </TransitionGroup>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped>
svg {
  height: 1em;
  width: 1em;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.65;
  stroke-linecap: round;
  stroke-linejoin: round;
  vertical-align: middle;
}
strong {
  color: white;
  font-weight: 550;
}
small {
  font: 500 12px monospace;
  letter-spacing: 2px;
  color: #72b5ff;
}
h2 {
  font-size: 42px;
  margin: 14px 0 36px;
  letter-spacing: -1px;
  font-weight: 650;
  line-height: 1.3;
}
button {
  cursor: pointer;
  color: inherit;
  text-decoration: none;
  font: inherit;
  border: none;
  background: none;
  padding: 0;
}
#live {
  margin: auto;
  text-align: center;
  padding: 70px 0 84px;
  width: 92%;
  max-width: 1120px;
  position: relative;
  scroll-margin-top: 0;
  line-height: normal;
}
#live:before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: radial-gradient(ellipse 55% 50% at 50% 50%, #0c2c66, transparent);
}
.panel {
  text-align: left;
  margin-top: 34px;
  border-top: 1px solid #233854;
}
.tools,
.stat,
.axis,
#toggle,
.row > span {
  display: flex;
  align-items: center;
}
.tools {
  position: sticky;
  top: 0;
  z-index: 3;
  background: #050e20;
  padding: 14px 0;
  border-bottom: 1px solid #759aee29;
  font-size: 14px;
  gap: 14px;
  color: #a3b9da;
}
#toggle {
  margin-left: auto;
  border: 1px solid #688dc35e;
  color: white;
  border-radius: 8px;
  gap: 7px;
  padding: 7px 15px;
}
#toggle:hover {
  background: #183867;
}
.stat {
  gap: 80px;
  padding: 26px 0;
  color: #aec3e2;
  font-size: 14px;
}
.stat strong {
  display: block;
  font-size: 35px;
  margin-top: 5px;
  font-variant-numeric: tabular-nums;
}
.stat strong:after {
  content: 'Tokens';
  font-size: 14px;
  color: #97afcf;
  font-weight: 400;
  margin-left: 8px;
}
.plot {
  position: relative;
  margin: 8px 10px 0 52px;
  height: 144px;
}
#chart {
  width: 100%;
  height: 100%;
  overflow: visible;
}
.scale,
.axis,
.caption {
  color: #98aecf;
  font-size: 13px;
}
.scale {
  position: absolute;
  left: -52px;
  top: -8px;
  bottom: -8px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  text-align: right;
}
.axis {
  justify-content: space-between;
  margin: 16px 0 24px 52px;
}
#dot {
  position: absolute;
  right: -5px;
  width: 10px;
  height: 10px;
  border-radius: 100%;
  background: white;
  box-shadow:
    0 0 0 5px #44eaff3d,
    0 0 20px cyan;
  transform: translateY(-50%);
}
.row {
  display: grid;
  grid-template-columns: 38% 39% 23%;
  align-items: center;
  border-top: 1px solid #92b9ff1f;
  min-height: 58px;
  font-size: 15px;
  color: #dbe8fa;
}
.caption {
  font-size: 13px;
  color: #96adcf;
  min-height: 42px;
}
.row > span {
  gap: 11px;
}
.row > span:last-child {
  justify-content: flex-end;
  font-variant-numeric: tabular-nums;
}
.row svg {
  font-size: 23px;
}

.row:not(.caption) > span:last-child {
  color: #85e6ff;
}
#feed {
  overflow: clip;
  position: relative;
}
#feed .row:first-child {
  background: linear-gradient(90deg, transparent, #1469be22, transparent);
}
.call-leave-active {
  position: absolute;
  width: 100%;
}
@media (min-width: 601px) {
  h2,
  small {
    grid-column: 1/-1;
  }
  h2 {
    margin-bottom: 14px;
  }
}
@media (max-width: 600px) {
  #live {
    padding: 52px 0;
  }
  h2 {
    font-size: 29px;
    margin: 10px 0 22px;
  }
  .tools {
    font-size: 13px;
    padding-block: 12px;
  }
  .stat {
    justify-content: space-between;
    gap: 6px;
    font-size: 12px;
    padding: 20px 0;
  }
  .stat strong {
    font-size: 21px;
  }
  .stat strong:after {
    font-size: 11px;
    margin-left: 4px;
  }
  .plot {
    height: 110px;
    margin-left: 37px;
  }
  .scale {
    left: -37px;
  }
  .scale,
  .axis {
    font-size: 11px;
  }
  .axis {
    margin: 13px 0 17px 37px;
  }
  .row {
    grid-template-columns: 35% 43% 22%;
    font-size: 13px;
    min-height: 50px;
  }
  .row > span { gap: 5px; }
  .row svg { font-size: 17px; }
  .caption { min-height: 36px; font-size: 12px; }
}
@media (prefers-reduced-motion: no-preference) {
  .call-enter-active,
  .call-move {
    transition:
      transform 0.5s ease-out,
      opacity 0.5s;
  }
  .call-enter-from {
    opacity: 0;
    transform: translateY(-100%);
  }
  #chart path {
    transition: d 0.5s ease-out;
  }
  #dot {
    transition: top 0.5s ease-out;
  }
}

.activity-heading, .activity-content, .trend, .history {
  display: contents;
}
@media (min-width: 1080px) {
  #live {
    width: var(--page);
    max-width: none;
    display: grid;
    grid-template-columns: 1fr auto;
    row-gap: 30px;
    text-align: left;
    padding: 67px 0 88px;
  }
  #live:before {
    background: radial-gradient(ellipse 50% 50% at 50% 52%, #07265f7a, transparent);
  }
  .panel { display: contents; }
  .activity-heading, .trend { display: block; }
  small {
    font: 500 12px 'Helvetica Neue';
    letter-spacing: 2.4px;
    display: flex;
    align-items: center;
    gap: 12px;
    color: #79baff;
  }
  small:before {
    content: '';
    width: 27px;
    height: 2px;
    display: inline-block;
    background: #509aff;
  }
  h2 {
    font-size: clamp(32px, 2.55vw, 41px);
    line-height: 1.25;
    letter-spacing: -1px;
    margin: 14px 0 0;
    font-weight: 600;
  }
  .tools {
    align-self: end;
    justify-self: end;
    top: 8px;
    border: 0;
    background: #030919;
    gap: 23px;
    padding: 0 0 4px;
    font-size: 13px;
  }
  #toggle {
    padding: 8px 16px;
    border-color: #536d96;
    font-size: 14px;
  }
  .activity-content {
    grid-column: 1/-1;
    display: grid;
    grid-template-columns: 52% 48%;
    border-block: var(--rule);
    padding: 34px 0;
  }
  .trend, .history {
    padding: 0 clamp(23px, 2.55vw, 42px);
    min-width: 0;
  }
  .history {
    border-left: var(--rule);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .stat { gap: 0; padding: 0 0 42px; }
  .stat > div { width: 47%; }
  .stat strong {
    font-size: 37px;
    letter-spacing: -1px;
    line-height: 1.12;
    margin-top: 9px;
  }
  .stat strong:after {
    font-size: 13px;
    letter-spacing: 0;
    margin-left: 9px;
  }
  .plot { margin: 0 12px 0 45px; height: 182px; }
  .scale {
    font: 12px/16px 'Helvetica Neue';
    font-variant-numeric: tabular-nums;
    left: -45px;
  }
  .axis { margin: 18px 5px 0 45px; font-size: 12px; }
  .axis, .scale { color: #839cbe; }
  #dot { width: 9px; height: 9px; }
  #dot:after {
    white-space: nowrap;
    content: attr(data-value);
    position: absolute;
    right: -11px;
    bottom: 17px;
    padding: 4px 8px;
    font: 500 12px 'Helvetica Neue';
    border-radius: 6px;
    color: #aaf6ff;
    background: #0b3456;
  }
  .row { font-size: 14px; border-color: #aecbff1a; }
  .row > span { gap: 8px; }
  .row svg { font-size: 20px; }
  .caption {
    border-top: 0;
    color: #98aecf;
    font-size: 13px;
    min-height: 33px;
    align-items: flex-start;
  }
}
@media (min-width: 1080px) and (max-width: 1280px) {
  .trend,
  .history {
    padding-inline: 25px;
  }
  .row {
    font-size: 13px;
  }
  .row > span {
    gap: 6px;
  }
  .row svg {
    font-size: 18px;
  }
}
@media (min-width: 1080px) and (max-height: 820px) {
  #live {
    padding-top: 52px;
  }
}
</style>
