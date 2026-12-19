<script setup>
import { computed, ref } from 'vue'
import ReportButton from '@/components/post/ReportButton.vue'
import { useAuth } from '@/composables/useAuth'
import { useStorage } from '@/composables/useStorage'
import { avatarOf, isKnown } from '@/data/people'
import { getImage } from '@/utils/images'

const props = defineProps({ post: { type: Object, required: true } })

const { user } = useAuth()
const saved = useStorage('comments', {})
const draft = ref('')
const comments = computed(() => [...props.post.comments, ...(saved.value[props.post.id] ?? [])])

function submit() {
  const text = draft.value.trim()
  if (!text) return
  const own = saved.value[props.post.id] ?? []
  saved.value[props.post.id] = [...own, { author: user.value?.username ?? 'Guest', text }]
  draft.value = ''
}
</script>

<template>
  <section>
    <h2 class="text-xl font-bold text-clay">Comments: {{ comments.length }}</h2>

    <form class="mt-4 flex flex-col items-end gap-3" @submit.prevent="submit">
      <textarea
        v-model="draft"
        rows="3"
        maxlength="500"
        aria-label="Write a comment"
        :placeholder="`Comment as ${user?.name ?? 'Guest'}`"
        class="w-full rounded-md border border-ash bg-white px-3 py-2"
      ></textarea>
      <button
        type="submit"
        :disabled="!draft.trim()"
        class="rounded-md bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-ink/85 disabled:bg-ash"
      >
        Post comment
      </button>
    </form>

    <ul class="mt-6 flex flex-col gap-6">
      <li v-for="(comment, i) in comments" :key="i" class="flex gap-4">
        <img :src="getImage(avatarOf(comment.author))" alt="" class="size-10 shrink-0 rounded-full" />
        <div class="min-w-0 flex-1">
          <RouterLink
            v-if="isKnown(comment.author)"
            :to="{ name: 'portfolio', params: { name: comment.author } }"
            class="font-bold text-link hover:underline"
            >{{ comment.author }}</RouterLink
          >
          <p v-else class="font-bold">{{ comment.author }}</p>
          <p class="break-words whitespace-pre-line">{{ comment.text }}</p>
          <ReportButton
            v-if="i < post.comments.length"
            :target="`comment:${post.id}:${i}`"
            kind="comment"
            class="mt-1"
          />
        </div>
      </li>
    </ul>
  </section>
</template>
