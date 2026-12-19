<script setup>
import { onMounted, ref } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useCollabs } from '@/composables/useCollabs'
import { getImage } from '@/utils/images'

const props = defineProps({ collab: { type: Object, required: true } })
defineEmits(['close'])

const { user } = useAuth()
const { sendRequest } = useCollabs()
const dialog = ref(null)
const message = ref('')
const error = ref('')

onMounted(() => dialog.value.showModal())

function submit() {
  if (message.value.trim().length < 10) {
    error.value = 'Write a short message to the author (at least 10 characters).'
    return
  }
  sendRequest(props.collab, message.value.trim())
  dialog.value.close()
}
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="request-title"
    class="m-auto w-[min(30rem,calc(100%-2rem))] rounded-md bg-paper font-medium text-ink backdrop:bg-ink/60"
    @close="$emit('close')"
    @click.self="dialog.close()"
  >
    <form class="flex flex-col gap-4 p-6" novalidate @submit.prevent="submit">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h2 id="request-title" class="text-xl font-bold">Request to join</h2>
          <p class="mt-1 text-sm text-clay">{{ collab.title }}</p>
        </div>
        <button type="button" aria-label="Close" class="px-1" @click="dialog.close()">
          <i class="fa-solid fa-xmark text-xl"></i>
        </button>
      </div>

      <dl class="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 rounded-md bg-bar p-3 text-sm ring-1 ring-mist">
        <dt class="text-clay">from</dt>
        <dd class="flex items-center gap-2 font-bold">
          <img :src="getImage(user.avatar)" alt="" class="size-5 rounded-full" />{{ user.name }}
        </dd>
        <dt class="text-clay">to</dt>
        <dd class="font-bold">{{ collab.author }}</dd>
        <dt class="text-clay">joining as</dt>
        <dd class="font-bold">{{ collab.lookingFor }}</dd>
      </dl>

      <label for="request-message" class="flex flex-col gap-1 text-clay">
        message
        <textarea
          id="request-message"
          v-model="message"
          rows="5"
          maxlength="500"
          placeholder="Hi! :) say a bit about yourself and link something you've drawn"
          class="rounded-md border border-ash bg-white px-3 py-2 text-ink"
          @input="error = ''"
        ></textarea>
        <span class="self-end text-xs">{{ message.length }}/500</span>
      </label>

      <p class="text-xs text-clay">
        <i class="fa-solid fa-circle-info mr-1"></i>{{ collab.author }} decides who joins. You'll see
        this request under My collabs while it's waiting.
      </p>

      <p v-if="error" role="alert" class="text-sm text-red-700">
        <i class="fa-solid fa-circle-exclamation mr-1"></i>{{ error }}
      </p>
      <div class="flex justify-end gap-3">
        <button
          type="button"
          class="rounded-md px-4 py-2.5 font-bold text-clay hover:bg-mist/60 hover:text-ink"
          @click="dialog.close()"
        >
          Cancel
        </button>
        <button type="submit" class="rounded-md bg-ink px-5 py-2.5 font-bold text-white hover:bg-ink/85">
          Send request
        </button>
      </div>
    </form>
  </dialog>
</template>
