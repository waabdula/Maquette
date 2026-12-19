<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import RequestList from '@/components/collabs/RequestList.vue'
import ChatMessage from '@/components/collabs/ChatMessage.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import { useAuth } from '@/composables/useAuth'
import { useCollabs } from '@/composables/useCollabs'
import { collabs } from '@/data/collabs'
import { avatarOf } from '@/data/people'
import { post, roomFor } from '@/data/rooms'
import { getImage } from '@/utils/images'
import NotFoundView from '@/views/NotFoundView.vue'

const MAX_MB = 5

const route = useRoute()
const router = useRouter()
const { user } = useAuth()
const { statusOf, kick, leave, close } = useCollabs()

const collab = computed(() => collabs.find(({ id }) => String(id) === route.params.id))
const status = computed(() => (collab.value ? statusOf(collab.value) : null))
const inside = computed(() => ['author', 'member'].includes(status.value))
const messages = computed(() => (collab.value ? roomFor(collab.value) : []))
const people = computed(() => [collab.value.author, ...collab.value.members])
const byId = computed(() => Object.fromEntries(messages.value.map((message) => [message.id, message])))

const list = ref(null)
const draft = ref('')
const attachment = ref(null)
const attachError = ref('')
const replyingTo = ref(null)
const highlighted = ref('')
const confirm = ref(null)
const box = ref(null)

const grouped = (i) => {
  const prev = messages.value[i - 1]
  const current = messages.value[i]
  return !!prev && !prev.system && prev.author === current.author && prev.day === current.day
}
const newDay = (i) => i === 0 || messages.value[i - 1].day !== messages.value[i].day

const stick = ref(true)
let userScrolling = false
const onUserScroll = () => (userScrolling = true)
const onScroll = () => {
  if (!userScrolling) return
  const el = list.value
  stick.value = el.scrollHeight - el.scrollTop - el.clientHeight < 80
}

async function toBottom() {
  await nextTick()
  if (list.value) list.value.scrollTop = list.value.scrollHeight
}
const content = ref(null)
const observer = new ResizeObserver(() => {
  if (stick.value && list.value) list.value.scrollTop = list.value.scrollHeight
})
watch(content, (el, old) => {
  if (old) observer.unobserve(old)
  if (el) observer.observe(el)
})
onMounted(toBottom)
onBeforeUnmount(() => observer.disconnect())

