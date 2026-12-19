<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SketchButton from '@/components/ui/SketchButton.vue'
import { useAuth } from '@/composables/useAuth'
import { loginArt } from '@/data/site'
import { getImage } from '@/utils/images'

const route = useRoute()
const router = useRouter()
const { login } = useAuth()
const username = ref('')
const password = ref('')
const showPassword = ref(false)
const error = ref('')
const notice = ref('')

function submit() {
  notice.value = ''
  if (!username.value.trim() || !password.value) {
    error.value = 'Enter your username and password.'
    return
  }
  if (!login(username.value, password.value)) {
    error.value = "That username and password don't match."
    password.value = ''
    return
  }
  router.push(String(route.query.redirect || '/profile'))
}

function showDemo() {
  error.value = ''
  notice.value = 'This is a demo. Try UMA0126 / uma0126, tofu / tofu1234 or mossy / mossy1234.'
}
</script>

<template>
  <div class="grid flex-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
    <div class="relative h-44 overflow-hidden sm:h-56 lg:h-auto">
      <img
        :src="getImage(loginArt.image)"
        alt=""
        class="absolute inset-0 size-full object-cover object-[50%_60%]"
      />
      <p class="absolute bottom-3 left-4 rounded bg-ink/70 px-3 py-1 text-xs text-white sm:text-sm">
        Art by {{ loginArt.credit }}
      </p>
    </div>

    <div class="flex flex-col px-5 py-6 sm:px-10 lg:px-14 lg:py-8">
      <div class="flex items-center justify-between gap-4">
        <RouterLink
          to="/"
          class="group flex items-center gap-2 text-sm font-bold text-clay hover:text-ink"
        >
          <i
            class="fa-solid fa-arrow-left transition-transform group-hover:-translate-x-1 motion-reduce:transition-none"
          ></i>
          Back to home
        </RouterLink>
        <SketchButton to="/explore">Just browsing</SketchButton>
      </div>

      <div class="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
        <RouterLink to="/" class="relative self-start text-4xl font-bold" title="Go to the home page">
          Maquette
          <img
            :src="getImage('ui/underline')"
            alt=""
            class="absolute -bottom-1 -left-1 h-2.5 w-[calc(100%+0.5rem)] max-w-none"
          />
        </RouterLink>
        <h1 class="mt-8 text-2xl font-bold">Welcome back :)</h1>
        <p class="mt-1 text-clay">Log in to comment, vote and reply to collabs.</p>

        <form class="mt-8 flex flex-col" novalidate @submit.prevent="submit" @input="error = ''">
          <label for="username" class="text-clay">username</label>
          <input
            id="username"
            v-model="username"
            autocomplete="username"
            autocapitalize="none"
            spellcheck="false"
            :aria-invalid="!!error"
            class="mt-1 rounded-md border border-ash bg-white px-3 py-2"
          />

          <div class="mt-5 flex items-baseline justify-between gap-3">
            <label for="password" class="text-clay">password</label>
            <button type="button" class="text-sm font-bold text-link hover:underline" @click="showDemo">
              Forgot?
            </button>
          </div>
          <div class="mt-1 flex rounded-md border border-ash bg-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-link">
            <input
              id="password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              :aria-invalid="!!error"
              class="min-w-0 flex-1 rounded-md bg-transparent px-3 py-2 outline-none"
            />
            <button
              type="button"
              class="px-3 text-clay hover:text-ink"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            >
              <i class="fa-solid" :class="showPassword ? 'fa-eye-slash' : 'fa-eye'"></i>
            </button>
          </div>

          <p role="alert" class="mt-3 min-h-5 text-sm text-red-700">
            <template v-if="error"><i class="fa-solid fa-circle-exclamation mr-1"></i>{{ error }}</template>
          </p>

          <button type="submit" class="mt-2 rounded-md bg-ink py-2.5 font-bold text-white hover:bg-ink/85">
            Log In
          </button>
        </form>

        <p role="status" class="mt-4 min-h-10 text-sm text-clay">{{ notice }}</p>

        <div class="flex items-center gap-3 text-sm">
          <img :src="getImage('ui/divider')" alt="" class="h-2 w-0 min-w-0 flex-1" />
          <span class="whitespace-nowrap text-clay">new here?</span>
          <img :src="getImage('ui/divider')" alt="" class="h-2 w-0 min-w-0 flex-1 -scale-x-100" />
        </div>
        <SketchButton to="/signup" class="mt-5 self-center px-5! py-2!">Sign Up</SketchButton>
      </div>
    </div>
  </div>
</template>
