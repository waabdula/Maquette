<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import CommentSection from '@/components/post/CommentSection.vue'
import PostSidebar from '@/components/post/PostSidebar.vue'
import ReportButton from '@/components/post/ReportButton.vue'
import VoteButtons from '@/components/post/VoteButtons.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { useStorage } from '@/composables/useStorage'
import { avatarOf } from '@/data/people'
import { posts } from '@/data/posts'
import { getImage } from '@/utils/images'

const route = useRoute()
const votes = useStorage('votes', {})

const post = computed(() => posts.find(({ id }) => String(id) === route.params.id))
const vote = computed({
  get: () => votes.value[post.value.id] ?? 0,
  set: (value) => (votes.value[post.value.id] = value),
})
</script>

<template>
  <NotFoundView v-if="!post" />
  <div v-else class="flex flex-1 flex-col lg:grid lg:grid-cols-[13rem_1fr] lg:grid-rows-[auto_1fr]">
    <article class="px-4 py-8 md:px-10 lg:col-start-2">
      <div class="mx-auto max-w-4xl sm:px-12">
        <figure class="mx-auto w-fit max-w-full">
          <div class="relative">
            <img
              :src="getImage(post.image)"
              :alt="post.title"
              class="max-h-[75vh] w-auto max-w-full"
            />
            <VoteButtons
              v-model="vote"
              class="mt-3 sm:absolute sm:right-full sm:bottom-0 sm:mt-0 sm:mr-4"
            />
          </div>
          <ReportButton :key="post.id" :target="`post:${post.id}`" class="mt-2" />
        </figure>
      </div>
      <div class="mx-auto mt-10 flex max-w-4xl gap-5">
        <img :src="getImage(avatarOf(post.artist))" alt="" class="size-12 shrink-0 rounded-full" />
        <div>
          <h1 class="text-2xl font-bold">{{ post.title }}</h1>
          <p class="mt-3">{{ post.description }}</p>
        </div>
      </div>
    </article>

    <PostSidebar
      :post="post"
      :upvotes="post.upvotes + vote"
      class="border-t border-ash px-4 py-8 md:px-10 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:border-t-0 lg:border-r lg:px-8"
    />

    <CommentSection
      :key="post.id"
      :post="post"
      class="border-t border-ash px-4 py-6 md:px-10 lg:col-start-2 lg:px-5"
    />
  </div>
</template>
