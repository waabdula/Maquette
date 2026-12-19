<script setup>
defineProps({
  page: { type: Number, required: true },
  pages: { type: Number, required: true },
  label: { type: String, default: 'Pages' },
})

const to = (number) => ({ query: number > 1 ? { page: number } : {} })
const step = 'rounded-md border border-ink px-3 py-2 hover:bg-mist/60'
</script>

<template>
  <nav :aria-label="label" class="flex flex-wrap items-center justify-center gap-2 text-sm font-bold">
    <RouterLink v-if="page > 1" :to="to(page - 1)" rel="prev" :aria-current="null" :class="step">
      <i class="fa-solid fa-chevron-left mr-1 text-xs"></i>Previous
    </RouterLink>
    <RouterLink
      v-for="number in pages"
      :key="number"
      :to="to(number)"
      :aria-label="`Page ${number}`"
      :aria-current="number === page ? 'page' : undefined"
      class="min-w-10 rounded-md px-3 py-2 text-center"
      :class="number === page ? 'bg-ink text-white' : 'hover:bg-mist/60'"
    >
      {{ number }}
    </RouterLink>
    <RouterLink v-if="page < pages" :to="to(page + 1)" rel="next" :aria-current="null" :class="step">
      Next<i class="fa-solid fa-chevron-right ml-1 text-xs"></i>
    </RouterLink>
  </nav>
</template>
