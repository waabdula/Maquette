<script setup>
import { RouterLink } from 'vue-router'
import { getImage } from '@/utils/images'

defineProps({ to: { type: String, default: '' } })
</script>

<template>
  <component
    :is="to ? RouterLink : 'button'"
    :to="to || undefined"
    :type="to ? undefined : 'button'"
    class="relative px-3 py-1.5 text-sm font-bold whitespace-nowrap hover:bg-mist/50"
  >
    <img :src="getImage('ui/box')" alt="" class="absolute inset-0 size-full" />
    <span class="relative"><slot /></span>
  </component>
</template>
