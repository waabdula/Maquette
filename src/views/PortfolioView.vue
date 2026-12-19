<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ArtTile from '@/components/explore/ArtTile.vue'
import SketchButton from '@/components/ui/SketchButton.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { useAuth } from '@/composables/useAuth'
import { getPerson } from '@/data/people'
import { getImage } from '@/utils/images'

const route = useRoute()
const { user, withEdits } = useAuth()

const person = computed(() => withEdits(getPerson(String(route.params.name))))
const isOwn = computed(() => user.value?.username === person.value?.username)
const featured = computed(() => person.value.works[0])
const stats = computed(() => [
  ['works', person.value.works.length],
  ['upvotes', person.value.works.reduce((sum, post) => sum + post.upvotes, 0)],
  ['open collabs', person.value.collabs.length],
])
</script>

<template>
  <NotFoundView v-if="!person" />
  <div v-else class="mx-auto w-full max-w-6xl px-4 py-8 md:px-10 md:py-12">
    <section
      class="grid items-center gap-8"
      :class="{ 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-12': featured }"
    >
      <div>
        <div class="flex items-center gap-4">
          <img :src="getImage(person.avatar)" alt="" class="size-16 rounded-full md:size-20" />
          <div class="min-w-0">
            <h1 class="truncate text-3xl font-bold md:text-4xl">{{ person.name }}</h1>
            <p class="text-clay">@{{ person.username }}</p>
          </div>
        </div>
        <p class="mt-5 max-w-lg text-lg leading-relaxed" :class="{ 'text-clay': !person.bio }">
          {{ person.bio || 'No bio yet.' }}
        </p>
        <dl class="mt-6 flex flex-wrap gap-x-8 gap-y-3">
          <div v-for="[label, value] in stats" :key="label" class="flex flex-col-reverse">
            <dt class="text-sm text-clay">{{ label }}</dt>
            <dd class="text-2xl font-bold">{{ value }}</dd>
          </div>
        </dl>
        <div class="mt-7 flex flex-wrap gap-4">
          <SketchButton v-if="isOwn" to="/profile" class="px-4! py-2!">Edit profile</SketchButton>
          <RouterLink
            v-if="isOwn"
            to="/upload"
            class="rounded-md bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-ink/85"
          >
            <i class="fa-solid fa-plus mr-1"></i>Upload art
          </RouterLink>
          <RouterLink
            v-if="person.works.length"
            :to="{ name: 'explore', query: { q: `artist:${person.username}` } }"
            class="rounded-md bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-ink/85"
          >
            See on Explore
          </RouterLink>
        </div>
      </div>

      <RouterLink
        v-if="featured"
        :to="{ name: 'post', params: { id: featured.id } }"
        class="group relative block overflow-hidden rounded-md bg-mist"
      >
        <img
          :src="getImage(featured.image)"
          :alt="featured.title"
          class="max-h-[28rem] w-full object-cover object-[50%_25%] transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
        />
        <span class="absolute bottom-2 left-2 rounded bg-ink/75 px-2 py-0.5 text-sm text-white">
          Most upvoted · {{ featured.title }}
        </span>
      </RouterLink>
    </section>

    <div class="relative mt-14 mb-8">
      <img :src="getImage('ui/divider')" alt="" class="h-3 w-full" />
    </div>

    <section aria-labelledby="works-title">
      <h2 id="works-title" class="text-xl font-bold text-clay">Works</h2>
      <div
        v-if="person.works.length"
        class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        <ArtTile v-for="post in person.works" :key="post.id" :post="post" />
      </div>
      <p v-else class="mt-5 rounded-md border border-dashed border-ash p-8 text-center text-clay">
        <template v-if="isOwn">
          You haven't posted any art yet.
          <RouterLink to="/upload" class="font-bold text-link underline">Upload your first piece</RouterLink>
        </template>
        <template v-else>No art posted yet.</template>
      </p>
    </section>

    <section v-if="person.collabs.length" aria-labelledby="collabs-title" class="mt-12">
      <h2 id="collabs-title" class="text-xl font-bold text-clay">On the collab board</h2>
      <ul class="mt-4 flex flex-col gap-3">
        <li v-for="collab in person.collabs" :key="collab.id">
          <RouterLink
            to="/collabs"
            class="flex flex-wrap items-baseline justify-between gap-2 rounded-md bg-bar px-4 py-3 ring-1 ring-mist hover:ring-clay"
          >
            <span class="font-bold">{{ collab.title }}</span>
            <span class="text-sm text-clay">{{ collab.posted }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>
