<script setup>
import { computed } from 'vue'
import { useCollabs } from '@/composables/useCollabs'
import { avatarOf } from '@/data/people'
import { getImage } from '@/utils/images'

const props = defineProps({ collab: { type: Object, required: true } })
defineEmits(['request'])

const { statusOf, requestCount } = useCollabs()
const status = computed(() => statusOf(props.collab))
</script>

<template>
  <article class="rounded-md bg-bar p-5 shadow-[0_1px_0_var(--color-mist)] ring-1 ring-mist md:p-6">
    <h2 class="text-lg font-bold md:text-xl">{{ collab.title }}</h2>
    <p class="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-clay">
      <img :src="getImage(avatarOf(collab.author))" alt="" class="size-5 rounded-full" />
      <RouterLink
        :to="{ name: 'portfolio', params: { name: collab.author } }"
        class="font-bold text-link hover:underline"
        >{{ collab.author }}</RouterLink
      >
      <span aria-hidden="true">·</span>
      <span>{{ collab.posted }}</span>
    </p>

    <div class="mt-4 flex flex-col gap-2 leading-relaxed">
      <p v-for="(line, i) in collab.body" :key="i">{{ line }}</p>
    </div>

    <RouterLink
      v-if="collab.image"
      :to="{ name: 'post', params: { id: collab.image.id } }"
      class="mt-4 block w-fit overflow-hidden rounded-md"
    >
      <img
        :src="getImage(collab.image.image)"
        :alt="collab.image.title"
        class="max-h-72 w-auto max-w-full object-contain transition-transform duration-500 hover:scale-[1.02] motion-reduce:transition-none"
      />
    </RouterLink>

    <div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-mist pt-4">
      <div class="flex flex-wrap items-center gap-2 text-sm">
        <span class="text-clay">looking for</span>
        <span class="rounded-full border border-ash/50 px-2.5 py-0.5">{{ collab.lookingFor }}</span>
        <span class="text-clay">
          <i class="fa-solid fa-palette mr-1" aria-hidden="true"></i>{{ collab.style }}
        </span>
        <span class="text-clay">
          <i class="fa-solid fa-signal mr-1" aria-hidden="true"></i>{{ collab.level }}
        </span>
      </div>
      <div class="ml-auto flex items-center gap-4">
        <span class="text-sm text-clay" title="Join requests">
          <i class="fa-regular fa-envelope mr-1"></i>{{ requestCount(collab) }}
        </span>
        <span
          v-if="collab.closed && !['author', 'member'].includes(status)"
          class="rounded-md bg-mist px-4 py-2 text-sm font-bold text-clay"
          ><i class="fa-solid fa-lock mr-1 text-xs"></i>Closed</span
        >
        <RouterLink
          v-else-if="status === 'guest'"
          :to="{ name: 'login', query: { redirect: $route.fullPath } }"
          class="rounded-md border border-ink px-4 py-2 text-sm font-bold hover:bg-mist/60"
        >
          <i class="fa-solid fa-lock mr-1 text-xs"></i>Log in to join
        </RouterLink>
        <RouterLink
          v-else-if="status === 'author' || status === 'member'"
          :to="{ name: 'collab-room', params: { id: collab.id } }"
          class="rounded-md bg-mist px-4 py-2 text-sm font-bold hover:bg-mist/70"
        >
          <i class="fa-solid mr-1" :class="status === 'author' ? 'fa-crown' : 'fa-check'"></i>
          {{ status === 'author' ? 'Your collab' : 'Joined' }}
        </RouterLink>
        <button
          v-else
          type="button"
          class="rounded-md bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-ink/85 disabled:bg-ash"
          :disabled="status === 'waiting'"
          @click="$emit('request')"
        >
          {{ { waiting: 'Requested', declined: 'Request again' }[status] ?? 'Request to Join' }}
        </button>
      </div>
    </div>
  </article>
</template>
