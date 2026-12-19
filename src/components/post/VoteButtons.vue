<script setup>
import { getImage } from '@/utils/images'

const vote = defineModel({ type: Number, default: 0 })
const toggle = (value) => (vote.value = vote.value === value ? 0 : value)
</script>

<template>
  <div class="flex items-center gap-4 sm:flex-col">
    <button type="button" aria-label="Upvote" :aria-pressed="vote === 1" @click="toggle(1)">
      <img :src="getImage(vote === 1 ? 'ui/vote-active' : 'ui/vote')" alt="" class="w-8 max-w-none" />
    </button>
    <button type="button" aria-label="Downvote" :aria-pressed="vote === -1" @click="toggle(-1)">
      <img
        :src="getImage(vote === -1 ? 'ui/vote-active' : 'ui/vote')"
        alt=""
        class="w-8 max-w-none -scale-y-100"
      />
    </button>
  </div>
</template>
