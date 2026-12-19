<script setup>
import ArtWall from '@/components/home/ArtWall.vue'
import NewsCard from '@/components/home/NewsCard.vue'
import SketchButton from '@/components/ui/SketchButton.vue'
import { news } from '@/data/site'
import { getImage } from '@/utils/images'
</script>

<template>
  <div class="mx-auto w-full max-w-7xl px-4 py-8 md:px-10 md:py-12">
    <section class="grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,36rem)] lg:gap-16">
      <div>
        <h1 class="text-4xl leading-tight font-bold text-balance md:text-5xl md:leading-tight">
          Where artists meet around their work.
        </h1>
        <p class="mt-5 max-w-lg text-lg leading-relaxed">
          Maquette is a community of painters, illustrators and people who just like to draw. Look
          through their portfolios, join the discussion under a piece, or team up with someone on
          your next project.
        </p>
        <div class="mt-8 flex flex-wrap items-center gap-5">
          <RouterLink
            to="/explore"
            class="rounded-md bg-ink px-5 py-2.5 font-bold text-white hover:bg-ink/85"
          >
            Explore art
          </RouterLink>
          <SketchButton to="/collabs" class="px-5! py-2.5! text-base!">Find a collab</SketchButton>
        </div>
      </div>
      <ArtWall />
    </section>

    <div class="relative mt-24 mb-12 md:mt-28 md:mb-14">
      <img :src="getImage('ui/divider')" alt="" class="h-3 w-full" />
      <img
        :src="getImage('ui/pencil')"
        alt=""
        class="absolute right-0 bottom-1 w-20 translate-y-[17%] md:w-24"
      />
    </div>

    <section aria-labelledby="news-title">
      <h2 id="news-title" class="text-xl font-bold text-clay">News</h2>
      <div class="mt-5 grid gap-8 md:grid-cols-[3fr_2fr] md:gap-x-10">
        <NewsCard v-for="(item, i) in news" :key="item.title" :item="item" :lead="i === 0" />
      </div>
    </section>
  </div>
</template>
