<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import TagChip from '@/components/ui/TagChip.vue'
import { useAuth } from '@/composables/useAuth'
import { addPost, tags as knownTags } from '@/data/posts'
import { getImage } from '@/utils/images'

const MAX_MB = 5
const MIN_SIDE = 300
const MAX_SIDE = 4000
const MAX_TAGS = 8
const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']

const router = useRouter()
const { user } = useAuth()

const image = ref(null)
const imageError = ref('')
const dragging = ref(false)
const title = ref('')
const description = ref('')
const tagText = ref('')
const chosen = ref([])
const errors = ref({})
let posted = false

const megabytes = (bytes) => `${(bytes / 1024 / 1024).toFixed(bytes < 1024 * 1024 ? 2 : 1)} MB`

const readSize = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = reject
    img.src = url
  })

function clearImage() {
  if (image.value) URL.revokeObjectURL(image.value.url)
  image.value = null
}

async function pick(file) {
  imageError.value = ''
  if (!file) return
  if (!TYPES.includes(file.type)) {
    imageError.value = 'Use a PNG, JPG, WEBP or GIF file.'
    return
  }
  if (file.size > MAX_MB * 1024 * 1024) {
    imageError.value = `That file is ${megabytes(file.size)}. The limit is ${MAX_MB} MB.`
    return
  }
  const url = URL.createObjectURL(file)
  let size
  try {
    size = await readSize(url)
  } catch {
    URL.revokeObjectURL(url)
    imageError.value = "That image couldn't be opened."
    return
  }
  const { width, height } = size
  if (Math.min(width, height) < MIN_SIDE || Math.max(width, height) > MAX_SIDE) {
    URL.revokeObjectURL(url)
    imageError.value = `That image is ${width}×${height}px. Each side must be between ${MIN_SIDE} and ${MAX_SIDE}px.`
    return
  }
  clearImage()
  image.value = { url, name: file.name, bytes: file.size, width, height }
  errors.value.image = ''
}

const onFile = (event) => {
  pick(event.target.files[0])
  event.target.value = ''
}

function onDrop(event) {
  dragging.value = false
  pick(event.dataTransfer.files[0])
}

const normalize = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')

function addTag(text = tagText.value) {
  const tag = normalize(text)
  tagText.value = ''
  if (!tag || chosen.value.includes(tag) || chosen.value.length >= MAX_TAGS) return
  chosen.value.push(tag)
  errors.value.tags = ''
}

watch(tagText, (text) => {
  if (!/[,\s]/.test(text)) return
  const parts = text.split(/[,\s]+/)
  const rest = parts.pop()
  parts.forEach((part) => addTag(part))
  tagText.value = rest
})

function onTagKey(event) {
  if (event.key === 'Enter') {
    event.preventDefault()
    addTag()
  } else if (event.key === 'Backspace' && !tagText.value) {
    chosen.value.pop()
  }
}

const tagSuggestions = computed(() => {
  const text = normalize(tagText.value)
  return knownTags
    .filter((tag) => !chosen.value.includes(tag) && tag.startsWith(text))
    .slice(0, 6)
})

function submit() {
  if (tagText.value) addTag()
  errors.value = {
    image: image.value ? '' : 'Choose an image to upload.',
    title: title.value.trim() ? '' : 'Give your piece a title.',
    tags: chosen.value.length ? '' : 'Add at least one tag.',
  }
  if (Object.values(errors.value).some(Boolean)) return

  const id = addPost({
    image: image.value.url,
    title: title.value.trim(),
    artist: user.value.username,
    tags: [...chosen.value],
    size: `${image.value.width}×${image.value.height}`,
    uploaded: new Date().toISOString(),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    description: description.value.trim(),
  })
  posted = true
  router.push({ name: 'post', params: { id } })
}

onBeforeUnmount(() => {
  if (!posted) clearImage()
})
</script>

