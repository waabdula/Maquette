<script setup>
defineProps({ label: { type: String, required: true }, active: Boolean })
</script>

<template>
  <button
    type="button"
    class="rounded-full border border-tag px-3 py-1 text-sm font-bold"
    :class="active ? 'bg-tag text-white' : 'text-tag hover:bg-tag hover:text-white'"
    :aria-label="active ? `Remove ${label}` : `Add ${label}`"
  >
    {{ label }}
    <i v-if="active" class="fa-solid fa-xmark ml-1 text-xs"></i>
  </button>
</template>
