<template>
  <svg
    aria-hidden="true"
    viewBox="0 0 40 40"
    fill="none"
    stroke="currentColor"
    stroke-width="1.65"
    stroke-linejoin="round"
  >
    <template v-if="name === 'GPT'">
      <path
        v-for="i in 6"
        :key="i"
        :transform="`rotate(${60 * i} 20 20)`"
        d="M12 18V11C12 1 26 0 29 9M12 11L26 19"
      />
    </template>
    <template v-else-if="name === 'Claude'">
      <path v-for="i in 12" :key="i" :transform="`rotate(${30 * i} 20 20)`" d="M20 19L18 3L21 6Z" />
    </template>
    <path
      v-else-if="name === 'Gemini'"
      fill="currentColor"
      d="M20 1Q22 18 39 20Q22 22 20 39Q18 22 1 20Q18 18 20 1"
    />
    <g v-else-if="name === 'DeepSeek'">
      <path
        fill="currentColor"
        d="M2 12Q8 6 17 16L25 23Q30 21 30 15Q27 11 31 7L34 11L39 10Q39 16 34 18Q33 30 24 32Q9 37 2 12Z"
      />
      <circle fill="#030919" stroke="none" cx="11" cy="17" r="2" />
    </g>
    <template v-else>
      <path
        v-for="i in 3"
        :key="i"
        :transform="`rotate(${120 * i} 20 20)`"
        d="M20 3L29 18H23L17 9L12 18H6L15 3Z"
      />
    </template>
  </svg>
</template>
<script setup lang="ts">
defineProps<{ name: string }>()
</script>