function jump(id) {
  userScrolling = true
  document.getElementById(`msg-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  highlighted.value = id
  setTimeout(() => (highlighted.value = ''), 1500)
}

function startReply(message) {
  replyingTo.value = message
  box.value.focus()
}

function attach(event) {
  const file = event.target.files[0]
  event.target.value = ''
  attachError.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) return (attachError.value = 'Only images can be attached.')
  if (file.size > MAX_MB * 1024 * 1024) return (attachError.value = `Images can be up to ${MAX_MB} MB.`)
  attachment.value = { url: URL.createObjectURL(file), name: file.name }
}

function send() {
  const text = draft.value.trim()
  if (!text && !attachment.value) return
  post(collab.value, {
    author: user.value.username,
    text,
    image: attachment.value?.url,
    replyTo: replyingTo.value?.id,
  })
  draft.value = ''
  attachment.value = null
  replyingTo.value = null
  toBottom()
}

function onKey(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    send()
  }
}

const actions = {
  kick: (name) => kick(collab.value, name),
  close: () => close(collab.value),
  leave: () => {
    leave(collab.value)
    router.push({ name: 'my-collabs', query: { tab: 'joined' } })
  },
}

function runConfirm() {
  const { type, name } = confirm.value
  actions[type](name)
  toBottom()
}
</script>

<template>
  <NotFoundView v-if="!collab" />

  <div v-else class="mx-auto w-full max-w-6xl px-4 py-6 md:px-10 md:py-8">
    <RouterLink
      :to="{ name: 'my-collabs', query: { tab: status === 'author' ? 'authored' : 'joined' } }"
      class="group inline-flex items-center gap-2 text-sm font-bold text-clay hover:text-ink"
    >
      <i class="fa-solid fa-arrow-left transition-transform group-hover:-translate-x-1"></i>
      My collabs
    </RouterLink>

    <div v-if="!inside" class="mt-8 rounded-md border border-dashed border-ash p-10 text-center">
      <i class="fa-solid fa-lock text-3xl text-clay"></i>
      <p class="mt-3 font-bold">This chat is only for the people in this collab.</p>
      <RouterLink to="/collabs" class="mt-2 inline-block text-link underline">Back to the board</RouterLink>
    </div>

    <template v-else>
      <header class="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div class="min-w-0">
          <h1 class="text-2xl font-bold md:text-3xl">{{ collab.title }}</h1>
          <p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-clay">
            <span><i class="fa-solid fa-user-group mr-1"></i>{{ people.length }} {{ people.length === 1 ? 'person' : 'people' }}</span>
            <span>looking for {{ collab.lookingFor }}</span>
            <span
              v-if="collab.closed"
              class="rounded-full bg-mist px-2.5 py-0.5 text-xs font-bold text-ink"
              ><i class="fa-solid fa-lock mr-1"></i>Closed</span
            >
          </p>
        </div>
        <button
          v-if="status === 'author' && !collab.closed"
          type="button"
          class="rounded-md border border-red-700 px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-700 hover:text-white"
          @click="confirm = { type: 'close' }"
        >
          <i class="fa-solid fa-box-archive mr-1"></i>Close collab
        </button>
        <button
          v-else-if="status === 'member' && !collab.closed"
          type="button"
          class="rounded-md border border-red-700 px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-700 hover:text-white"
          @click="confirm = { type: 'leave' }"
        >
          <i class="fa-solid fa-arrow-right-from-bracket mr-1"></i>Leave collab
        </button>
      </header>

      <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <section
          aria-label="Group chat"
          class="flex h-[70vh] min-h-[26rem] flex-col overflow-hidden rounded-md bg-paper ring-1 ring-mist"
        >
          <div
            ref="list"
            class="flex-1 overflow-y-auto px-2 py-3 [overflow-anchor:none] sm:px-4"
            aria-live="polite"
            @scroll.passive="onScroll"
            @wheel.passive="onUserScroll"
            @touchmove.passive="onUserScroll"
            @keydown="onUserScroll"
            @pointerdown="onUserScroll"
          >
            <div ref="content">
              <template v-for="(message, i) in messages" :key="message.id">
                <div v-if="newDay(i)" class="my-4 flex items-center gap-3 text-xs font-bold text-clay">
                  <span class="h-px flex-1 bg-mist"></span>{{ message.day }}<span class="h-px flex-1 bg-mist"></span>
                </div>
                <p v-if="message.system" class="my-2 text-center text-xs text-clay">
                  <span class="rounded-full bg-mist/60 px-3 py-1">{{ message.text }}</span>
                </p>
                <ChatMessage
                  v-else
                  :message="message"
                  :replied="message.replyTo ? byId[message.replyTo] : null"
                  :own="message.author === user.username"
                  :grouped="grouped(i)"
                  :highlighted="highlighted === message.id"
                  :can-reply="!collab.closed"
                  @reply="startReply"
                  @jump="jump"
                />
              </template>
            </div>
          </div>

          <div
            v-if="collab.closed"
            class="border-t border-mist bg-bar px-4 py-3 text-center text-sm text-clay"
          >
            <i class="fa-solid fa-lock mr-1"></i>This collab is closed. The chat is read-only now.
          </div>

          <form v-else class="border-t border-mist bg-bar p-3" @submit.prevent="send">
            <div
              v-if="replyingTo"
              class="mb-2 flex items-center gap-2 rounded border-l-2 border-tag bg-mist/50 px-3 py-1.5 text-sm"
            >
              <i class="fa-solid fa-reply text-tag"></i>
              <span class="min-w-0 flex-1 truncate">
                Replying to <b>{{ replyingTo.author }}</b>: {{ replyingTo.text || 'Image' }}
              </span>
              <button type="button" aria-label="Cancel reply" class="px-1 text-clay hover:text-ink" @click="replyingTo = null">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div v-if="attachment" class="mb-2 flex items-center gap-3">
              <img :src="attachment.url" alt="" class="size-14 rounded object-cover" />
              <span class="min-w-0 flex-1 truncate text-sm text-clay">{{ attachment.name }}</span>
              <button type="button" aria-label="Remove image" class="px-1 text-clay hover:text-ink" @click="attachment = null">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
            <p v-if="attachError" role="alert" class="mb-2 text-sm text-red-700">{{ attachError }}</p>

            <div class="flex items-end gap-2">
              <label
                class="cursor-pointer rounded-full p-2.5 text-clay hover:bg-mist/60 hover:text-ink"
                title="Attach an image"
              >
                <i class="fa-regular fa-image text-lg"></i>
                <span class="sr-only">Attach an image</span>
                <input type="file" accept="image/*" class="sr-only" @change="attach" />
              </label>
              <textarea
                ref="box"
                v-model="draft"
                rows="1"
                maxlength="1000"
                aria-label="Message"
                placeholder="Message the group…"
                class="max-h-32 min-h-10 flex-1 resize-none rounded-2xl border border-ash bg-white px-4 py-2 field-sizing-content"
                @keydown="onKey"
              ></textarea>
              <button
                type="submit"
                aria-label="Send"
                class="rounded-full bg-ink p-2.5 text-white hover:bg-ink/85 disabled:bg-ash"
                :disabled="!draft.trim() && !attachment"
              >
                <i class="fa-solid fa-paper-plane"></i>
              </button>
            </div>
          </form>
        </section>

        <aside class="rounded-md bg-bar p-4 ring-1 ring-mist lg:self-start">
          <h2 class="font-bold text-clay">Members</h2>
          <ul class="mt-3 flex flex-col gap-2">
            <li v-for="name in people" :key="name" class="flex items-center gap-2">
              <img :src="getImage(avatarOf(name))" alt="" class="size-8 rounded-full" />
              <RouterLink
                :to="{ name: 'portfolio', params: { name } }"
                class="min-w-0 flex-1 truncate text-sm font-bold hover:underline"
                >{{ name }}<span v-if="name === user.username" class="font-medium text-clay"> (you)</span></RouterLink
              >
              <span v-if="name === collab.author" class="text-xs text-tag" title="Author">
                <i class="fa-solid fa-crown"></i>
              </span>
              <button
                v-else-if="status === 'author' && !collab.closed"
                type="button"
                class="rounded p-1.5 text-clay hover:bg-red-50 hover:text-red-700"
                :aria-label="`Remove ${name}`"
                :title="`Remove ${name}`"
                @click="confirm = { type: 'kick', name }"
              >
                <i class="fa-solid fa-user-minus"></i>
              </button>
            </li>
          </ul>
          <template v-if="status === 'author' && !collab.closed">
            <h2 class="mt-6 mb-3 font-bold text-clay">Requests</h2>
            <RequestList :collab="collab" />
          </template>
        </aside>
      </div>
    </template>

    <ConfirmDialog
      v-if="confirm"
      :title="
        confirm.type === 'kick'
          ? `Remove ${confirm.name}?`
          : confirm.type === 'close'
            ? 'Close this collab?'
            : 'Leave this collab?'
      "
      :confirm="confirm.type === 'kick' ? 'Remove' : confirm.type === 'close' ? 'Close collab' : 'Leave'"
      @confirm="runConfirm"
      @close="confirm = null"
    >
      <template v-if="confirm.type === 'kick'">
        {{ confirm.name }} will lose access to the chat. They can send a new request later.
      </template>
      <template v-else-if="confirm.type === 'close'">
        No one can join or send messages after this. The chat stays readable.
      </template>
      <template v-else>You'll lose access to this chat. You can request to join again later.</template>
    </ConfirmDialog>
  </div>
</template>
