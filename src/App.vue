<script setup>
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col bg-paper font-medium text-ink">
    <AppHeader v-if="!$route.meta.bare" />
    <main class="flex flex-1 flex-col">
      <RouterView />
    </main>
    <AppFooter v-if="!$route.meta.bare" />
  </div>
</template>
