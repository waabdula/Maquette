<script setup>
import { computed, ref } from 'vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import { useCollabs } from '@/composables/useCollabs'
import { avatarOf } from '@/data/people'
import { shortDate } from '@/utils/date'
import { getImage } from '@/utils/images'

const props = defineProps({ collab: { type: Object, required: true } })

const { requestsFor, accept, decline } = useCollabs()
const list = computed(() => requestsFor(props.collab))
const declining = ref('')
</script>

<template>
  <div>
    <ul v-if="list.length" class="flex flex-col gap-3">
      <li v-for="request in list" :key="request.user" class="rounded-md bg-paper p-3 ring-1 ring-mist">
        <div class="flex flex-wrap items-center gap-x-2 text-sm">
          <img :src="getImage(avatarOf(request.user))" alt="" class="size-6 rounded-full" />
          <RouterLink
            :to="{ name: 'portfolio', params: { name: request.user } }"
            class="font-bold text-link hover:underline"
            >{{ request.user }}</RouterLink
          >
          <span class="text-xs text-clay">{{ shortDate(request.sent) }}</span>
        </div>
        <p class="mt-2 text-sm break-words whitespace-pre-line">{{ request.message }}</p>
        <div class="mt-3 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            class="rounded-md px-3 py-1.5 text-sm font-bold text-clay hover:bg-mist/60 hover:text-ink"
            :aria-label="`Decline ${request.user}`"
            @click="declining = request.user"
          >
            Decline
          </button>
          <button
            type="button"
            class="rounded-md bg-ink px-3 py-1.5 text-sm font-bold text-white hover:bg-ink/85"
            :aria-label="`Accept ${request.user}`"
            @click="accept(collab, request.user)"
          >
            <i class="fa-solid fa-check mr-1"></i>Accept
          </button>
        </div>
      </li>
    </ul>
    <p v-else class="text-sm text-clay">No requests to review.</p>

    <ConfirmDialog
      v-if="declining"
      :title="`Decline ${declining}?`"
      confirm="Decline"
      @confirm="decline(collab, declining)"
      @close="declining = ''"
    >
      They'll see that they weren't accepted. They can still send a new request.
    </ConfirmDialog>
  </div>
</template>
