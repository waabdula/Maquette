<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CollabTabs from '@/components/collabs/CollabTabs.vue'
import RequestList from '@/components/collabs/RequestList.vue'
import { useCollabs } from '@/composables/useCollabs'
import { avatarOf } from '@/data/people'
import { shortDate } from '@/utils/date'
import { getImage } from '@/utils/images'

const route = useRoute()
const router = useRouter()
const { mine, requestOf, requestsFor, cancelRequest } = useCollabs()
const reviewing = ref(null)

const sections = [
  { id: 'waiting', label: 'Waiting', empty: 'No requests waiting.' },
  { id: 'authored', label: 'Authored', empty: "You haven't posted a collab yet." },
  { id: 'joined', label: 'Joined', empty: "You haven't joined a collab yet." },
]

const tab = computed(() =>
  sections.some(({ id }) => id === route.query.tab) ? route.query.tab : 'waiting',
)
const list = computed(() => mine.value[tab.value])
const current = computed(() => sections.find(({ id }) => id === tab.value))

const setTab = (id) => router.replace({ query: { tab: id } })
</script>

<template>
  <div class="mx-auto w-full max-w-3xl px-4 py-8 md:px-10">
    <CollabTabs class="mb-6" />
    <h1 class="text-2xl font-bold md:text-3xl">My collabs</h1>
    <p class="mt-2 text-clay">Requests you've sent, collabs you run, and the ones you're part of.</p>

    <div role="tablist" aria-label="Collab lists" class="mt-6 grid grid-cols-3 gap-2 rounded-md bg-mist/50 p-1">
      <button
        v-for="section in sections"
        :id="`collab-tab-${section.id}`"
        :key="section.id"
        type="button"
        role="tab"
        :aria-selected="tab === section.id"
        aria-controls="collab-panel"
        class="rounded px-2 py-2 text-sm font-bold sm:text-base"
        :class="tab === section.id ? 'bg-paper text-ink shadow-sm' : 'text-clay hover:text-ink'"
        @click="setTab(section.id)"
      >
        {{ section.label }}
        <span class="ml-1 rounded-full bg-ink/10 px-2 text-xs">{{ mine[section.id].length }}</span>
      </button>
    </div>

    <div
      id="collab-panel"
      role="tabpanel"
      :aria-labelledby="`collab-tab-${tab}`"
      class="mt-6 flex flex-col gap-4"
    >
      <article
        v-for="collab in list"
        :key="collab.id"
        class="flex flex-col gap-3 rounded-md bg-bar p-5 ring-1 ring-mist"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <h2 class="font-bold md:text-lg">{{ collab.title }}</h2>
            <p class="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-clay">
              <img :src="getImage(avatarOf(collab.author))" alt="" class="size-5 rounded-full" />
              <span class="font-bold text-ink">{{ collab.author }}</span>
              <span aria-hidden="true">·</span>
              <span>looking for {{ collab.lookingFor }}</span>
            </p>
          </div>
          <span
            class="shrink-0 rounded-full px-3 py-1 text-xs font-bold"
            :class="{
              'bg-amber-100 text-amber-800': tab === 'waiting' && !requestOf(collab)?.declined,
              'bg-mist text-ink': tab === 'waiting' && requestOf(collab)?.declined,
              'bg-tag/10 text-tag': tab === 'authored',
              'bg-emerald-100 text-emerald-800': tab === 'joined',
            }"
          >
            <template v-if="tab === 'waiting' && requestOf(collab)?.declined"
              ><i class="fa-solid fa-xmark mr-1"></i>Not accepted</template
            >
            <template v-else-if="tab === 'waiting'"><i class="fa-regular fa-hourglass-half mr-1"></i>Waiting</template>
            <template v-else-if="tab === 'authored'"><i class="fa-solid fa-crown mr-1"></i>Author</template>
            <template v-else><i class="fa-solid fa-check mr-1"></i>Member</template>
          </span>
        </div>

        <template v-if="tab === 'waiting'">
          <blockquote class="border-l-2 border-mist pl-3 text-sm whitespace-pre-line">
            {{ requestOf(collab).message }}
          </blockquote>
          <div class="flex flex-wrap items-center justify-between gap-3 text-sm text-clay">
            <span>Sent {{ shortDate(requestOf(collab).sent) }}</span>
            <button
              type="button"
              class="rounded-md px-3 py-1.5 font-bold hover:bg-mist/60 hover:text-ink"
              @click="cancelRequest(collab)"
            >
              {{ requestOf(collab).declined ? 'Remove from list' : 'Cancel request' }}
            </button>
          </div>
        </template>

        <div v-else class="flex flex-wrap items-center justify-between gap-3">
          <p class="flex flex-wrap gap-x-5 gap-y-1 text-sm text-clay">
            <button
              v-if="tab === 'authored' && !collab.closed"
              type="button"
              class="font-bold text-link hover:underline"
              :aria-expanded="reviewing === collab.id"
              @click="reviewing = reviewing === collab.id ? null : collab.id"
            >
              <i class="fa-regular fa-envelope mr-1"></i>{{ requestsFor(collab).length }}
              {{ requestsFor(collab).length === 1 ? 'request' : 'requests' }} to review
              <i
                class="fa-solid ml-1 text-xs"
                :class="reviewing === collab.id ? 'fa-chevron-up' : 'fa-chevron-down'"
              ></i>
            </button>
            <span>
              <i class="fa-solid fa-user-group mr-1"></i>
              {{ collab.members.length + 1 }} {{ collab.members.length ? 'people' : 'person' }}
            </span>
            <span v-if="collab.closed"><i class="fa-solid fa-lock mr-1"></i>Closed</span>
          </p>
          <RouterLink
            :to="{ name: 'collab-room', params: { id: collab.id } }"
            class="rounded-md bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-ink/85"
          >
            <i class="fa-regular fa-comments mr-1"></i>Open chat
          </RouterLink>
        </div>
        <RequestList
          v-if="tab === 'authored' && !collab.closed && reviewing === collab.id"
          :collab="collab"
        />
      </article>

      <div v-if="!list.length" class="rounded-md border border-dashed border-ash p-8 text-center text-clay">
        {{ current.empty }}
        <RouterLink
          :to="{ name: tab === 'authored' ? 'new-collab' : 'collabs' }"
          class="mt-2 block font-bold text-link underline"
          >{{ tab === 'authored' ? 'Start a collab' : 'Browse the board' }}</RouterLink
        >
      </div>
    </div>
  </div>
</template>
