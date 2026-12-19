<script setup>
import { avatarOf } from '@/data/people'
import { getImage } from '@/utils/images'

defineProps({
  message: { type: Object, required: true },
  replied: { type: Object, default: null },
  own: Boolean,
  grouped: Boolean,
  highlighted: Boolean,
  canReply: Boolean,
})
defineEmits(['reply', 'jump'])
</script>

<template>
  <div
    :id="`msg-${message.id}`"
    class="group flex gap-3 rounded-md px-2 py-1 transition-colors duration-700"
    :class="[own ? 'flex-row-reverse' : '', highlighted ? 'bg-amber-100' : '', grouped ? '' : 'mt-3']"
  >
    <img
      v-if="!own"
      :src="getImage(avatarOf(message.author))"
      alt=""
      class="size-8 shrink-0 rounded-full"
      :class="{ invisible: grouped }"
    />

    <div class="flex max-w-[85%] min-w-0 flex-col sm:max-w-[75%]" :class="own ? 'items-end' : 'items-start'">
      <p v-if="!grouped" class="mb-1 text-xs text-clay">
        <span v-if="!own" class="mr-1 font-bold text-ink">{{ message.author }}</span>{{ message.time }}
      </p>

      <div
        class="rounded-2xl px-3.5 py-2"
        :class="own ? 'rounded-tr-sm bg-tag text-white' : 'rounded-tl-sm bg-bar ring-1 ring-mist'"
      >
        <button
          v-if="replied"
          type="button"
          class="mb-1.5 block w-full max-w-64 truncate rounded border-l-2 px-2 py-1 text-left text-xs"
          :class="own ? 'border-white/70 bg-white/15' : 'border-tag bg-mist/50'"
          @click="$emit('jump', replied.id)"
        >
          <i class="fa-solid fa-reply mr-1"></i>
          <span class="font-bold">{{ replied.author }}</span>
          {{ replied.text || 'Image' }}
        </button>
        <img
          v-if="message.image"
          :src="getImage(message.image)"
          alt="Shared image"
          class="mb-1.5 max-h-60 w-auto max-w-full rounded-lg"
        />
        <p v-if="message.text" class="break-words whitespace-pre-line">{{ message.text }}</p>
      </div>
    </div>

    <button
      v-if="canReply"
      type="button"
      class="self-center rounded-full p-2 text-clay opacity-0 group-hover:opacity-100 hover:bg-mist/60 hover:text-ink focus-visible:opacity-100 max-sm:opacity-60"
      :aria-label="`Reply to ${message.author}`"
      @click="$emit('reply', message)"
    >
      <i class="fa-solid fa-reply"></i>
    </button>
  </div>
</template>
