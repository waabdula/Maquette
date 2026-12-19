<script setup>
import { onMounted, ref } from 'vue'

defineProps({
  title: { type: String, required: true },
  confirm: { type: String, default: 'Confirm' },
})
const emit = defineEmits(['confirm', 'close'])

const dialog = ref(null)
let confirmed = false

onMounted(() => dialog.value.showModal())

function accept() {
  confirmed = true
  dialog.value.close()
}

function onClose() {
  if (confirmed) emit('confirm')
  emit('close')
}
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="confirm-title"
    class="m-auto w-[min(24rem,calc(100%-2rem))] rounded-md bg-paper p-6 font-medium text-ink backdrop:bg-ink/60"
    @close="onClose"
    @click.self="dialog.close()"
  >
    <h2 id="confirm-title" class="text-lg font-bold">{{ title }}</h2>
    <div class="mt-2 text-clay"><slot /></div>
    <div class="mt-6 flex justify-end gap-3">
      <button
        type="button"
        class="rounded-md px-4 py-2 font-bold text-clay hover:bg-mist/60 hover:text-ink"
        @click="dialog.close()"
      >
        Cancel
      </button>
      <button
        type="button"
        class="rounded-md bg-red-700 px-4 py-2 font-bold text-white hover:bg-red-800"
        @click="accept"
      >
        {{ confirm }}
      </button>
    </div>
  </dialog>
</template>
