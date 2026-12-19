<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import ArtTile from '@/components/explore/ArtTile.vue'
import SketchButton from '@/components/ui/SketchButton.vue'
import { useAuth } from '@/composables/useAuth'
import { useStorage } from '@/composables/useStorage'
import { useCollabs } from '@/composables/useCollabs'
import { posts } from '@/data/posts'
import { getImage } from '@/utils/images'

const router = useRouter()
const { user, logout, updateProfile } = useAuth()
const votes = useStorage('votes', {})
const savedComments = useStorage('comments', {})
const { mine } = useCollabs()

const name = ref(user.value.name)
const bio = ref(user.value.bio)
const status = ref('')
const tab = ref('upvoted')

const joined = computed(() =>
  new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(
    new Date(user.value.joined),
  ),
)

const upvoted = computed(() => posts.filter((post) => votes.value[post.id] === 1))
const comments = computed(() =>
  posts.flatMap((post) =>
    [...post.comments, ...(savedComments.value[post.id] ?? [])]
      .filter((comment) => comment.author === user.value.username)
      .map((comment) => ({ ...comment, post })),
  ),
)
const replies = computed(() => mine.value.waiting)

const tabs = computed(() => [
  { id: 'upvoted', label: 'Upvoted', count: upvoted.value.length },
  { id: 'comments', label: 'Comments', count: comments.value.length },
  { id: 'replies', label: 'Collab requests', count: replies.value.length },
])

function save() {
  if (!name.value.trim()) {
    status.value = 'Display name can’t be empty.'
    return
  }
  updateProfile({ name: name.value.trim(), bio: bio.value.trim() })
  status.value = 'Saved :)'
}

function logOut() {
  logout()
  router.push('/')
}
</script>

<template>
  <div
    v-if="user"
    class="mx-auto grid w-full max-w-6xl gap-10 px-4 py-8 md:px-10 md:py-12 lg:grid-cols-[18rem_minmax(0,1fr)]"
  >
    <aside class="flex flex-col items-start gap-4 lg:sticky lg:top-28 lg:self-start">
      <img :src="getImage(user.avatar)" alt="" class="size-24 rounded-full" />
      <div>
        <h1 class="text-3xl font-bold">{{ user.name }}</h1>
        <p class="text-clay">@{{ user.username }} · joined {{ joined }}</p>
      </div>
      <p class="leading-relaxed" :class="{ 'text-clay': !user.bio }">{{ user.bio || 'No bio yet.' }}</p>
      <div class="flex flex-wrap gap-4">
        <SketchButton :to="`/artist/${user.username}`" class="px-4! py-2!">View portfolio</SketchButton>
        <button
          type="button"
          class="rounded-md px-4 py-2 text-sm font-bold text-clay hover:bg-mist/60 hover:text-ink"
          @click="logOut"
        >
          <i class="fa-solid fa-arrow-right-from-bracket mr-1"></i> Log out
        </button>
      </div>
    </aside>

    <div class="flex min-w-0 flex-col gap-12">
      <section aria-labelledby="edit-title" class="rounded-md bg-bar p-5 ring-1 ring-mist md:p-7">
        <h2 id="edit-title" class="text-xl font-bold text-clay">Edit profile</h2>
        <form class="mt-5 flex flex-col gap-4" novalidate @submit.prevent="save" @input="status = ''">
          <label class="flex flex-col gap-1 text-clay">
            display name
            <input
              v-model="name"
              maxlength="30"
              class="rounded-md border border-ash bg-white px-3 py-2 text-ink"
            />
          </label>
          <label class="flex flex-col gap-1 text-clay">
            bio
            <textarea
              v-model="bio"
              rows="3"
              maxlength="200"
              class="rounded-md border border-ash bg-white px-3 py-2 text-ink"
            ></textarea>
            <span class="self-end text-xs">{{ bio.length }}/200</span>
          </label>
          <div class="flex items-center justify-end gap-4">
            <p role="status" class="text-sm">{{ status }}</p>
            <button
              type="submit"
              class="rounded-md bg-ink px-5 py-2 text-sm font-bold text-white hover:bg-ink/85"
            >
              Save
            </button>
          </div>
        </form>
      </section>

      <section aria-label="Activity">
        <div role="tablist" class="flex flex-wrap gap-x-6 gap-y-2">
          <button
            v-for="item in tabs"
            :id="`tab-${item.id}`"
            :key="item.id"
            type="button"
            role="tab"
            :aria-selected="tab === item.id"
            aria-controls="activity-panel"
            class="relative py-1 font-bold"
            :class="tab === item.id ? 'text-ink' : 'text-clay hover:text-ink'"
            @click="tab = item.id"
          >
            {{ item.label }} <span class="text-sm font-medium">({{ item.count }})</span>
            <img
              v-if="tab === item.id"
              :src="getImage('ui/underline')"
              alt=""
              class="absolute -bottom-1 -left-1 h-2 w-[calc(100%+0.5rem)] max-w-none"
            />
          </button>
        </div>

        <div id="activity-panel" role="tabpanel" :aria-labelledby="`tab-${tab}`" class="mt-6">
          <template v-if="tab === 'upvoted'">
            <div v-if="upvoted.length" class="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <ArtTile v-for="post in upvoted" :key="post.id" :post="post" />
            </div>
            <p v-else class="text-clay">
              Nothing upvoted yet.
              <RouterLink to="/explore" class="text-link underline">Go explore</RouterLink>
            </p>
          </template>

          <template v-else-if="tab === 'comments'">
            <ul v-if="comments.length" class="flex flex-col gap-4">
              <li
                v-for="(comment, i) in comments"
                :key="i"
                class="flex gap-4 rounded-md bg-bar p-4 ring-1 ring-mist"
              >
                <img
                  :src="getImage(comment.post.image)"
                  alt=""
                  class="size-14 shrink-0 rounded object-cover"
                />
                <div class="min-w-0">
                  <RouterLink
                    :to="{ name: 'post', params: { id: comment.post.id } }"
                    class="font-bold text-link hover:underline"
                    >{{ comment.post.title }}</RouterLink
                  >
                  <p class="break-words whitespace-pre-line">{{ comment.text }}</p>
                </div>
              </li>
            </ul>
            <p v-else class="text-clay">No comments yet.</p>
          </template>

          <template v-else>
            <ul v-if="replies.length" class="flex flex-col gap-3">
              <li v-for="collab in replies" :key="collab.id">
                <RouterLink
                  :to="{ name: 'my-collabs', query: { tab: 'waiting' } }"
                  class="flex flex-wrap items-baseline justify-between gap-2 rounded-md bg-bar px-4 py-3 ring-1 ring-mist hover:ring-clay"
                >
                  <span class="font-bold">{{ collab.title }}</span>
                  <span class="text-sm text-clay">by {{ collab.author }}</span>
                </RouterLink>
              </li>
            </ul>
            <p v-else class="text-clay">
              No collab requests waiting.
              <RouterLink to="/collabs" class="text-link underline">See the board</RouterLink>
            </p>
          </template>
        </div>
      </section>
    </div>
  </div>
</template>
