<script setup>
import { getImage } from '@/utils/images'

defineProps({ item: { type: Object, required: true }, lead: Boolean })
</script>

<template>
  <RouterLink
    :to="item.to"
    class="group flex flex-col"
    :class="{ 'md:row-span-2': lead }"
  >
    <h3 class="font-bold group-hover:underline" :class="lead ? 'text-2xl md:text-3xl' : 'text-xl'">
      {{ item.title }}
    </h3>
    <p class="mt-1 text-clay" :class="{ 'md:text-lg': lead }">{{ item.subtitle }}</p>
    <div
      class="relative mt-3 overflow-hidden rounded-md bg-mist"
      :class="lead ? 'aspect-3/2 md:aspect-auto md:flex-1' : 'aspect-3/2 md:aspect-2/1'"
    >
      <img
        :src="getImage(item.image)"
        alt=""
        class="absolute inset-0 size-full object-cover object-[50%_30%] transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
      />
    </div>
    <p v-if="item.credit" class="mt-2 text-sm text-clay">Art by {{ item.credit }}</p>
  </RouterLink>
</template>
