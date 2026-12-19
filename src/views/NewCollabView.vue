<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import CollabTabs from '@/components/collabs/CollabTabs.vue'
import { useAuth } from '@/composables/useAuth'
import { ANY_LEVEL, ANY_STYLE, LEVELS, STYLES, addCollab, collabTags } from '@/data/collabs'
import { posts } from '@/data/posts'
import { getImage } from '@/utils/images'

const router = useRouter()
const { user } = useAuth()

const tag = ref('Collab')
const title = ref('')
const description = ref('')
const lookingFor = ref('')
const style = ref(ANY_STYLE)
const level = ref(ANY_LEVEL)
const sample = ref(null)
const errors = ref({})

const works = computed(() => posts.filter((post) => post.artist === user.value?.username))

function submit() {
  errors.value = {
    title: title.value.trim() ? '' : 'Give your collab a title.',
    description:
      description.value.trim().length >= 20
        ? ''
        : 'Describe the project in at least 20 characters.',
    lookingFor: lookingFor.value.trim() ? '' : 'Say who you are looking for.',
  }
  if (Object.values(errors.value).some(Boolean)) return

  addCollab({
    tag: tag.value,
    title: title.value.trim(),
    author: user.value.username,
    body: description.value.trim().split(/\n+/),
    image: sample.value,
    lookingFor: lookingFor.value.trim(),
    style: style.value,
    level: level.value,
  })
  router.push({ name: 'collabs' })
}
</script>

<template>
  <div v-if="user" class="mx-auto w-full max-w-3xl px-4 py-8 md:px-10">
    <CollabTabs class="mb-6" />
    <h1 class="text-2xl font-bold md:text-3xl">Start a collab</h1>
    <p class="mt-2 text-clay">You run it: you choose who joins and when it closes.</p>

    <form class="mt-6 flex flex-col gap-5" novalidate @submit.prevent="submit">
      <fieldset>
        <legend class="text-clay">type</legend>
        <div class="mt-1 flex flex-wrap gap-3">
          <label
            v-for="option in collabTags"
            :key="option"
            class="cursor-pointer rounded-full border border-tag px-3 py-1 text-sm font-bold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-link"
            :class="tag === option ? 'bg-tag text-white' : 'text-tag'"
          >
            <input v-model="tag" type="radio" name="collab-type" :value="option" class="sr-only" />
            {{ option }}
          </label>
        </div>
      </fieldset>

      <label for="collab-title" class="flex flex-col gap-1 text-clay">
        title
        <input
          id="collab-title"
          v-model="title"
          maxlength="60"
          class="rounded-md border border-ash bg-white px-3 py-2 text-ink"
          @input="errors.title = ''"
        />
        <span v-if="errors.title" role="alert" class="text-sm text-red-700">{{ errors.title }}</span>
      </label>

      <label for="collab-description" class="flex flex-col gap-1 text-clay">
        description
        <textarea
          id="collab-description"
          v-model="description"
          rows="5"
          maxlength="500"
          placeholder="What are you making, and when should it be done?"
          class="rounded-md border border-ash bg-white px-3 py-2 text-ink"
          @input="errors.description = ''"
        ></textarea>
        <span class="self-end text-xs">{{ description.length }}/500</span>
        <span v-if="errors.description" role="alert" class="text-sm text-red-700">{{ errors.description }}</span>
      </label>

      <label for="collab-role" class="flex flex-col gap-1 text-clay">
        looking for (one role)
        <input
          id="collab-role"
          v-model="lookingFor"
          maxlength="30"
          placeholder="e.g. Comic artist"
          class="rounded-md border border-ash bg-white px-3 py-2 text-ink"
          @input="errors.lookingFor = ''"
        />
        <span v-if="errors.lookingFor" role="alert" class="text-sm text-red-700">{{ errors.lookingFor }}</span>
      </label>

      <div class="grid gap-5 sm:grid-cols-2">
        <label for="collab-style" class="flex flex-col gap-1 text-clay">
          art style
          <select id="collab-style" v-model="style" class="rounded-md border border-ash bg-white px-3 py-2 text-ink">
            <option v-for="option in [ANY_STYLE, ...STYLES]" :key="option">{{ option }}</option>
          </select>
        </label>
        <label for="collab-level" class="flex flex-col gap-1 text-clay">
          skill level
          <select id="collab-level" v-model="level" class="rounded-md border border-ash bg-white px-3 py-2 text-ink">
            <option v-for="option in [ANY_LEVEL, ...LEVELS]" :key="option">{{ option }}</option>
          </select>
        </label>
      </div>

      <fieldset v-if="works.length">
        <legend class="text-clay">sample from your portfolio (optional)</legend>
        <div class="mt-2 flex flex-wrap gap-3">
          <button
            v-for="work in works"
            :key="work.id"
            type="button"
            class="relative size-20 overflow-hidden rounded-md ring-2"
            :class="sample?.id === work.id ? 'ring-tag' : 'ring-mist hover:ring-clay'"
            :aria-pressed="sample?.id === work.id"
            :aria-label="work.title"
            @click="sample = sample?.id === work.id ? null : work"
          >
            <img :src="getImage(work.image)" alt="" class="size-full object-cover" />
            <i
              v-if="sample?.id === work.id"
              class="fa-solid fa-check absolute top-1 right-1 rounded-full bg-tag p-1 text-xs text-white"
            ></i>
          </button>
        </div>
      </fieldset>

      <div class="flex justify-end gap-3">
        <button
          type="button"
          class="rounded-md px-5 py-2.5 font-bold text-clay hover:bg-mist/60 hover:text-ink"
          @click="router.push({ name: 'collabs' })"
        >
          Cancel
        </button>
        <button type="submit" class="rounded-md bg-ink px-6 py-2.5 font-bold text-white hover:bg-ink/85">
          Post collab
        </button>
      </div>
    </form>
  </div>
</template>
