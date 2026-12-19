<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ArtTile from '@/components/explore/ArtTile.vue'
import TagChip from '@/components/ui/TagChip.vue'
import { posts, tags } from '@/data/posts'
import { parseTerms, searchPosts } from '@/utils/search'

const route = useRoute()
const router = useRouter()

const terms = computed(() => parseTerms(route.query.q))
const newest = computed(() => [...posts].sort((a, b) => new Date(b.uploaded) - new Date(a.uploaded)))
const results = computed(() => searchPosts(newest.value, terms.value))
const isLarge = (i) => [2, 3].includes(i % 6)

function setTerms(next) {
  router.push({ name: 'explore', query: next.length ? { q: next.join(' ') } : {} })
}
</script>

<template>
  <div class="mx-auto w-full max-w-7xl px-4 py-8 md:px-10">
    <h1 class="sr-only">Explore</h1>
    <div class="mb-4 flex min-h-8 flex-wrap gap-3">
      <template v-if="terms.length">
        <TagChip
          v-for="term in terms"
          :key="term"
          :label="term"
          active
          @click="setTerms(terms.filter((other) => other !== term))"
        />
      </template>
      <template v-else>
        <TagChip v-for="tag in tags.slice(0, 5)" :key="tag" :label="tag" @click="setTerms([tag])" />
      </template>
    </div>

    <div v-if="results.length" class="grid grid-flow-dense grid-cols-2 gap-3 md:grid-cols-4">
      <ArtTile
        v-for="(post, i) in results"
        :key="post.id"
        :post="post"
        :class="{ 'col-span-2 row-span-2': isLarge(i) }"
      />
    </div>
    <div v-else class="flex flex-col items-center gap-4 py-24 text-center">
      <p class="text-xl font-bold">No art matches this search.</p>
      <button type="button" class="text-link underline" @click="setTerms([])">Show all art</button>
    </div>
  </div>
</template>
