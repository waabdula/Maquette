<script setup>
import { computed, nextTick, ref, useId } from 'vue'
import { useStorage } from '@/composables/useStorage'

const props = defineProps({
  target: { type: String, required: true },
  kind: { type: String, default: 'post' },
})

const id = useId()
const examples = { post: 'stolen art, missing credit, spam', comment: 'rude, spam, off-topic' }

const reports = useStorage('reports', {})
const open = ref(false)
const reason = ref('')
const error = ref('')
const thanks = ref(false)
const box = ref(null)

const reported = computed(() => props.target in reports.value)

async function start() {
  open.value = true
  thanks.value = false
  await nextTick()
  box.value.focus()
}

function cancel() {
  open.value = false
  reason.value = ''
  error.value = ''
}

function submit() {
  if (!reason.value.trim()) {
    error.value = 'Tell us a little about what’s wrong.'
    return
  }
  reports.value[props.target] = reason.value.trim()
  cancel()
  thanks.value = true
}
</script>

<template>
  <div class="flex flex-col" :class="kind === 'post' ? 'items-end' : 'items-start'">
    <button
      v-if="!open"
      type="button"
      class="flex items-center gap-1.5 rounded-md font-bold text-clay hover:bg-mist/60 hover:text-ink disabled:hover:bg-transparent disabled:hover:text-clay"
      :class="kind === 'post' ? 'px-2 py-1 text-sm' : '-ml-1.5 px-1.5 py-0.5 text-xs'"
      :disabled="reported"
      :aria-expanded="open"
      :aria-controls="`${id}-form`"
      @click="start"
    >
      <i class="fa-regular fa-flag"></i>
      {{ reported ? 'Reported' : 'Report' }}
    </button>

    <p v-if="thanks" role="status" class="mt-1 text-sm text-clay">
      Thanks for the report. We'll take a look :)
    </p>

    <form
      v-if="open"
      :id="`${id}-form`"
      class="mt-1 flex w-full flex-col gap-3 rounded-md bg-bar p-4 ring-1 ring-mist"
      novalidate
      @submit.prevent="submit"
    >
      <label :for="`${id}-reason`" class="font-bold">Report this {{ kind }}</label>
      <textarea
        :id="`${id}-reason`"
        ref="box"
        v-model="reason"
        rows="3"
        maxlength="300"
        :placeholder="`What's wrong with it? e.g. ${examples[kind]}`"
        class="w-full rounded-md border border-ash bg-white px-3 py-2"
        @input="error = ''"
        @keydown.esc="cancel"
      ></textarea>
      <p v-if="error" role="alert" class="text-sm text-red-700">
        <i class="fa-solid fa-circle-exclamation mr-1"></i>{{ error }}
      </p>
      <div class="flex justify-end gap-3">
        <button
          type="button"
          class="rounded-md px-4 py-2 text-sm font-bold text-clay hover:bg-mist/60 hover:text-ink"
          @click="cancel"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="rounded-md bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-ink/85"
        >
          Submit
        </button>
      </div>
    </form>
  </div>
</template>
