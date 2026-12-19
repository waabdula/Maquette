<script setup>
import { useRoute, useRouter } from 'vue-router'
import TagSearch from '@/components/explore/TagSearch.vue'
import SketchButton from '@/components/ui/SketchButton.vue'
import { useAuth } from '@/composables/useAuth'
import { getImage } from '@/utils/images'

const links = [
  { to: '/explore', label: 'EXPLORE', section: 'explore' },
  { to: '/collabs', label: 'COLLABS', section: 'collabs' },
]

const route = useRoute()
const router = useRouter()
const { user, logout } = useAuth()

function logOut() {
  logout()
  if (route.meta.requiresAuth) router.push('/')
}
</script>

<template>
  <header class="sticky top-0 z-40 bg-paper">
    <div
      class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-1.5 px-4 pt-3 pb-4 md:flex-nowrap md:gap-x-8 md:px-10 md:py-4"
    >
      <nav aria-label="Main" class="contents">
        <RouterLink to="/" class="relative text-2xl font-bold md:text-3xl">
          Maquette
          <img
            v-if="route.meta.section === 'home'"
            :src="getImage('ui/underline')"
            alt=""
            class="absolute -bottom-1 -left-1 h-2 w-[calc(100%+0.5rem)] max-w-none"
          />
        </RouterLink>
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="group relative order-2 py-1 text-sm font-bold hover:text-ink md:order-none md:text-base"
          :class="route.meta.section === link.section ? 'text-ink' : 'text-clay'"
        >
          {{ link.label }}
          <img
            :src="getImage('ui/underline')"
            alt=""
            class="absolute -bottom-1 -left-1 h-2 w-[calc(100%+0.5rem)] max-w-none"
            :class="
              route.meta.section === link.section
                ? ''
                : 'origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none'
            "
          />
        </RouterLink>
      </nav>

      <TagSearch class="order-2 min-w-0 flex-1 md:order-none md:ml-auto md:max-w-sm" />

      <div class="ml-auto flex items-center gap-4 md:ml-0">
        <template v-if="user">
          <RouterLink
            to="/upload"
            class="flex items-center gap-1.5 rounded-md bg-ink px-2.5 py-1.5 text-sm font-bold text-white hover:bg-ink/85"
            title="Upload art"
          >
            <i class="fa-solid fa-plus"></i>
            <span class="hidden sm:inline">Upload</span>
            <span class="sr-only sm:hidden">Upload art</span>
          </RouterLink>
          <RouterLink
            to="/profile"
            class="flex items-center gap-2 text-sm font-bold hover:underline"
            :class="route.name === 'profile' ? 'text-ink' : 'text-clay'"
            :title="user.name"
          >
            <img :src="getImage(user.avatar)" alt="" class="size-8 rounded-full" />
            <span class="hidden max-w-24 truncate sm:inline">{{ user.name }}</span>
            <span class="sr-only sm:hidden">Profile</span>
          </RouterLink>
          <SketchButton @click="logOut">Log Out</SketchButton>
        </template>
        <SketchButton v-else to="/login">Log In</SketchButton>
      </div>
      <div class="order-1 h-0 w-full md:hidden"></div>
    </div>
    <img
      :src="getImage('ui/divider')"
      alt=""
      class="pointer-events-none absolute inset-x-0 -bottom-1 h-2 w-full"
    />
  </header>
</template>
