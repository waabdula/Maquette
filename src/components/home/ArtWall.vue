<script setup>
import { posts } from '@/data/posts'
import { wallColumns } from '@/data/site'
import { getImage } from '@/utils/images'

const columns = wallColumns.map((column) => {
  const items = column.map(({ id, width, height }) => ({
    ...posts.find((post) => post.id === id),
    ratio: width / height,
  }))
  return { items, grow: 10 / items.reduce((sum, { ratio }) => sum + 1 / ratio, 0) }
})
</script>

<template>
  <div class="flex gap-3 md:gap-4">
    <div
      v-for="(column, i) in columns"
      :key="i"
      class="flex min-w-0 basis-0 flex-col gap-3 md:gap-4"
      :style="{ flexGrow: column.grow }"
    >
      <RouterLink
        v-for="item in column.items"
        :key="item.id"
        :to="{ name: 'post', params: { id: item.id } }"
        class="group relative block overflow-hidden rounded-md"
        :style="{ aspectRatio: item.ratio }"
      >
        <img :src="getImage(item.image)" :alt="item.title" class="size-full object-cover" />
        <span
          class="absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded bg-ink/75 px-2 py-0.5 text-xs text-white md:text-sm"
        >
          {{ item.artist }}
        </span>
      </RouterLink>
    </div>
  </div>
</template>
