<script setup>
import { ref } from 'vue'
import SketchButton from '@/components/ui/SketchButton.vue'
import { signupArt } from '@/data/site'
import { getImage } from '@/utils/images'

const showPassword = ref(false)
const notice = ref('')

const fields = [
  { id: 'display-name', label: 'display name', autocomplete: 'name' },
  { id: 'new-username', label: 'username', autocomplete: 'username', hint: 'letters, numbers and _' },
  { id: 'email', label: 'email', type: 'email', autocomplete: 'email' },
]

const submit = () =>
  (notice.value = 'Sign up is closed in this demo. You can log in with one of the demo accounts instead.')
</script>

<template>
  <div class="grid flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
    <div class="relative h-44 overflow-hidden sm:h-56 lg:order-last lg:h-auto">
      <img
        :src="getImage(signupArt.image)"
        alt=""
        class="absolute inset-0 size-full object-cover object-[35%_50%]"
      />
      <p class="absolute right-4 bottom-3 rounded bg-ink/70 px-3 py-1 text-xs text-white sm:text-sm">
        Art by {{ signupArt.credit }}
      </p>
    </div>

    <div class="flex flex-col bg-bar px-5 py-6 sm:px-10 lg:px-14 lg:py-8">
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
        <h1 class="mt-8 text-2xl font-bold">Join the community :D</h1>
        <p class="mt-1 text-clay">Make an account to post your art and start collabs.</p>

        <form class="mt-8 flex flex-col gap-5" novalidate @submit.prevent="submit" @input="notice = ''">
          <div v-for="field in fields" :key="field.id" class="flex flex-col">
            <div class="flex items-baseline justify-between gap-3">
              <label :for="field.id" class="text-clay">{{ field.label }}</label>
              <span v-if="field.hint" class="text-xs text-clay">{{ field.hint }}</span>
            </div>
            <input
              :id="field.id"
              :type="field.type ?? 'text'"
              :autocomplete="field.autocomplete"
              autocapitalize="none"
              spellcheck="false"
              class="mt-1 rounded-md border border-ash bg-white px-3 py-2"
            />
          </div>

          <div class="flex flex-col">
            <label for="new-password" class="text-clay">password</label>
            <div
              class="mt-1 flex rounded-md border border-ash bg-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-link"
            >
              <input
                id="new-password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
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
          </div>

          <label class="flex items-start gap-3 text-sm">
            <input type="checkbox" class="mt-1 size-4 shrink-0 accent-ink" />
            I'll be kind in the comments and credit other artists' work.
          </label>

          <button type="submit" class="rounded-md bg-ink py-2.5 font-bold text-white hover:bg-ink/85">
            Create account
          </button>
        </form>

        <p role="status" class="mt-4 mb-2 min-h-10 text-sm text-clay">{{ notice }}</p>

        <div class="flex items-center gap-3 text-sm">
          <img :src="getImage('ui/divider')" alt="" class="h-2 w-0 min-w-0 flex-1" />
          <span class="whitespace-nowrap text-clay">already a member?</span>
          <img :src="getImage('ui/divider')" alt="" class="h-2 w-0 min-w-0 flex-1 -scale-x-100" />
        </div>
        <SketchButton to="/login" class="mt-5 self-center px-5! py-2!">Log In</SketchButton>
      </div>
    </div>
  </div>
</template>
