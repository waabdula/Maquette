<template>
  <footer class="border-t border-ash bg-bar">
    <div
      class="flex flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-clay sm:flex-row md:px-8"
    >
      <p>&copy; {{ new Date().getFullYear() }} Maquette</p>
      <div class="flex gap-6">
        <RouterLink to="/explore" class="hover:text-ink">Explore</RouterLink>
        <RouterLink to="/collabs" class="hover:text-ink">Collabs</RouterLink>
      </div>
    </div>
  </footer>
</template>
