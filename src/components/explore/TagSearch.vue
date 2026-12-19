<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { artists, tagCounts, tags } from '@/data/posts'
import { parseTerms } from '@/utils/search'

const route = useRoute()
const router = useRouter()

const query = ref('')
const open = ref(false)
const highlighted = ref(-1)
const input = ref(null)

const wide = window.matchMedia('(min-width: 768px)')
const isWide = ref(wide.matches)
const onResize = (event) => (isWide.value = event.matches)
wide.addEventListener('change', onResize)
onBeforeUnmount(() => wide.removeEventListener('change', onResize))

watch(
  () => route.fullPath,
  () => {
    query.value = route.name === 'explore' ? String(route.query.q ?? '') : ''
    open.value = false
  },
  { immediate: true },
)

const current = computed(() => {
  const words = query.value.toLowerCase().split(/\s+/)
  const word = words.pop()
  const prefix = word.startsWith('-') ? '-' : ''
  return { words, prefix, text: word.slice(prefix.length) }
})

const popular = computed(() => !current.value.text)

const suggestions = computed(() => {
  const { words, prefix, text } = current.value
  if (!text)
    return tags
      .filter((tag) => !words.includes(prefix + tag))
      .slice(0, 6)
      .map((tag) => ({ name: tag, count: tagCounts[tag], value: prefix + tag }))

  const options = text.startsWith('artist:')
    ? artists.map((artist) => ({ name: `artist:${artist}` }))
    : tags.map((tag) => ({ name: tag, count: tagCounts[tag] }))

  return options
    .filter(({ name }) => name.toLowerCase().includes(text) && !words.includes(prefix + name))
    .sort((a, b) => b.name.startsWith(text) - a.name.startsWith(text))
    .slice(0, 6)
    .map((option) => ({ ...option, value: prefix + option.name }))
})

const expanded = computed(() => open.value && suggestions.value.length > 0)

function onInput() {
  open.value = true
  highlighted.value = -1
}

function choose(option) {
  query.value = query.value.replace(/\S*$/, `${option.value} `)
  highlighted.value = -1
  input.value.focus()
}

function move(step) {
  open.value = true
  const total = suggestions.value.length
  if (!total) return
  highlighted.value =
    highlighted.value < 0 && step < 0 ? total - 1 : (highlighted.value + step + total) % total
}

function submit() {
  const option = expanded.value && suggestions.value[highlighted.value]
  if (option) return choose(option)
  open.value = false
  const q = parseTerms(query.value).join(' ')
  router.push({ name: 'explore', query: q ? { q } : {} })
}
</script>

<template>
  <form role="search" class="relative" @submit.prevent="submit">
    <div
      class="flex items-center gap-3 rounded-2xl border border-clay/50 bg-paper px-4 py-2 text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-link"
    >
      <button type="submit" aria-label="Search" class="text-clay hover:text-ink">
        <i class="fa-solid fa-magnifying-glass"></i>
      </button>
      <input
        ref="input"
        v-model="query"
        type="text"
        role="combobox"
        aria-label="Search art by tag"
        aria-autocomplete="list"
        aria-controls="tag-suggestions"
        :aria-expanded="expanded"
        :aria-activedescendant="expanded && highlighted >= 0 ? `tag-option-${highlighted}` : undefined"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
        :placeholder="isWide ? 'e.g. landscape rain' : 'e.g. rain'"
        class="w-full min-w-0 bg-transparent outline-none placeholder:text-clay"
        @input="onInput"
        @focus="open = true"
        @blur="open = false"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.esc="open = false"
      />
    </div>

    <ul
      v-show="expanded"
      id="tag-suggestions"
      role="listbox"
      :aria-label="popular ? 'Most used tags' : 'Tag suggestions'"
      class="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-lg border border-ash bg-bar py-1 shadow-lg"
    >
      <li v-if="popular" role="presentation" class="px-4 pt-1.5 pb-1 text-xs font-bold text-clay">
        <i class="fa-solid fa-fire mr-1"></i>Most used tags
      </li>
      <li
        v-for="(option, i) in suggestions"
        :id="`tag-option-${i}`"
        :key="option.value"
        role="option"
        :aria-selected="i === highlighted"
        class="flex cursor-pointer justify-between gap-3 px-4 py-1.5 text-link"
        :class="{ 'bg-mist': i === highlighted }"
        @mousedown.prevent="choose(option)"
        @mousemove="highlighted = i"
      >
        <span class="truncate">{{ option.value }}</span>
        <span v-if="option.count" class="text-clay">{{ option.count }}</span>
      </li>
    </ul>
  </form>
</template>
