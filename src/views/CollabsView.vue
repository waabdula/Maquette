<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CollabCard from '@/components/collabs/CollabCard.vue'
import CollabTabs from '@/components/collabs/CollabTabs.vue'
import RequestModal from '@/components/collabs/RequestModal.vue'
import PageNav from '@/components/ui/PageNav.vue'
import TagChip from '@/components/ui/TagChip.vue'
import { ANY_LEVEL, ANY_STYLE, LEVELS, STYLES, collabTags, collabs } from '@/data/collabs'

const PER_PAGE = 5

const route = useRoute()
const router = useRouter()

const selected = ref(null)
const search = ref('')
const filter = ref('')

const style = ref(ANY_STYLE)
const level = ref(ANY_LEVEL)

const fits = (wanted, value, any) => wanted === any || value === any || value === wanted

const words = computed(() => search.value.toLowerCase().split(/\s+/).filter(Boolean))

function mentions({ title, body, author, lookingFor, tag }) {
  const text = [title, ...body, author, lookingFor, tag].join(' ').toLowerCase()
  return words.value.every((word) => text.includes(word))
}

const shown = computed(() =>
  collabs.filter(
    (collab) =>
      mentions(collab) &&
      (!filter.value || collab.tag === filter.value) &&
      fits(style.value, collab.style, ANY_STYLE) &&
      fits(level.value, collab.level, ANY_LEVEL),
  ),
)
const filtered = computed(
  () =>
    words.value.length ||
    filter.value ||
    style.value !== ANY_STYLE ||
    level.value !== ANY_LEVEL,
)

const pages = computed(() => Math.max(1, Math.ceil(shown.value.length / PER_PAGE)))
const page = computed(() =>
  Math.min(Math.max(1, Math.trunc(Number(route.query.page)) || 1), pages.value),
)
const onPage = computed(() =>
  shown.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE),
)

watch([search, filter, style, level], () => {
  if (route.query.page) router.replace({ name: 'collabs' })
})

function clearFilters() {
  search.value = ''
  filter.value = ''
  style.value = ANY_STYLE
  level.value = ANY_LEVEL
}
</script>

<template>
  <div class="mx-auto w-full max-w-3xl px-4 py-8 md:px-10">
    <CollabTabs class="mb-6" />
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold md:text-3xl">Collab board</h1>
        <p class="mt-2 text-clay">Online projects and art trades, run by the artists who post them.</p>
      </div>
      <RouterLink
        :to="{ name: 'new-collab' }"
        class="rounded-md bg-ink px-4 py-2 font-bold text-white hover:bg-ink/85"
      >
        <i class="fa-solid fa-plus mr-1"></i>Start a collab
      </RouterLink>
    </div>

    <form
      role="search"
      class="mt-6 flex items-center gap-3 rounded-2xl border border-clay/50 bg-white px-4 py-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-link"
      @submit.prevent
    >
      <i class="fa-solid fa-magnifying-glass text-clay" aria-hidden="true"></i>
      <input
        v-model="search"
        type="search"
        aria-label="Search collabs"
        autocomplete="off"
        placeholder="Search by title, artist or role"
        class="w-full min-w-0 bg-transparent outline-none placeholder:text-clay"
      />
    </form>

    <div class="mt-4 flex flex-wrap gap-3">
      <TagChip
        v-for="tag in collabTags"
        :key="tag"
        :label="tag"
        :active="filter === tag"
        @click="filter = filter === tag ? '' : tag"
      />
    </div>

    <div class="mt-4 mb-6 flex flex-wrap items-end gap-3 text-sm">
      <label for="filter-style" class="flex flex-col gap-1 text-clay">
        art style
        <select id="filter-style" v-model="style" class="rounded-md border border-ash bg-white px-3 py-2 text-ink">
          <option v-for="option in [ANY_STYLE, ...STYLES]" :key="option">{{ option }}</option>
        </select>
      </label>
      <label for="filter-level" class="flex flex-col gap-1 text-clay">
        skill level
        <select id="filter-level" v-model="level" class="rounded-md border border-ash bg-white px-3 py-2 text-ink">
          <option v-for="option in [ANY_LEVEL, ...LEVELS]" :key="option">{{ option }}</option>
        </select>
      </label>
      <p v-if="filtered" class="py-2 text-clay" role="status">
        {{ shown.length }} {{ shown.length === 1 ? 'collab fits' : 'collabs fit' }}
        <button type="button" class="ml-2 font-bold text-link underline" @click="clearFilters">
          Clear filters
        </button>
      </p>
    </div>

    <div class="flex flex-col gap-6">
      <CollabCard
        v-for="collab in onPage"
        :key="collab.id"
        :collab="collab"
        @request="selected = collab"
      />
      <p v-if="!shown.length" class="rounded-md border border-dashed border-ash p-8 text-center text-clay">
        Nothing fits yet. Try another search, style or level, or start your own collab.
      </p>
    </div>

    <PageNav v-if="pages > 1" :page="page" :pages="pages" label="Collab pages" class="mt-8" />

    <RequestModal v-if="selected" :collab="selected" @close="selected = null" />
  </div>
</template>
