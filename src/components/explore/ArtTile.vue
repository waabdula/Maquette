<script setup>
import { getImage } from '@/utils/images'

defineProps({ post: { type: Object, required: true } })
</script>

<template>
  <RouterLink
    :to="{ name: 'post', params: { id: post.id } }"
    class="group relative block aspect-square overflow-hidden bg-ash"
  >
    <img :src="getImage(post.image)" :alt="post.title" class="size-full object-cover object-[50%_15%]" />
    <div
      class="absolute inset-x-0 bottom-0 truncate bg-ink/80 px-3 py-2 text-sm text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      {{ post.title }} by {{ post.artist }}
    </div>
  </RouterLink>
</template>
