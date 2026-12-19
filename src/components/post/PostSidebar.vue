<script setup>
import { computed, ref, watch } from 'vue'
import { tagCounts } from '@/data/posts'

const props = defineProps({
  post: { type: Object, required: true },
  upvotes: { type: Number, required: true },
})

const format = (options) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: props.post.timeZone, ...options }).format(
    new Date(props.post.uploaded),
  )

const offset = () => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: props.post.timeZone,
    timeZoneName: 'shortOffset',
  }).formatToParts(new Date(props.post.uploaded))
  const name = parts.find(({ type }) => type === 'timeZoneName').value
  return name === 'GMT' ? 'GMT +0' : name.replace('GMT', 'GMT ')
}

const showOffset = ref(false)
watch(() => props.post.id, () => (showOffset.value = false))

const time = computed(() => format({ hour: '2-digit', minute: '2-digit' }))

const metadata = computed(() => [
  ['upvotes', props.upvotes],
  ['size', props.post.size],
  ['upload date', format({ day: 'numeric', month: 'short', year: 'numeric' })],
])
</script>

<template>
  <aside class="grid grid-cols-2 gap-8 text-sm lg:flex lg:flex-col lg:gap-12">
    <section>
      <h2 class="text-xl font-bold text-clay">Tags</h2>
      <ul class="mt-4 flex flex-col gap-2">
        <li v-for="tag in post.tags" :key="tag">
          <RouterLink
            :to="{ name: 'explore', query: { q: tag } }"
            class="text-link underline hover:text-ink"
          >
            {{ tag }} ({{ tagCounts[tag] }})
          </RouterLink>
        </li>
      </ul>
    </section>

    <section>
      <h2 class="text-xl font-bold text-clay">Metadata</h2>
      <dl class="mt-4 flex flex-col gap-4">
        <div>
          <dt class="text-clay">artist:</dt>
          <dd>
            <RouterLink
              :to="{ name: 'portfolio', params: { name: post.artist } }"
              class="text-link underline hover:text-ink"
              >{{ post.artist }}</RouterLink
            >
          </dd>
        </div>
        <div v-for="[label, value] in metadata" :key="label">
          <dt class="text-clay">{{ label }}:</dt>
          <dd>{{ value }}</dd>
        </div>
        <div>
          <dt class="text-clay">upload time:</dt>
          <dd>
            <button
              type="button"
              class="group cursor-help underline decoration-clay/60 decoration-dotted underline-offset-4"
              :aria-label="`${time} ${offset()}`"
              :aria-pressed="showOffset"
              @click="showOffset = !showOffset"
            >
              {{ time }}
              <span
                class="text-clay"
                :class="showOffset ? 'inline' : 'hidden group-hover:inline group-focus-visible:inline'"
                >{{ offset() }}</span
              >
            </button>
          </dd>
        </div>
      </dl>
    </section>
  </aside>
</template>
