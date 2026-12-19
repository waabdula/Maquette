<script setup>
import { useRoute } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { getImage } from '@/utils/images'

const route = useRoute()
const { user } = useAuth()

const links = [
  { name: 'collabs', label: 'Board' },
  { name: 'my-collabs', label: 'My collabs' },
]
</script>

<template>
  <nav v-if="user" aria-label="Collabs" class="flex gap-6">
    <RouterLink
      v-for="link in links"
      :key="link.name"
      :to="{ name: link.name }"
      class="relative py-1 font-bold"
      :class="route.name === link.name ? 'text-ink' : 'text-clay hover:text-ink'"
      :aria-current="route.name === link.name ? 'page' : undefined"
    >
      {{ link.label }}
      <img
        v-if="route.name === link.name"
        :src="getImage('ui/underline')"
        alt=""
        class="absolute -bottom-1 -left-1 h-2 w-[calc(100%+0.5rem)] max-w-none"
      />
    </RouterLink>
  </nav>
</template>