<template>
  <div v-if="user" class="mx-auto w-full max-w-6xl px-4 py-8 md:px-10 md:py-12">
    <h1 class="text-3xl font-bold">Upload art</h1>
    <p class="mt-1 flex items-center gap-2 text-clay">
      <img :src="getImage(user.avatar)" alt="" class="size-6 rounded-full" />
      Posting as <span class="font-bold text-ink">{{ user.name }}</span>
    </p>

    <form
      class="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12"
      novalidate
      @submit.prevent="submit"
    >
      <div>
        <label
          v-if="!image"
          for="art-file"
          class="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-3 rounded-md border-2 border-dashed px-6 text-center transition-colors"
          :class="dragging ? 'border-link bg-link/5' : 'border-ash bg-bar hover:border-clay'"
          @dragover.prevent="dragging = true"
          @dragleave="dragging = false"
          @drop.prevent="onDrop"
        >
          <i class="fa-solid fa-cloud-arrow-up text-4xl text-clay"></i>
          <span class="font-bold">Drop your image here, or click to choose</span>
          <span class="text-sm text-clay">
            PNG, JPG, WEBP or GIF · up to {{ MAX_MB }} MB · {{ MIN_SIDE }}–{{ MAX_SIDE }}px per side
          </span>
        </label>

        <figure v-else class="rounded-md bg-bar p-3 ring-1 ring-mist">
          <img :src="image.url" alt="Preview" class="mx-auto max-h-[60vh] w-auto max-w-full" />
          <figcaption class="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span class="min-w-0 truncate text-clay">
              {{ image.name }} · {{ image.width }}×{{ image.height }} · {{ megabytes(image.bytes) }}
            </span>
            <span class="flex gap-2">
              <label
                for="art-file"
                class="cursor-pointer rounded-md px-3 py-1.5 font-bold text-clay hover:bg-mist/60 hover:text-ink"
                >Replace</label
              >
              <button
                type="button"
                class="rounded-md px-3 py-1.5 font-bold text-clay hover:bg-mist/60 hover:text-ink"
                @click="clearImage"
              >
                Remove
              </button>
            </span>
          </figcaption>
        </figure>

        <input
          id="art-file"
          type="file"
          :accept="TYPES.join(',')"
          class="sr-only"
          @change="onFile"
        />
        <p v-if="imageError || errors.image" role="alert" class="mt-2 text-sm text-red-700">
          <i class="fa-solid fa-circle-exclamation mr-1"></i>{{ imageError || errors.image }}
        </p>
      </div>

      <div class="flex flex-col gap-5">
        <label for="art-title" class="flex flex-col gap-1 text-clay">
          title
          <input
            id="art-title"
            v-model="title"
            maxlength="60"
            class="rounded-md border border-ash bg-white px-3 py-2 text-ink"
            @input="errors.title = ''"
          />
          <span v-if="errors.title" role="alert" class="text-sm text-red-700">{{ errors.title }}</span>
        </label>

        <label for="art-description" class="flex flex-col gap-1 text-clay">
          description <span class="sr-only">(optional)</span>
          <textarea
            id="art-description"
            v-model="description"
            rows="4"
            maxlength="300"
            placeholder="optional"
            class="rounded-md border border-ash bg-white px-3 py-2 text-ink"
          ></textarea>
          <span class="self-end text-xs">{{ description.length }}/300</span>
        </label>

        <div class="flex flex-col gap-1">
          <div class="flex items-baseline justify-between">
            <label for="tag-input" class="text-clay">tags</label>
            <span class="text-xs text-clay">{{ chosen.length }}/{{ MAX_TAGS }} · Enter or comma to add</span>
          </div>
          <div
            class="flex flex-wrap items-center gap-2 rounded-md border border-ash bg-white px-2 py-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-link"
          >
            <TagChip
              v-for="tag in chosen"
              :key="tag"
              :label="tag"
              active
              @click="chosen = chosen.filter((other) => other !== tag)"
            />
            <input
              id="tag-input"
              v-model="tagText"
              :disabled="chosen.length >= MAX_TAGS"
              autocomplete="off"
              autocapitalize="none"
              :placeholder="chosen.length ? '' : 'e.g. fantasy'"
              class="min-w-24 flex-1 bg-transparent px-1 py-0.5 outline-none"
              @keydown="onTagKey"
            />
          </div>
          <div v-if="tagSuggestions.length && chosen.length < MAX_TAGS" class="mt-2 flex flex-wrap gap-2">
            <TagChip v-for="tag in tagSuggestions" :key="tag" :label="tag" @click="addTag(tag)" />
          </div>
          <span v-if="errors.tags" role="alert" class="text-sm text-red-700">{{ errors.tags }}</span>
        </div>

        <p class="text-sm text-clay">
          <i class="fa-regular fa-clock mr-1"></i>Size and upload time are filled in automatically.
        </p>

        <div class="mt-2 flex justify-end gap-3">
          <button
            type="button"
            class="rounded-md px-5 py-2.5 font-bold text-clay hover:bg-mist/60 hover:text-ink"
            @click="router.back()"
          >
            Cancel
          </button>
          <button type="submit" class="rounded-md bg-ink px-6 py-2.5 font-bold text-white hover:bg-ink/85">
            Post
          </button>
        </div>
      </div>
    </form>
  </div>
</template>
